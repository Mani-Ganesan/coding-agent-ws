import type { IssueStatus } from '../api/types';
import { STATUS_LABELS } from '../api/types';

interface StatusBadgeProps {
  status: IssueStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status.replace('_', '-')}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
