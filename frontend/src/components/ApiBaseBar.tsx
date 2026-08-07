import { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

/**
 * Header bar that shows the resolved API base URL and lets the user
 * override it without a page reload.  The resolved address is always
 * visible so the user knows immediately which backend they are talking to.
 */
export default function ApiBaseBar() {
  const { apiBase, setApiBase } = useAppContext();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(apiBase);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setDraft(apiBase);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing, apiBase]);

  function commit() {
    const trimmed = draft.trim().replace(/\/+$/, '');
    if (trimmed) setApiBase(trimmed);
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') setEditing(false);
  }

  return (
    <div className="api-base-bar">
      <span className="api-base-bar__label">API:</span>
      {editing ? (
        <input
          ref={inputRef}
          className="api-base-bar__input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          aria-label="Backend API base URL"
        />
      ) : (
        <span className="api-base-bar__url" title={apiBase}>
          {apiBase}
        </span>
      )}
      <button
        className="api-base-bar__btn"
        onClick={() => (editing ? commit() : setEditing(true))}
        aria-label={editing ? 'Save API base URL' : 'Edit API base URL'}
      >
        {editing ? 'Save' : 'Edit'}
      </button>
    </div>
  );
}
