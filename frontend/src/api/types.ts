/** Shared domain types matching the integration contract */

export type IssueStatus = 'open' | 'in_progress' | 'done';

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

export interface Comment {
  id: string;
  issueId: string;
  body: string;
  createdAt: string; // ISO-8601
}

export interface Summary {
  open: number;
  in_progress: number;
  done: number;
}

export interface ErrorResponse {
  error: string;
}

/** Maps each status to its human-readable label */
export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
};

/** The forward-only transition map */
export const NEXT_STATUS: Partial<Record<IssueStatus, IssueStatus>> = {
  open: 'in_progress',
  in_progress: 'done',
};
