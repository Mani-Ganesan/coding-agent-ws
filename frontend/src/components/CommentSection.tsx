import { useEffect, useState } from 'react';
import { useApi } from '../hooks/useApi';
import { ApiError } from '../api/client';
import type { Comment } from '../api/types';

interface CommentSectionProps {
  issueId: string;
}

/**
 * Displays the comment list for an issue and a form to add new comments.
 * Surfaces backend errors (404, 422) directly to the user.
 */
export default function CommentSection({ issueId }: CommentSectionProps) {
  const api = useApi();

  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Fetch comments on mount and whenever issueId or api changes
  useEffect(() => {
    let cancelled = false;
    setLoadingComments(true);
    api
      .getComments(issueId)
      .then((list) => {
        if (!cancelled) {
          setComments(list);
          setLoadError(null);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setLoadError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingComments(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api, issueId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!body.trim()) {
      setSubmitError('Comment body is required.');
      return;
    }

    setSubmitting(true);
    try {
      const comment = await api.addComment(issueId, body.trim());
      setComments((prev) => [...prev, comment]);
      setBody('');
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="comment-section" aria-label="Comments">
      <h2 className="comment-section__heading">
        Comments{!loadingComments && !loadError ? ` (${comments.length})` : ''}
      </h2>

      {loadingComments && (
        <div className="state-msg state-msg--loading" aria-live="polite">
          Loading comments…
        </div>
      )}

      {!loadingComments && loadError && (
        <div className="state-msg state-msg--error" role="alert">
          Failed to load comments: {loadError}
        </div>
      )}

      {!loadingComments && !loadError && comments.length === 0 && (
        <div className="state-msg state-msg--empty">No comments yet.</div>
      )}

      {!loadingComments && !loadError && comments.length > 0 && (
        <ol className="comment-list" aria-label="Comment list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <p className="comment__body">{c.body}</p>
              <time
                className="comment__date"
                dateTime={c.createdAt}
                title={new Date(c.createdAt).toLocaleString()}
              >
                {new Date(c.createdAt).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      )}

      <form className="add-comment-form" onSubmit={handleSubmit} noValidate>
        <h3 className="add-comment-form__heading">Add a comment</h3>

        {submitError && (
          <div className="form-error" role="alert">
            {submitError}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="comment-body" className="form-label">
            Comment <span aria-hidden="true" className="required-mark">*</span>
          </label>
          <textarea
            id="comment-body"
            className="form-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder="Leave a comment…"
            disabled={submitting}
            required
            aria-required="true"
          />
        </div>

        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting}
        >
          {submitting ? 'Posting…' : 'Post Comment'}
        </button>
      </form>
    </section>
  );
}
