import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAppContext } from '../context/AppContext';
import type { Issue, IssueStatus } from '../api/types';
import IssueCard from './IssueCard';

type FilterValue = '' | IssueStatus;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

/**
 * Issue list with status filter tabs.
 * Reads/writes the ?status= search param so the filter is bookmarkable.
 * Refreshes whenever the global refreshKey changes.
 */
export default function IssueList() {
  const api = useApi();
  const { refreshKey } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') ?? '';
  const activeFilter: FilterValue =
    rawStatus === 'open' || rawStatus === 'in_progress' || rawStatus === 'done'
      ? rawStatus
      : '';

  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getIssues(activeFilter || undefined)
      .then((list) => {
        if (!cancelled) {
          setIssues(list);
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
  }, [api, activeFilter, refreshKey]);

  function setFilter(value: FilterValue) {
    if (value) {
      setSearchParams({ status: value });
    } else {
      setSearchParams({});
    }
  }

  return (
    <section className="issue-list-section">
      <div className="issue-list-header">
        <h1 className="page-title">Issues</h1>
        <div className="filter-tabs" role="tablist" aria-label="Filter by status">
          {FILTER_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              role="tab"
              aria-selected={activeFilter === value}
              className={`filter-tab${activeFilter === value ? ' filter-tab--active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="state-msg state-msg--loading" aria-live="polite">
          Loading issues…
        </div>
      )}

      {!loading && error && (
        <div className="state-msg state-msg--error" role="alert">
          Failed to load issues: {error}
        </div>
      )}

      {!loading && !error && issues.length === 0 && (
        <div className="state-msg state-msg--empty">
          {activeFilter
            ? `No ${activeFilter.replace('_', ' ')} issues found.`
            : 'No issues yet. Create the first one!'}
        </div>
      )}

      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list" aria-label="Issues">
          {issues.map((issue) => (
            <li key={issue.id}>
              <IssueCard issue={issue} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
