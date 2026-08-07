import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAppContext } from '../context/AppContext';
import type { Summary } from '../api/types';

/**
 * Sidebar panel showing per-status issue counts.
 * Each count links to the issue list filtered by that status.
 * Refreshes whenever the global refreshKey changes (after mutations).
 */
export default function SummaryPanel() {
  const api = useApi();
  const { refreshKey } = useAppContext();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getSummary()
      .then((s) => {
        if (!cancelled) {
          setSummary(s);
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
  }, [api, refreshKey]);

  return (
    <section className="summary-panel" aria-label="Issue counts by status">
      <h2 className="summary-panel__heading">Summary</h2>

      {loading && (
        <div className="summary-panel__loading" aria-live="polite">
          Loading…
        </div>
      )}

      {!loading && error && (
        <div className="summary-panel__error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && summary && (
        <ul className="summary-panel__list">
          <li>
            <Link
              to="/issues?status=open"
              className="summary-stat summary-stat--open"
            >
              <span className="summary-stat__count">{summary.open}</span>
              <span className="summary-stat__label">Open</span>
            </Link>
          </li>
          <li>
            <Link
              to="/issues?status=in_progress"
              className="summary-stat summary-stat--in-progress"
            >
              <span className="summary-stat__count">{summary.in_progress}</span>
              <span className="summary-stat__label">In Progress</span>
            </Link>
          </li>
          <li>
            <Link
              to="/issues?status=done"
              className="summary-stat summary-stat--done"
            >
              <span className="summary-stat__count">{summary.done}</span>
              <span className="summary-stat__label">Done</span>
            </Link>
          </li>
        </ul>
      )}
    </section>
  );
}
