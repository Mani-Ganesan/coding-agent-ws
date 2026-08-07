import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { useAppContext } from '../context/AppContext';
import { ApiError } from '../api/client';

/**
 * Form for creating a new issue.
 * Sends POST /api/issues and displays any 422 validation errors from the backend.
 */
export default function CreateIssueForm() {
  const api = useApi();
  const { triggerRefresh } = useAppContext();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setSubmitting(true);
    try {
      const issue = await api.createIssue(title.trim(), description.trim());
      triggerRefresh();
      navigate(`/issues/${issue.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="create-issue-form" onSubmit={handleSubmit} noValidate>
      <h1 className="page-title">New Issue</h1>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="issue-title" className="form-label">
          Title <span aria-hidden="true" className="required-mark">*</span>
        </label>
        <input
          id="issue-title"
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short description of the issue"
          disabled={submitting}
          required
          aria-required="true"
          aria-describedby={error ? 'create-error' : undefined}
          maxLength={500}
        />
      </div>

      <div className="form-field">
        <label htmlFor="issue-description" className="form-label">
          Description
        </label>
        <textarea
          id="issue-description"
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional — provide more details about the issue"
          rows={6}
          disabled={submitting}
        />
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting}
        >
          {submitting ? 'Creating…' : 'Create Issue'}
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => navigate('/issues')}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
