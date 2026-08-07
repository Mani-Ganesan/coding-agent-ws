# Issue Tracker Backend

A Node.js/Express backend service for a team issue tracker, with SQLite-based durable storage.

## Quick Start

```bash
cd backend
npm install
npm start
```

The server starts in the foreground and listens on `http://127.0.0.1:3001` by default.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Port the server binds to |
| `HOST` | `127.0.0.1` | Host address to bind to |
| `ALLOWED_ORIGIN` | `*` | CORS origin to allow (set to frontend URL in production) |
| `DB_PATH` | `./data/issues.db` | Path to SQLite database file |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/issues` | Create an issue (`{title, description}`) |
| `GET` | `/api/issues` | List issues (optional `?status=open\|in_progress\|done`) |
| `GET` | `/api/issues/:id` | Get a single issue |
| `PATCH` | `/api/issues/:id/status` | Change issue status (`{status}`) |
| `POST` | `/api/issues/:id/comments` | Add a comment (`{body}`) |
| `GET` | `/api/issues/:id/comments` | List comments for an issue |
| `GET` | `/api/summary` | Get per-status issue counts |

## Status Lifecycle

Issues follow a strictly linear, forward-only lifecycle:

```
open → in_progress → done
```

Any other transition is rejected with HTTP 422.

## Error Responses

All errors return `{ "error": "human-readable message" }` with appropriate HTTP status codes:
- **422** — invalid input (empty title, unknown status, illegal transition, empty comment)
- **404** — referenced issue does not exist

## Project Structure

```
backend/
├── package.json          # Dependency manifest
├── src/
│   ├── index.js          # Entry point (starts the server)
│   ├── app.js            # Express app setup, middleware, route mounting
│   ├── routes/
│   │   ├── issues.js     # Issue CRUD and status update routes
│   │   ├── comments.js   # Comment routes (nested under issues)
│   │   └── summary.js    # Summary count route
│   ├── models/
│   │   ├── issue.js      # Issue domain logic (create, find, transition)
│   │   └── comment.js    # Comment domain logic (create, find)
│   ├── validation/
│   │   ├── issues.js     # Input validation for issue operations
│   │   └── comments.js   # Input validation for comment operations
│   └── db/
│       ├── index.js      # Database module entry point
│       ├── connection.js # SQLite connection setup
│       └── schema.js     # Table creation and migrations
└── data/
    └── issues.db         # SQLite database (created on first run)
```
