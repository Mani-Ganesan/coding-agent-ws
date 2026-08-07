const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: 'in_progress',
  in_progress: 'done',
};

function rowToIssue(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function create(title, description) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO issues (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  stmt.run(id, title, description || '', 'open', now, now);
  return findById(id);
}

function findAll(status) {
  if (status) {
    const stmt = db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC');
    return stmt.all(status).map(rowToIssue);
  }
  const stmt = db.prepare('SELECT * FROM issues ORDER BY created_at DESC');
  return stmt.all().map(rowToIssue);
}

function findById(id) {
  const stmt = db.prepare('SELECT * FROM issues WHERE id = ?');
  const row = stmt.get(id);
  return row ? rowToIssue(row) : null;
}

function updateStatus(id, newStatus) {
  const issue = findById(id);
  if (!issue) return { error: 'not_found' };

  if (!VALID_STATUSES.includes(newStatus)) {
    return { error: 'invalid_status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}` };
  }

  if (ALLOWED_TRANSITIONS[issue.status] !== newStatus) {
    return {
      error: 'invalid_transition',
      message: `Cannot transition from '${issue.status}' to '${newStatus}'. Allowed: ${issue.status} → ${ALLOWED_TRANSITIONS[issue.status] || '(terminal)'}`,
    };
  }

  const now = new Date().toISOString();
  const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?');
  stmt.run(newStatus, now, id);
  return { issue: findById(id) };
}

function getSummary() {
  const stmt = db.prepare(
    'SELECT status, COUNT(*) as count FROM issues GROUP BY status'
  );
  const rows = stmt.all();
  const summary = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    summary[row.status] = row.count;
  }
  return summary;
}

module.exports = {
  VALID_STATUSES,
  create,
  findAll,
  findById,
  updateStatus,
  getSummary,
};
