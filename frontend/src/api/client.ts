import type { Issue, Comment, Summary } from './types';

/**
 * Resolve the backend base URL at runtime.
 *
 * Priority order (first match wins):
 *   1. `?endpoint=<url>` query parameter
 *   2. `window.API_BASE_URL` global (injected by the production server from the
 *      API_BASE_URL environment variable)
 *   3. `window.location.origin` — same-origin default; works with no config when
 *      the frontend and backend are served by the same process.
 */
export function resolveApiBase(): string {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('endpoint');
  if (fromQuery) {
    return fromQuery.replace(/\/+$/, '');
  }

  const injected = (window as Window & { API_BASE_URL?: string }).API_BASE_URL;
  if (typeof injected === 'string' && injected.length > 0) {
    return injected.replace(/\/+$/, '');
  }

  return window.location.origin;
}

/** Typed error thrown when the backend returns a non-2xx response */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Low-level fetch wrapper — parses JSON, throws ApiError on non-2xx */
async function request<T>(
  baseUrl: string,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Always try to parse JSON — backend always returns JSON per contract
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(res.status, `Non-JSON response from ${url} (HTTP ${res.status})`);
  }

  if (!res.ok) {
    const errMsg =
      data !== null &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `HTTP ${res.status}`;
    throw new ApiError(res.status, errMsg);
  }

  return data as T;
}

/**
 * Create a bound API client for a given base URL.
 * Recreating the client when baseUrl changes automatically re-fetches
 * in any hook that lists the client as a dependency.
 */
export function createApiClient(baseUrl: string) {
  const base = baseUrl.replace(/\/+$/, '');

  return {
    baseUrl: base,

    /** POST /api/issues */
    createIssue(title: string, description: string): Promise<Issue> {
      return request<Issue>(base, 'POST', '/api/issues', { title, description });
    },

    /** GET /api/issues[?status=...] */
    getIssues(status?: string): Promise<Issue[]> {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      return request<Issue[]>(base, 'GET', `/api/issues${qs}`);
    },

    /** GET /api/issues/:id */
    getIssue(id: string): Promise<Issue> {
      return request<Issue>(base, 'GET', `/api/issues/${encodeURIComponent(id)}`);
    },

    /** PATCH /api/issues/:id/status */
    updateIssueStatus(id: string, status: string): Promise<Issue> {
      return request<Issue>(base, 'PATCH', `/api/issues/${encodeURIComponent(id)}/status`, {
        status,
      });
    },

    /** POST /api/issues/:id/comments */
    addComment(issueId: string, body: string): Promise<Comment> {
      return request<Comment>(
        base,
        'POST',
        `/api/issues/${encodeURIComponent(issueId)}/comments`,
        { body },
      );
    },

    /** GET /api/issues/:id/comments */
    getComments(issueId: string): Promise<Comment[]> {
      return request<Comment[]>(
        base,
        'GET',
        `/api/issues/${encodeURIComponent(issueId)}/comments`,
      );
    },

    /** GET /api/summary */
    getSummary(): Promise<Summary> {
      return request<Summary>(base, 'GET', '/api/summary');
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
