# DevTrack — AI-assisted development record

**Developer:** Thatireddy Anil Kumar Reddy  
**Assessment:** Frigga Cloud — Software Developer Intern

This record distinguishes analysis and suggestions received from Code0, source generated with ChatGPT assistance, locally reported results, and pending verification. Four substantive Code0 static reviews are recorded (Activities 1–3 and 5). Activity 4 was attempted but blocked by missing source access. Complete and record at least the genuine activities required by the assessment before submitting. Do not attribute ChatGPT-generated implementation or mock tests to Code0.

## Summary

| Activity | Tool | Review status | Implementation and verification |
|---|---|---|---|
| 1. Backend security and startup | Code0 | Static review received | Hardened code supplied with ChatGPT assistance; successful local startup confirmed; detailed runtime security regression pending |
| 2. Authentication security | Code0 | Static review received | Dummy bcrypt comparison code supplied with ChatGPT assistance; developer reports app working; specific auth regression results and final auth source not confirmed |
| 3. Project CRUD and ownership | Code0 | Static review received; one low-severity finding | Project source supplied; developer reports app working; individual CRUD/ownership evidence pending |
| 4. Task, bug and data integrity | Code0 | Attempted; blocked by missing source access | Phase 4 source generated; 22 validation tests passed in generation environment; developer reports app working; Code0 review and formal transaction/CRUD evidence pending |
| 5. React and integration | Code0 | Static review received: 1 high, 2 medium, 2 low findings | Historical 11 tests/build/mock browser passed; remediation and formal live verification pending |

## Activity 1 — Backend security and code quality

**Evidence:** The user shared a file-specific Code0 response for backend/server.js and backend/config/db.js. It reported three low-severity findings. Code0 subsequently provided a hardening plan but could not apply it because its build environment lacked a repository checkout. GitHub upload alone did not resolve that limitation.

**Review request scope:** Express configuration, MongoDB startup, CORS, error handling and environment-variable security. The exact submitted prompt should be copied from the Code0 history if needed; this is a reconstruction of its scope, not a verbatim transcript.

### Findings actually reported

1. The public health endpoint revealed database availability.
2. Custom API JSON error/404 middleware was missing; default error responses could expose development stack details.
3. A localhost-only CORS default would block a differently hosted front end if CLIENT_URL were not configured.

Code0 also observed that MongoDB was awaited before the server listened and that startup failures exited the process. It explained that CORS is not authorization.

### Recommendations and implementation record

- Minimal HTTP 200/503 health response without explicit MongoDB state.
- API-only 404 and centralized JSON error responses, including malformed JSON.
- Validate HTTP(S) client origin, use localhost during development and reject absent production configuration.
- Keep fail-fast startup.

ChatGPT prepared a complete server.js implementing these changes after Code0 could not edit the checkout. Earlier user logs showed dotenv loading and fail-fast MongoDB startup failures. A subsequent terminal log confirmed MongoDB connected, server running on port 5000, allowed frontend localhost:5173 and all five API modules ready. This confirms startup, not every route or security behavior.

### Independent verification

- Historical standalone Mongoose connection test on user's PC: **passed**, with output “MongoDB Connected Successfully”.
- Earlier full server startup: **failed** because Atlas was unreachable. Preserve that failure in the history.
- Later full server startup on 18 December 2026: **passed**, according to the user’s terminal log. The developer subsequently reported all application features working.
- Syntax check on the user's copied files, health status/body, CORS, API 404, malformed JSON, missing/invalid production CLIENT_URL, disconnect/503, and recovery: **pending confirmation**.

**Learning:** Separate runtime configuration and error handling from database credentials; check service availability without returning internal information. A static finding is not proof that a deployed instance is affected.

## Activity 2 — Authentication security

**Evidence:** Code0 initially reported no accessible files; this is not a clean review. A later user-supplied Code0 response provided concrete authentication findings after the source-file workflow was suggested.

