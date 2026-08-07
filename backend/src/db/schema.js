const db = require('./connection');

function initialize() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (issue_id) REFERENCES issues(id)
    )
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status)
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_comments_issue_id ON comments(issue_id)
  `);
}

initialize();

module.exports = { initialize };
