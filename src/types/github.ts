export interface PullRequest {
  number: number;
  title: string;
  body: string | null;
  head: {
    sha: string;
    ref: string;
  };
  base: {
    sha: string;
    ref: string;
  };
  user: {
    login: string;
  };
}

export interface FileChange {
  filename: string;
  status: 'added' | 'modified' | 'removed' | 'renamed' | 'copied' | 'changed' | 'unchanged';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
}

export interface ReviewComment {
  path: string;
  line: number;
  body: string;
  side: 'RIGHT' | 'LEFT';
}

export interface CodeIssue {
  line: number;
  comment: string;
}

export interface ReviewResult {
  summary: string;
  commentsPosted: number;
}