**Reviewed scope:** models/User.js, controllers/authController.js, middleware/authMiddleware.js, routes/authRoutes.js, server.js. The exact source version and submitted prompt should be retained with the actual Code0 transcript.

### Findings actually reported

- If account privacy is a requirement, a distinct duplicate registration response can reveal account existence.
- Nonexistent-account login can return earlier than wrong-password login; compare against a dummy bcrypt hash for the nonexistent account while keeping the 401 response identical.
- Static positive observations: bcrypt cost 12 and 72-byte bound; passwordHash excluded by default and explicitly selected for login; allowlisted user responses; HS256 JWT, one-hour expiry, issuer/audience and verification constraints; current database user required for protected profile; duplicate-key race handling; single-instance rate limiting.
- Recommended extra tests for malformed/expired tokens, wrong signature/issuer/audience, invalid subject, deleted accounts, password limits, casing/whitespace duplicates, concurrent registration, 429 and generic database errors. A shared rate-limit store was suggested for multi-instance deployment.

### Implementation decision

ChatGPT provided an updated complete authController.js with a dummy hash generated once on controller load (cost 12) and bcrypt comparisons for both nonexistent accounts and incorrect passwords. Explicit duplicate registration feedback (409) was retained for usability and documented as account-enumeration risk. Timing mitigation is not a guarantee of indistinguishable response times.

The later successful startup and developer functional confirmation do not prove this exact authentication change was copied or all timing/security tests passed. Verify the final local source and record the actual changes.

### Independent verification

Registration, login, duplicate email, invalid/missing/expired JWT, deleted user, hash exclusion, both 401 failure branches, limiter and supplementary timing tests: **pending local verification**. Run them using disposable accounts. Do not record timing parity without measurements.

**Learning:** Authentication verifies identity; authorization controls resource access. Password hashing and token verification do not replace account privacy, rate limiting or negative tests.

## Activity 3 — Project CRUD and ownership

**Status:** Static review received, reported by developer on 18 December 2026. No critical or high-severity issue was verified. Code0 reported one low-severity availability concern; this is not a guarantee of security.

**Review scope:** backend/models/Project.js, backend/controllers/projectController.js and backend/routes/projectRoutes.js. Exact prompt and reviewed commit were not supplied.

### Actual Code0 finding

| Severity | File / location | Finding | Confidence |
|---|---|---|---|
| LOW | backend/routes/projectRoutes.js — router.use(protect) through CRUD routes | No project-specific or general rate limiter after authentication; repeated project creation or searches could affect availability or database load. | 7/10 |

### Secure behavior reported by Code0

- Every project route requires protect before controllers execute.
- Creation assigns owner from req.user._id, not request input.
- Read, update and delete queries filter by both _id and owner.
- Project owner is required and immutable.
- Input allowlists reject unsupported fields, invalid enums, oversized text, invalid dates, malformed IDs and empty updates.
- Search text is escaped before constructing MongoDB regular expressions.
- publicProject responses omit owner, password fields and internal metadata.
- Pagination and search values are bounded.

### Recommendations and developer response

Add a project API rate limiter and consider project creation quotas. For larger datasets, consider indexed/text search or cursor-based pagination rather than raising the 100-item limit. Implementation of these recommendations is not confirmed; no source changes were made as part of this documentation update.

### Verification

Developer reports the application working locally. Formal cross-account denial, invalid CRUD inputs, search, pagination, rate limiting and load tests remain pending. Retain the actual Code0 transcript and reviewed source version as evidence.

**Learning:** Owner-scoped authorization protects individual records; rate limiting and resource quotas address availability separately.

## Activity 4 — Task, bug and data integrity

**Status:** Review attempted on 18 December 2026; blocked by unavailable source files. No security findings or secure behavior were verified by Code0.

### Actual Code0 response (developer-supplied)

