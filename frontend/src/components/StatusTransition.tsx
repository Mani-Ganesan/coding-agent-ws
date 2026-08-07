import { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { useAppContext } from '../context/AppContext';
import type { Issue } from '../api/types';
import { NEXT_STATUS, STATUS_LABELS } from '../api/types';
import { ApiError } from '../api/client';
import StatusBadge from './StatusBadge';

interface StatusTransitionProps {
  issue: Issue;
  onTransitioned: (updated: Issue) => void;
}

/**
 * Shows the current status and a button to advance to the next status.
 * Surfaces the backend's rejection message when a transition is illegal.
 */
export default function StatusTransition({ issue, onTransitioned }: StatusTransitionProps) {
  const api = useApi();
  const { triggerRefresh } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextStatus = NEXT_STATUS[issue.status];

  async function advance() {
    if (!nextStatus) return;
    setError(null);
    setLoading(true);
    try {
      const updated = await api.updateIssueStatus(issue.id, nextStatus);
      triggerRefresh(); // refresh summary counts
      onTransitioned(updated);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="status-transition">
      <div className="status-transition__current">
        <span className="status-transition__label">Status:</span>
        <StatusBadge status={issue.status} />
      </div>

      {nextStatus && (
        <button
          className="btn btn--primary status-transition__btn"
          onClick={advance}
          disabled={loading}
          aria-label={`Advance status to ${STATUS_LABELS[nextStatus]}`}
        >
          {loading ? 'Updating…' : `Mark ${STATUS_LABELS[nextStatus]}`}
        </button>
      )}

      {issue.status === 'done' && (
        <span className="status-transition__final">Issue is complete.</span>
      )}

      {error && (
        <div className="status-transition__error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
