/**
 * Production server for the Issue Tracker frontend.
 *
 * Serves the Vite build output from ./dist/ and injects the API_BASE_URL
 * environment variable into index.html at request time so the browser-side
 * code can resolve it at runtime without a rebuild.
 *
 * Environment variables:
 *   PORT         — TCP port to listen on (default: 5173)
 *   API_BASE_URL — Backend base URL forwarded to the browser as
 *                  window.API_BASE_URL (e.g. http://localhost:3000).
 *                  When omitted the browser falls back to same-origin, which
 *                  works if the frontend and backend share an origin or the
 *                  user sets ?endpoint=<url> in the URL bar.
 */

import express from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, 'dist');

const PORT = parseInt(process.env.PORT ?? '5173', 10);
const API_BASE_URL = (process.env.API_BASE_URL ?? '').replace(/\/+$/, '');

const app = express();

// Serve static assets (JS, CSS, images …) directly from dist/
// Set cache-control headers so browsers cache hashed assets aggressively.
app.use(
  express.static(DIST, {
    index: false,          // we handle index.html ourselves
    maxAge: '1y',          // hashed filenames — safe to cache long
    immutable: true,
  }),
);

// SPA catch-all: every path that reaches here gets index.html with the
// API_BASE_URL injected as a <script> block before </head>.
app.get('*', (_req, res) => {
  let html;
  try {
    html = readFileSync(join(DIST, 'index.html'), 'utf-8');
  } catch {
    res.status(503).send('Frontend build not found. Run "npm run build" first.');
    return;
  }

  if (API_BASE_URL) {
    // Replace the placeholder comment left in index.html at build time.
    // JSON.stringify produces a valid JS string literal including quotes.
    const injection = `<script>window.API_BASE_URL = ${JSON.stringify(API_BASE_URL)};</script>`;
    html = html.replace('<!-- __API_BASE_INJECT__ -->', injection);
  }

  res
    .setHeader('Content-Type', 'text/html; charset=utf-8')
    .setHeader('Cache-Control', 'no-store')
    .send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Issue Tracker frontend listening on http://0.0.0.0:${PORT}`);
  if (API_BASE_URL) {
    console.log(`  API_BASE_URL → ${API_BASE_URL}`);
  } else {
    console.log(`  API_BASE_URL not set — browser will use same-origin or ?endpoint= param`);
  }
});
