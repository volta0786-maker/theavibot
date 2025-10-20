import { NextRequest, NextResponse } from 'next/server';
import { reviewPullRequest, handleMention } from '@/lib/reviewer-v2';
import { saveInstallation, deleteInstallation, getInstallation, incrementReviewCount } from '@/lib/storage';
import { isAppConfigured } from '@/lib/github-app';
import crypto from 'crypto';

/**
 * Verify GitHub webhook signature
 */
function verifySignature(payload: string, signature: string | null): boolean {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  
  // In production, webhook secret is REQUIRED
  if (process.env.NODE_ENV === 'production' && !secret) {
    console.error('❌ GITHUB_WEBHOOK_SECRET is required in production!');
    return false;
  }
  
  // Allow skipping verification in development only
  if (!secret) {
    console.warn('⚠️ No webhook secret configured (development mode)');
    return true;
  }

  if (!signature) {
    console.error('❌ No signature provided by GitHub');
    return false;
  }

  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
  } catch (error) {
    console.error('❌ Signature verification failed:', error);
    return false;
  }
}

/**
 * GitHub App webhook handler
 * Handles installation and pull request events
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🔔 Webhook received!');
    
    // Check if GitHub App is configured
    if (!isAppConfigured()) {
      console.error('❌ GitHub App not configured');
      return NextResponse.json(
        { error: 'GitHub App not configured' },
        { status: 500 }
      );
    }

    // Get the raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get('x-hub-signature-256');
    
    // Verify signature
    if (!verifySignature(rawBody, signature)) {
      console.error('❌ Invalid webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Parse payload
    const payload = JSON.parse(rawBody);
    
    // Get event type and payload
    const event = request.headers.get('x-github-event');

    console.log(`✅ Received GitHub event: ${event}`);

    // Handle installation events
    if (event === 'installation') {
      const { action, installation, repositories } = payload;

      if (action === 'created') {
        // Save new installation
        const installationData = {
          installationId: installation.id,
          accountId: installation.account.id,
          accountLogin: installation.account.login,
          accountType: installation.account.type,
          repositories: repositories?.map((r: any) => r.full_name) || [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        await saveInstallation(installationData);

        console.log('✅ Installation created and saved:', {
          installationId: installation.id,
          accountId: installation.account.id,
          accountLogin: installation.account.login,
          repoCount: installationData.repositories.length,
        });

        return NextResponse.json({ success: true, message: 'Installation saved' });
      }

      if (action === 'deleted') {
        // Delete installation
        await deleteInstallation(installation.id);

        console.log(`Installation deleted: ${installation.id}`);

        return NextResponse.json({ success: true, message: 'Installation deleted' });
      }

      return NextResponse.json({ success: true, skipped: true });
    }

    // Handle installation_repositories events (when repos are added/removed)
    if (event === 'installation_repositories') {
      const { action, installation, repositories_added, repositories_removed } = payload;
      const existingInstallation = await getInstallation(installation.id);

      if (existingInstallation) {
        const repos = new Set(existingInstallation.repositories);

        if (action === 'added' && repositories_added) {
          repositories_added.forEach((r: any) => repos.add(r.full_name));
        }

        if (action === 'removed' && repositories_removed) {
          repositories_removed.forEach((r: any) => repos.delete(r.full_name));
        }

        await saveInstallation({
          ...existingInstallation,
          repositories: Array.from(repos),
          updatedAt: Date.now(),
        });

        console.log(`Installation ${installation.id} repositories updated`);
      }

      return NextResponse.json({ success: true, message: 'Repositories updated' });
    }

    // Get installation ID from payload
    const installationId = payload.installation?.id;

    if (!installationId) {
      console.log('No installation ID in payload, skipping');
      return NextResponse.json({ success: true, skipped: true, reason: 'No installation ID' });
    }

    // Verify installation exists
    const installation = await getInstallation(installationId);
    if (!installation) {
      console.log(`Installation ${installationId} not found in database`);
      return NextResponse.json({ success: true, skipped: true, reason: 'Installation not found' });
    }

    // Handle pull request events (opened, synchronize, reopened)
    if (event === 'pull_request') {
      const action = payload.action;

      if (action === 'opened' || action === 'synchronize' || action === 'reopened') {
        const { repository, pull_request } = payload;

        if (!repository?.full_name || !pull_request?.number) {
          return NextResponse.json(
            { error: 'Invalid payload' },
            { status: 400 }
          );
        }

        const [owner, repo] = repository.full_name.split('/');

        console.log(
          `Processing ${action} for PR #${pull_request.number} in ${owner}/${repo}`
        );

        // Start review process with installation ID
        reviewPullRequest(
          owner,
          repo,
          pull_request.number,
          installationId,
          action === 'synchronize'
        )
          .then((result) => {
            incrementReviewCount().catch(console.error);
            console.log(
              `Review completed: ${result.commentsPosted} comments posted`
            );
          })
          .catch((error) => {
            console.error('Review failed:', error);
          });

        return NextResponse.json({
          success: true,
          message: 'Review started',
          pr: pull_request.number,
          action,
        });
      }

      return NextResponse.json({
        success: true,
        skipped: true,
        reason: `Action "${action}" not handled`,
      });
    }

    // Handle pull request review comment events (for @mentions)
    if (event === 'pull_request_review_comment' || event === 'issue_comment') {
      const { repository, comment, pull_request, issue } = payload;

      if (!repository?.full_name || !comment?.body) {
        return NextResponse.json(
          { error: 'Invalid payload' },
          { status: 400 }
        );
      }

      // Check if bot is mentioned
      const mentionPattern = /@ai-reviewer/i;
      if (!mentionPattern.test(comment.body)) {
        return NextResponse.json({
          success: true,
          skipped: true,
          reason: 'Bot not mentioned',
        });
      }

      const [owner, repo] = repository.full_name.split('/');
      const prNumber = pull_request?.number || issue?.number;

      if (!prNumber) {
        return NextResponse.json(
          { error: 'Could not determine PR number' },
          { status: 400 }
        );
      }

      console.log(
        `Handling mention in PR #${prNumber} in ${owner}/${repo}`
      );

      // Handle the mention (async, don't wait)
      handleMention(
        owner,
        repo,
        prNumber,
        installationId,
        comment.body,
        comment.path
      )
        .then(() => {
          console.log('Mention handled successfully');
        })
        .catch((error) => {
          console.error('Failed to handle mention:', error);
        });

      return NextResponse.json({
        success: true,
        message: 'Processing mention',
        pr: prNumber,
      });
    }

    // Unsupported event type
    return NextResponse.json({
      success: true,
      skipped: true,
      reason: `Event "${event}" not supported`,
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Health check endpoint
 */
export async function GET() {
  const githubConfigured = isAppConfigured();
  const openaiConfigured = !!process.env.OPENAI_API_KEY;

  return NextResponse.json({
    status: 'ok',
    service: 'AI PR Reviewer (GitHub App)',
    configuration: {
      github: githubConfigured ? 'configured' : 'not configured',
      openai: openaiConfigured ? 'configured' : 'not configured',
    },
    timestamp: new Date().toISOString(),
  });
}
