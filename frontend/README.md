# Issue Tracker — Frontend

React + Vite + TypeScript single-page application for the Issue Tracker backend.

## Quick start

```bash
cd frontend
npm install
npm start          # builds then serves on http://localhost:5173
```

`npm start` runs `npm run build` (Vite) then `node server.mjs` (Express).

To watch for changes during development instead:

```bash
npm run dev        # Vite dev server with HMR on http://localhost:5173
```

## Setting `API_BASE_URL`

The frontend resolves the backend address at runtime using the first of these
that is present:

| Priority | Source | How to set |
|---|---|---|
| 1 | `?endpoint=<url>` query parameter | Append `?endpoint=http://backend:3000` to the page URL in the browser |
| 2 | `window.API_BASE_URL` (server-injected) | Set the `API_BASE_URL` environment variable when running `server.mjs` |
| 3 | `window.location.origin` | Default — works when the frontend and backend share the same origin |

**Setting via environment variable (recommended for deployment):**

```bash
API_BASE_URL=http://localhost:3000 npm start
```

or, if you manage start separately:

```bash
npm run build
API_BASE_URL=http://backend-host:3000 node server.mjs
```

The resolved API base URL is always visible in the header bar and can be
edited in the browser without reloading.

## Port

The server listens on port `5173` by default. Override with the `PORT`
environment variable:

```bash
PORT=8080 API_BASE_URL=http://backend:3000 node server.mjs
```

## Project layout

```
frontend/
├── server.mjs              # Production Express server (injects API_BASE_URL)
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
└── src/
    ├── main.tsx            # React entry point
    ├── App.tsx             # Router + context setup
    ├── api/
    │   ├── types.ts        # Issue, Comment, Summary types + constants
    │   └── client.ts       # API client factory + runtime URL resolution
    ├── context/
    │   └── AppContext.tsx  # Shared apiBase + refresh trigger
    ├── hooks/
    │   └── useApi.ts       # Hook returning a bound API client
    ├── pages/
    │   ├── IssuesPage.tsx
    │   ├── CreateIssuePage.tsx
    │   └── IssueDetailPage.tsx
    ├── components/
    │   ├── Layout.tsx          # App shell (header + sidebar + main)
    │   ├── ApiBaseBar.tsx      # Shows and allows editing the resolved API URL
    │   ├── SummaryPanel.tsx    # Per-status issue counts (sidebar)
    │   ├── IssueList.tsx       # Filterable list of issues
    │   ├── IssueCard.tsx       # Single issue row
    │   ├── CreateIssueForm.tsx # New-issue form with error display
    │   ├── IssueDetail.tsx     # Full issue view
    │   ├── StatusBadge.tsx     # Coloured status pill
    │   ├── StatusTransition.tsx# Advance-status control
    │   └── CommentSection.tsx  # Comment list + add-comment form
    └── styles/
        └── main.css            # CSS custom properties design system
```

## API contract consumed

All calls go to `<API_BASE_URL>/api/...`:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/issues` | Create issue |
| `GET` | `/api/issues` | List issues (optional `?status=`) |
| `GET` | `/api/issues/:id` | Get single issue |
| `PATCH` | `/api/issues/:id/status` | Advance status |
| `POST` | `/api/issues/:id/comments` | Add comment |
| `GET` | `/api/issues/:id/comments` | List comments |
| `GET` | `/api/summary` | Per-status counts |

Error responses use the `{ error: string }` envelope; the UI renders the
backend's own message rather than a generic substitute.
