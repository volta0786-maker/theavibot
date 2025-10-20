import pLimit from 'p-limit';
import * as openai from './openai';
import type { ReviewComment, ReviewResult } from '@/types/github';
import { getInstallationOctokit } from './github-app';

const limit = pLimit(3);
const SUMMARY_TAG = '<!-- ai-pr-reviewer-summary -->';
const BOT_NAME = '@ai-reviewer';

/**
 * Review a pull request using GitHub App installation token
 */
export async function reviewPullRequest(
  owner: string,
  repo: string,
  pullNumber: number,
  installationId: number,
  isIncremental = false
): Promise<ReviewResult> {
  console.log(`[Review] Starting for PR #${pullNumber} in ${owner}/${repo}`);

  const octokit = await getInstallationOctokit(installationId);

  // Get PR details
  const { data: pr } = await octokit.pulls.get({
    owner,
    repo,
    pull_number: pullNumber,
  });

  // Check for existing summary
  let existingSummaryCommentId: number | undefined;
  if (isIncremental) {
    const { data: comments } = await octokit.issues.listComments({
      owner,
      repo,
      issue_number: pullNumber,
    });

    const summaryComment = comments.find(
      (c) => c.body?.includes(SUMMARY_TAG)
    );
    if (summaryComment) {
      existingSummaryCommentId = summaryComment.id;
    }
  }

  // Get changed files
  const { data: files } = await octokit.pulls.listFiles({
    owner,
    repo,
    pull_number: pullNumber,
    per_page: 100,
  });

  // Filter out generated/binary files
  const excludePatterns = [
    /\.lock$/,
    /\.min\.(js|css)$/,
    /package-lock\.json$/,
    /yarn\.lock$/,
    /pnpm-lock\.yaml$/,
    /\.(png|jpg|jpeg|gif|svg|ico|webp)$/i,
    /\.(woff|woff2|ttf|eot)$/i,
    /^dist\//,
    /^build\//,
    /^\.next\//,
  ];

  const reviewableFiles = files.filter(
    (f) => !excludePatterns.some((p) => p.test(f.filename)) && f.patch
  );

  if (reviewableFiles.length === 0) {
    const message = `${SUMMARY_TAG}\n## 🤖 AI PR Review\n\nNo files to review.`;
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body: message,
    });
    return { summary: 'No files to review', commentsPosted: 0 };
  }

  // Generate summary
  const diffContent = reviewableFiles
    .map((f) => `File: ${f.filename}\n${f.patch || ''}`)
    .join('\n\n');

  const summary = await openai.generatePRSummary(
    diffContent,
    pr.title,
    pr.body || ''
  );

  const summaryMessage = `${SUMMARY_TAG}\n## 🤖 AI PR Review Summary\n\n${summary}\n\n---\n*Powered by OpenAI GPT-4 & GPT-3.5-turbo | Mention ${BOT_NAME} for questions*`;

  if (existingSummaryCommentId) {
    await octokit.issues.updateComment({
      owner,
      repo,
      comment_id: existingSummaryCommentId,
      body: summaryMessage,
    });
  } else {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body: summaryMessage,
    });
  }

  // Review files for issues
  const reviewComments: ReviewComment[] = [];

  const reviewTasks = reviewableFiles.map((file) =>
    limit(async () => {
      try {
        const issues = await openai.reviewCodeChunk(
          file.filename,
          file.patch!,
          pr.title
        );

        for (const issue of issues) {
          if (issue.line && issue.comment) {
            reviewComments.push({
              path: file.filename,
              line: issue.line,
              body: `🤖 **AI Review**\n\n${issue.comment}\n\n---\n*Reply or mention ${BOT_NAME} for clarification*`,
              side: 'RIGHT',
            });
          }
        }
      } catch (error) {
        console.error(`Error reviewing ${file.filename}:`, error);
      }
    })
  );

  await Promise.all(reviewTasks);

  // Post review comments
  if (reviewComments.length > 0) {
    const BATCH_SIZE = 30;
    for (let i = 0; i < reviewComments.length; i += BATCH_SIZE) {
      const batch = reviewComments.slice(i, i + BATCH_SIZE);
      try {
        await octokit.pulls.createReview({
          owner,
          repo,
          pull_number: pullNumber,
          commit_id: pr.head.sha,
          event: 'COMMENT',
          comments: batch.map((c) => ({
            path: c.path,
            line: c.line,
            body: c.body,
          })),
        });
      } catch (error) {
        console.error('Error posting review batch:', error);
      }
    }
  }

  console.log(`[Review] Complete: ${reviewComments.length} comments posted`);

  return {
    summary,
    commentsPosted: reviewComments.length,
  };
}

/**
 * Handle a mention in a comment
 */
export async function handleMention(
  owner: string,
  repo: string,
  pullNumber: number,
  installationId: number,
  commentBody: string,
  commentPath?: string
): Promise<void> {
  const octokit = await getInstallationOctokit(installationId);

  const question = commentBody.replace(/@ai-reviewer/gi, '').trim();

  if (!question) {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body: `I'm here to help! Please ask me a question about the code. 😊`,
    });
    return;
  }

  // Get context
  let codeContext = '';
  if (commentPath) {
    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: pullNumber,
    });
    const file = files.find((f) => f.filename === commentPath);
    codeContext = file?.patch || '';
  } else {
    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: pullNumber,
    });
    codeContext = files
      .slice(0, 5)
      .map((f) => `File: ${f.filename}\n${f.patch || ''}`)
      .join('\n\n');
  }

  const answer = await openai.answerQuestion(question, codeContext, commentPath);

  await octokit.issues.createComment({
    owner,
    repo,
    issue_number: pullNumber,
    body: `${answer}\n\n---\n*Reply with ${BOT_NAME} to continue the conversation*`,
  });
}