> Please provide the task and bug module source files:
>
> - `backend/models/Task.js`
> - `backend/models/Bug.js`
> - `backend/controllers/taskController.js`
> - `backend/controllers/bugController.js`
> - `backend/routes/taskRoutes.js`
> - `backend/routes/bugRoutes.js`
> - Any utility files used for progress calculation or cascade deletion
>
> I can’t verify ownership, relationships, Kanban transitions, automatic progress, cascade deletion, or database integrity because these files aren’t available in the workspace or supplied conversation. No remote build environment or `.env` access is needed.

**Next action:** Provide the requested source files to Code0, including relevant project controller and utility files, and rerun the review. Do not provide secrets. This blocked attempt does not count as a completed substantive review.

**Files to provide:** Task.js, Bug.js, Project.js, taskController.js, bugController.js, projectController.js, dashboardController.js, itemController.js, validation.js, projectProgress.js, relevant routes, authMiddleware.js and server.js.

**Suggested Code0 prompt:**

> Review the Phase 4 source for project/task/bug ownership, mass assignment, query injection, immutable references, statuses/deadlines, progress calculations, grouped dashboard counts and transaction correctness. Review the parent write in child creation and project cascade deletion for concurrent orphan risks. Report findings with code evidence, severity, suggestions and manual verification tests. Do not access a remote build or secrets; do not modify files or claim runtime verification.

**Implementation context (ChatGPT-provided code):** Task and Bug share a reusable controller; creation checks parent ownership in a transaction and writes its internal childRevision. Project deletion deletes the owned parent and related owned children within one transaction. Progress is computed from tasks, not a client-submitted percentage.

**Independent evidence from generation environment:** 22/22 backend validation tests passed and supplied JavaScript syntax checks passed. These are not Code0 execution results and do not verify MongoDB transactions or authenticated API calls. The 48-request Postman collection was prepared, not executed.

### Complete after genuine review

- Actual prompt/date and files provided: Pending.
- Actual Code0 response: source access blocker recorded above; substantive findings pending.
- Actual changes and diff: Pending.
- Local validation tests, cross-account resource denial, progress/dashboard counts, cascade deletion and concurrent child-create/delete tests: Pending.

**Learning to demonstrate:** Referential consistency and concurrency require database-level coordination, not just a sequential series of deletes.

## Activity 5 — React frontend and integration

**Status:** Substantive static review received on 18 December 2026 after an initial source-access blocker. Code0 reported five findings; no build or runtime tests were executed by Code0.

**Review scope (planned; exact supplied file list not independently confirmed):** frontend/src/services/api.js, context/AuthContext.jsx, App.jsx, pages/AuthPage.jsx, ResourcePage.jsx, Kanban.jsx, components/ResourceForm.jsx and relevant backend API contract.

**Suggested Code0 prompt:**

> Review the supplied frontend statically. Check Axios base URL and Bearer token handling, protected routes and session restoration, expired-token behavior, validation, immutable project references, exact backend endpoints and request fields, pagination, stale/loading/error states, Kanban status updates, mobile/keyboard controls and delete confirmations. Provide file-specific findings, fixes and tests. Use only pasted source, do not read secrets or modify files, and do not claim runtime verification.

**Implementation context (ChatGPT-provided code):** React routes, authentication/theme contexts, Axios interceptors, forms, dashboard, responsive pages and mock-browser test were generated. The application retrieves server-calculated statistics and uses PATCH for edits and Kanban transitions.

**Independent evidence from generation environment:** 11/11 frontend unit tests and Vite production build passed. Chromium smoke test passed against a mocked API: registration, protected routes, login/logout, project/task creation, status-selector movement, bug creation/edit, dashboard, mobile navigation, theme persistence and delete API invocation. No live database or Code0 execution involved.

### Actual Code0 findings

