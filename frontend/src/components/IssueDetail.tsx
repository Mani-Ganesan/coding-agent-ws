import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import type { Issue } from '../api/types';
import StatusBadge from './StatusBadge';
import StatusTransition from './StatusTransition';
import CommentSection from './CommentSection';

interface IssueDetailProps {
  issueId: string;
}

/**
 * Displays full issue detail: metadata, description, status transition control,
 * and the comment section.
 */
export default function IssueDetail({ issueId }: IssueDetailProps) {
  const api = useApi();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getIssue(issueId)
      .then((i) => {
        if (!cancelled) {
          setIssue(i);
          setError(null);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api, issueId]);

  if (loading) {
    return (
      <div className="state-msg state-msg--loading" aria-live="polite">
        Loading issue…
      </div>
    );
  }

  if (error) {
    return (
      <div className="issue-detail">
        <Link to="/issues" className="back-link">
          ← Back to issues
        </Link>
        <div className="state-msg state-msg--error" role="alert">
          Failed to load issue: {error}
        </div>
      </div>
    );
  }

  if (!issue) return null;

  const createdAt = new Date(issue.createdAt).toLocaleString();
  const updatedAt = new Date(issue.updatedAt).toLocaleString();

  return (
    <article className="issue-detail">
      <Link to="/issues" className="back-link">
        ← Back to issues
      </Link>

      <header className="issue-detail__header">
        <h1 className="issue-detail__title">{issue.title}</h1>
        <StatusBadge status={issue.status} />
      </header>

      <dl className="issue-detail__meta">
        <div className="issue-detail__meta-row">
          <dt>Created</dt>
          <dd>
            <time dateTime={issue.createdAt}>{createdAt}</time>
          </dd>
        </div>
        <div className="issue-detail__meta-row">
          <dt>Updated</dt>
          <dd>
            <time dateTime={issue.updatedAt}>{updatedAt}</time>
          </dd>
        </div>
        <div className="issue-detail__meta-row">
          <dt>ID</dt>
          <dd>
            <code className="issue-id">{issue.id}</code>
          </dd>
        </div>
      </dl>

      {issue.description && (
        <section className="issue-detail__description">
          <h2 className="issue-detail__section-heading">Description</h2>
          <p className="issue-detail__description-text">{issue.description}</p>
        </section>
      )}

      <StatusTransition
        issue={issue}
        onTransitioned={(updated) => setIssue(updated)}
      />

      <CommentSection issueId={issue.id} />
    </article>
  );
}
