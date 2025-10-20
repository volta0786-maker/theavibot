import { Octokit } from '@octokit/rest';
import type { PullRequest, FileChange, ReviewComment } from '@/types/github';

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

/**
 * Get pull request details
 */
export async function getPullRequest(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<PullRequest> {
  try {
    const { data } = await octokit.pulls.get({
      owner,
      repo,
      pull_number: pullNumber,
    });

    return data as PullRequest;
  } catch (error) {
    console.error('Error fetching PR:', error);
    throw new Error('Failed to fetch pull request');
  }
}

/**
 * Get list of files changed in a PR, filtering out binary and generated files
 */
export async function getFilesChanged(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<FileChange[]> {
  try {
    const { data } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: pullNumber,
      per_page: 100,
    });

    // Filter out files we shouldn't review
    const excludePatterns = [
      /\.lock$/,
      /\.min\.js$/,
      /\.min\.css$/,
      /\.bundle\.js$/,
      /package-lock\.json$/,
      /yarn\.lock$/,
      /pnpm-lock\.yaml$/,
      /\.(png|jpg|jpeg|gif|svg|ico|webp)$/i,
      /\.(woff|woff2|ttf|eot)$/i,
      /\.(mp4|webm|ogg|mp3|wav)$/i,
      /\.(pdf|zip|tar|gz|rar)$/i,
      /^dist\//,
      /^build\//,
      /^\.next\//,
      /^node_modules\//,
    ];

    return data.filter((file) => {
      return !excludePatterns.some((pattern) => pattern.test(file.filename));
    }) as FileChange[];
  } catch (error) {
    console.error('Error fetching files:', error);
    throw new Error('Failed to fetch changed files');
  }
}

/**
 * Post a comment on a PR
 */
export async function postComment(
  owner: string,
  repo: string,
  pullNumber: number,
  body: string
): Promise<void> {
  try {
    await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pullNumber,
      body,
    });
  } catch (error) {
    console.error('Error posting comment:', error);
    throw new Error('Failed to post comment');
  }
}

/**
 * Post review comments on specific lines of code
 */
export async function postReviewComments(
  owner: string,
  repo: string,
  pullNumber: number,
  commitId: string,
  comments: ReviewComment[]
): Promise<void> {
  if (comments.length === 0) return;

  try {
    // Batch comments into a single review
    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number: pullNumber,
      commit_id: commitId,
      event: 'COMMENT',
      comments: comments.map((c) => ({
        path: c.path,
        line: c.line,
        body: c.body,
        side: c.side,
      })),
    });
  } catch (error) {
    console.error('Error posting review comments:', error);
    // Try posting individual comments as fallback
    for (const comment of comments) {
      try {
        await octokit.pulls.createReviewComment({
          owner,
          repo,
          pull_number: pullNumber,
          commit_id: commitId,
          path: comment.path,
          line: comment.line,
          body: comment.body,
          side: comment.side,
        });
      } catch (err) {
        console.error('Error posting individual comment:', err);
        // Continue with other comments
      }
    }
  }
}

/**
 * Get commits since last review (for incremental reviews)
 */
export async function getCommitsSinceLastReview(
  owner: string,
  repo: string,
  pullNumber: number,
  lastReviewedCommit?: string
): Promise<string[]> {
  try {
    const { data: commits } = await octokit.pulls.listCommits({
      owner,
      repo,
      pull_number: pullNumber,
      per_page: 100,
    });

    if (!lastReviewedCommit) {
      return commits.map((c) => c.sha);
    }

    const lastReviewIndex = commits.findIndex(
      (c) => c.sha === lastReviewedCommit
    );

    if (lastReviewIndex === -1) {
      // Last reviewed commit not found, review all
      return commits.map((c) => c.sha);
    }

    // Return commits after the last reviewed one
    return commits.slice(lastReviewIndex + 1).map((c) => c.sha);
  } catch (error) {
    console.error('Error fetching commits:', error);
    throw new Error('Failed to fetch commits');
  }
}

/**
 * Get existing comments on a PR to avoid duplicates
 */
export async function getExistingComments(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<Array<{ id: number; body: string; user: { login: string } }>> {
  try {
    const { data } = await octokit.issues.listComments({
      owner,
      repo,
      issue_number: pullNumber,
    });

    return data as Array<{ id: number; body: string; user: { login: string } }>;
  } catch (error) {
    console.error('Error fetching existing comments:', error);
    return [];
  }
}

/**
 * Update an existing comment
 */
export async function updateComment(
  owner: string,
  repo: string,
  commentId: number,
  body: string
): Promise<void> {
  try {
    await octokit.issues.updateComment({
      owner,
      repo,
      comment_id: commentId,
      body,
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    throw new Error('Failed to update comment');
  }
}

/**
 * Get the diff of a PR
 */
export async function getPullRequestDiff(
  owner: string,
  repo: string,
  pullNumber: number
): Promise<string> {
  try {
    const response = await octokit.pulls.get({
      owner,
      repo,
      pull_number: pullNumber,
      mediaType: {
        format: 'diff',
      },
    });

    return response.data as unknown as string;
  } catch (error) {
    console.error('Error fetching PR diff:', error);
    throw new Error('Failed to fetch PR diff');
  }
}

/**
 * Check if GitHub token is configured
 */
export function isConfigured(): boolean {
  return !!process.env.GITHUB_TOKEN;
}