| Severity | File / location | Finding | Confidence |
|---|---|---|---|
| High | frontend/src/services/api.js — interceptor and TOKEN_KEY | JWTs in sessionStorage are accessible to injected JavaScript if XSS occurs; no CSP evidence was supplied. This is a conditional exposure risk, not proof of an exploitable XSS. | 9/10 |
| Medium | frontend/src/services/api.js — baseURL | Missing production VITE_API_URL falls back to http://localhost:5000/api, which can break hosted integration. | 10/10 |
| Medium | frontend/src/pages/AuthPage.jsx — submit | Login password prevalidation is limited; registration name/email limits partly rely on browser constraints. Server validation remains authoritative. | 8/10 |
| Low | frontend/src/services/api.js — errorMessage | Backend message is returned without checking its type, potentially producing invalid React content. | 7/10 |
| Low | frontend/src/pages/Kanban.jsx — project filter and task moves | Concurrent moves are disabled, but failed moves may leave UI/server state inconsistent until refresh; no optimistic rollback is provided. | 8/10 |

### Positive observations reported by Code0

- App.jsx uses Protected routes and redirects unauthenticated users to /login.
- AuthContext.jsx restores sessions through /auth/profile and aborts on unmount.
- api.js clears tokens and dispatches logout on 401 except login/register requests.
- AuthPage.jsx normalizes submitted values and reports password length enforcement; the review also notes limited login prevalidation, so verify the exact distinction in source.
- HashRouter supports static hosting without server-side route rewrites.
- React JSX escapes API text; no dangerouslySetInnerHTML was found in supplied files.
- styles.css provides mobile sidebar, stacked Kanban columns, responsive grids, visible focus and reduced-motion support.
- UI route guards do not replace backend authorization.

### Code0 testing suggestions

- Refresh authenticated and unauthenticated tabs; test expired tokens and 401 logout.
- Test missing/malformed VITE_API_URL, HTTPS, CORS and timeouts.
- Test malformed backend error bodies.
- Test short names, invalid emails and passwords at 12 and 72 UTF-8 bytes.
- Test drag/drop and status-selector moves for success, 401, 403, 404, network failures and concurrent moves.
- Test mobile widths, keyboard navigation, dialog cancellation, Escape menu closing and prefers-reduced-motion.
- Build and serve through a production static host to verify assets and HashRouter navigation.

### Follow-up recommendations (ChatGPT synthesis, not implemented or verified)

- Consider HttpOnly Secure cookies with appropriate CSRF controls and a restrictive CSP; avoid claiming CSP alone eliminates XSS risk.
- Require a valid production API URL at build time, validate error message types, improve client validation and refresh or reconcile Kanban state after failed requests.
- Record accepted/rejected recommendations, actual changes, reviewed commit and exact prompt when available. All remediation and live regression tests remain pending confirmation.
- Code0 response metadata: 33 seconds, 25k tokens (as supplied by developer). Static analysis only; no Code0 frontend build or runtime execution.

**Learning to demonstrate:** Match the API contract and manage authentication, asynchronous failures and refreshes explicitly. Frontend route guards supplement, but never replace, server-side authorization.

## Evidence capture template

For each completed Code0 activity, append an entry:

- Date and tool/version (if visible):
- Actual prompt:
- Source files and reviewed commit/version:
- Actual response excerpt or sanitized screenshot path:
- Finding, severity and relevant code:
- Accepted/rejected recommendation and reason:
- Developer contribution and AI-generated portions:
- Commands/tests actually performed:
- Actual result and supporting screenshot/log:
- Remaining limitations:

Never include real passwords, tokens, connection strings or database credentials. Preserve earlier truthful records when updating this file. The assessment requires actual use and independent verification, not simply a prepared prompt.

## Deployment assistance — planned (not a sixth completed Code0 activity)

ChatGPT prepared a Render deployment plan for the existing monorepo (Node/Express web service, React static site and MongoDB Atlas), including production origin configuration, build-time frontend API configuration, Atlas IP restrictions and verification steps. Deployment is not claimed complete. Record actual service URLs, deployed commit, build logs and test results after hosting. Never record server secrets or tokens in this file.
