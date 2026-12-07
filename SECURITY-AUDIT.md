# ProMoney security audit

Audited on 2026-12-07 against `origin/main` at `390b811b0e895f5a6508445e1d31c3ab5a5a9850`.

| Check | Status | Evidence |
| --- | --- | --- |
| 1. API key storage | PASS | Scanned tracked frontend and backend files for key-shaped strings, credential assignments and exact local credential values. The reviewed matches were environment references, documented placeholders or synthetic test fixtures. Meta, Tavily and Groq read their keys from the server environment. See check 18 for the separate demo credential exposure. |
| 2. Environment files and Git history | PASS | `git check-ignore --no-index` confirmed `.env` and `.env.local` are ignored at the root and in both apps. `git ls-files` found only `.env.example` among environment files. After fetching remote refs and tags, the path history contained only templates. A redacted scan covered 1,277 Git objects from all refs and local reflogs for credential signatures, assignments and exact local values. No committed credential was found in the reviewed history. |
| 3. Login required for private pages and APIs | PASS | `App.jsx` wraps workspace routes in `ProtectedRoute`. In `backend/tests/twoUserIsolation.test.js`, `L4: requireAuth rejects unauthenticated requests across data routes with 401` passed. A production-mode HTTP check returned 401 for all 53 private method and path combinations, including detailed reports, chat, photo scans and uploads. Public entry points cover health and authentication. |
| 4. User data isolation | PASS | `N3 & A5: Two-user isolation — User B cannot read, edit, or delete User A records on any route` and `Detailed report only reads the authenticated user’s data and rejects a foreign account` passed. Period and Grow tools receive the authenticated ID from `laboController.js`. Photo scans stage locally, then return review proposals through the authenticated scan route. Receipt confirmation and undo use the same ownership-checked transaction routes. |
| 5. Server-side input validation | PASS | `validateRegisterInput` and Google token verification guard auth. `transactionsController.js` validates dates, amounts and owned account and category references and normalizes text fields. Settings validate preferences, profile, password and avatar. `previewStatement` checks the format and parsed rows. `laboController.js` trims and caps chat input, and `conversationHistory` limits turn count, role and length. |
| 6. Password hashing and policy | PASS | `hashPassword` does not store the plain password and verifies correctly, and the random-salt test passed. The policy test requires at least 10 characters, a letter and a digit. Registration and password changes call `validatePasswordPolicy` and save scrypt hashes. Credential-bearing application logs were removed in check 14. See check 18 for the shared demo password. |
| 7. XSS and Nidhi markdown | PASS | Tracked app source has no `dangerouslySetInnerHTML` or `innerHTML` assignments. The sanitizer is the `ChatMarkdown` allowlisted React renderer plus React’s text escaping. It emits text and React list and emphasis elements, so raw markup is escaped. Tavily links are separately limited to HTTP(S) URLs without embedded credentials. |
| 8. Rate limiting | GAP | `Phase 3 Control 3 & 5` confirmed 10 failed logins per email and IP in 15 minutes lead to 429. The chat, parse, scan and statement import routes have payload caps and no application request quota. Add per-user quotas for AI and import routes. |
| 9. API authorization and record ownership | PASS | Private routers use `requireAuth`, which derives the request user from the verified token. Controllers use that ID for model reads and writes. The isolation tests cover foreign record IDs, and the transaction and report spot checks verified account and category references are checked against the authenticated user. Public authentication and health endpoints are outside this ownership requirement. |
| 10. Explicit CORS with credentials | FIXED | `securityHeaders.js` now disables CORS in production if `CLIENT_ORIGIN` is missing or `*`. The production-mode HTTP response returned the configured origin and `Access-Control-Allow-Credentials: true`. A request carrying a foreign origin received only the configured origin, which the browser would reject for that caller. |
| 11. Security headers on real responses | FIXED | The production-mode `GET /api/health` response included `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `Strict-Transport-Security: max-age=31536000`, `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY`. CSP and HSTS were added to the API middleware. |
| 12. Production error handling | FIXED | With `NODE_ENV=production`, a request using an intentionally unavailable loopback DB returned HTTP 500 with generic JSON. Regression coverage checks both 400 and 500 for omitted internal details. Route inventory showed no debug or test routes, and `/api/debug` and `/api/test` returned 404. |
| 13. Package advisories | GAP | `npm audit` started at backend 1 high and 7 moderate, and frontend 3 high and 1 moderate. Compatible patches were applied to `body-parser` (1.20.9), `react-router` and `react-router-dom` (7.18.5), and `vite` (6.4.5). The backend now has no high or critical findings and 7 moderate findings (`archiver`, `archiver-utils`, `exceljs`, `glob`, `rimraf`, `uuid`, `zip-stream`). The frontend has one high package, `xlsx`, with two advisories and no npm fix. No critical findings remain. [Prototype pollution](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6), [regular-expression denial of service](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9). |
| 14. Sensitive debug output | FIXED | Removed raw request URLs and error messages from central API logs, provider response bodies from Meta and Groq diagnostics, user questions from grounding logs, and user IDs and queries from Tavily logs. Logging tests now verify only diagnostic metadata is emitted. |
| 15. Upload type and size | GAP | Fixed avatar and photo validation to accept JPEG/JPG, PNG and WebP data URLs whose file signatures match the declared type. Avatar limit is 300,000 data-URL characters. Chat photo limit is 1,800,000 data-URL characters under the 2 MB JSON limit. Statement import accepts CSV, XLSX and PDF up to 8 MiB, with CSV encoding and column validation, XLSX ZIP signature and workbook parsing, and PDF signature and parsing. The separate Settings JSON backup picker parses locally and has no explicit file-size cap. |
| 16. TiDB access and TLS | GAP | The configured TiDB connection completed an authenticated TLS handshake without issuing a query. `DB_SSL` is enabled locally and `db.js` requires TLS 1.2 or later and certificate validation in that mode. Models use a server-side pool and route review found no endpoint exposing the database connection. TiDB Cloud network allowlist and public endpoint settings require administrative verification. |
| 17. Key rotation readiness | GAP | Server credentials are `DB_USER` and `DB_PASSWORD`, `JWT_SECRET`, `META_API_KEY`, `TAVILY_API_KEY`, `GROQ_API_KEY` and the shared `DEMO_PASSWORD`. Google sign-in uses the public identifiers `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` and uses no `GOOGLE_CLIENT_SECRET`. No server key matched committed history or the tracked example. **`DEMO_PASSWORD` MUST ROTATE** with Suman after the shared-demo flow stops embedding it in JS. No external sharing history was available for verification. |
| 18. Production frontend bundle | GAP | Scanned all production JS chunks against configured values. `DB_PASSWORD`, `JWT_SECRET`, `META_API_KEY`, `TAVILY_API_KEY` and `GROQ_API_KEY` were absent. `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` were present as intended. `vite.config.js` also permits `DEMO_` variables and `AuthContext.jsx` embeds `DEMO_EMAIL` and `DEMO_PASSWORD`. Removing the credential requires changing the shared-demo sign-in flow. |
| 19. Tracked `.env.example` | PASS | Compared every nonempty example key against the local root environment without printing values. The matching entries are configuration defaults. Both credential checks returned `NO MATCH`. See the per-key results below. |

## Environment template comparison

| Key | Result |
| --- | --- |
| `PORT` | MATCH |
| `CLIENT_ORIGIN` | MATCH |
| `DB_HOST` | NO MATCH |
| `DB_PORT` | NO MATCH |
| `DB_USER` | NO MATCH |
| `DB_PASSWORD` | NO MATCH |
| `DB_NAME` | MATCH |
| `DB_SSL` | MATCH |
| `JWT_SECRET` | NO MATCH |
| `JWT_EXPIRES_SECONDS` | NO MATCH |
| `GOOGLE_CLIENT_ID` | NO MATCH |
| `AI_PROVIDER` | MATCH |
| `VITE_API_URL` | MATCH |
| `VITE_GOOGLE_CLIENT_ID` | NO MATCH |

## Backend suite

`npm test` passed 200/200 on latest `origin/main` and 202/202 on this branch. Both runs used an isolated local MySQL database with test fixtures.

## Frontend suite

`node --test frontend/tests/*.test.mjs` passed 7/7 before and after the changes.

## Production build

`npm run build --prefix frontend` passed before and after the changes. The minified entry was 1,536,730 bytes in both builds. Node gzip reported 398,415 bytes on main and 398,416 bytes on this branch.

## Verification limits

HTTP checks used the running backend in production mode on loopback. The deployed edge's headers, effective rate limits and client environment were outside this verification. The TiDB handshake used the configured connection. The Cloud network policy and prior out-of-band credential sharing were unverified.

The existing general Nidhi chat path passes the user's finance snapshot to Muse Wonder before Ember fallback (`nidhiChatContext.js`, `laboChat.js`, `wonderConversation.js`). That is a gap against the Ember-only requirement. Changing provider routing affects the live-web and tool flows and needs its own change.
