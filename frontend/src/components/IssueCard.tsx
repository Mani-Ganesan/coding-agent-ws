import { Link } from 'react-router-dom';
import type { Issue } from '../api/types';
import StatusBadge from './StatusBadge';

interface IssueCardProps {
  issue: Issue;
}

/** A single row in the issue list. Clicking navigates to the detail view. */
export default function IssueCard({ issue }: IssueCardProps) {
  const created = new Date(issue.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Link to={`/issues/${issue.id}`} className="issue-card">
      <div className="issue-card__main">
        <h2 className="issue-card__title">{issue.title}</h2>
        {issue.description && (
          <p className="issue-card__desc">{issue.description}</p>
        )}
      </div>
      <div className="issue-card__meta">
        <StatusBadge status={issue.status} />
        <span className="issue-card__date">{created}</span>
      </div>
    </Link>
  );
}
