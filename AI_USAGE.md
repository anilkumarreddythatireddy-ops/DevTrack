# DevTrack — AI-assisted development record

**Developer:** Thatireddy Anil Kumar Reddy  
**Assessment:** Frigga Cloud — Software Developer Intern

This record distinguishes analysis and suggestions received from Code0, source generated with ChatGPT assistance, locally reported results, and pending verification. The five activities below are **not five completed Code0 reviews**. Complete and record at least the genuine activities required by the assessment before submitting. Do not attribute ChatGPT-generated implementation or mock tests to Code0.

## Summary

| Activity | Tool | Review status | Implementation and verification |
|---|---|---|---|
| 1. Backend security and startup | Code0 | Static review received | Hardened code supplied with ChatGPT assistance; successful local startup confirmed; detailed runtime security regression pending |
| 2. Authentication security | Code0 | Static review received | Dummy bcrypt comparison code supplied with ChatGPT assistance; developer reports app working; specific auth regression results and final auth source not confirmed |
| 3. Project CRUD and ownership | Code0 | Prompt prepared; findings not provided | Project source supplied; developer reports app working; individual CRUD/ownership evidence pending |
| 4. Task, bug and data integrity | Code0 | Prompt prepared; findings not provided | Phase 4 source generated; 22 validation tests passed in generation environment; developer reports app working; Code0 review and formal transaction/CRUD evidence pending |
| 5. React and integration | Code0 | Prompt prepared; findings not provided | Phase 5 source generated; 11 tests/build/mock browser passed in generation environment; developer reports app working; Code0 and formal live verification evidence pending |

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

**Status:** Review prompt prepared. No actual Code0 findings supplied.

**Files to provide:** models/Project.js, controllers/projectController.js, routes/projectRoutes.js, middleware/authMiddleware.js, server.js; if reviewing the current version, also utils/validation.js and utils/projectProgress.js.

**Suggested Code0 prompt:**

> Perform a static review of these DevTrack project-management sources. Inspect owner-scoped read/update/delete queries, immutable ownership, input allowlists, ObjectId validation, query injection, escaped search, enum/date validation, bounded pagination, indexes and generic errors. Report file-specific evidence, severity, fixes and manual tests. Use only supplied source; do not modify files, access secrets, launch a remote build or claim runtime verification.

**Implementation context (ChatGPT-provided code, not a Code0 finding):** Auth middleware attaches a current user. Creation assigns owner from that user. Project lookups/updates/deletes require both ID and owner. Unknown fields are rejected; only allowlisted updates are applied.

### Complete after genuine review

- Actual prompt used and date: Pending.
- Files actually provided: Pending.
- Actual findings and evidence: Pending — do not infer a clean result.
- Recommendations accepted/rejected and reasons: Pending.
- Files changed and diff: Pending.
- Independent tests: valid/invalid CRUD, ownership and cross-account denial, search, pagination, invalid date/ID and owner assignment — pending.

**Learning to demonstrate:** Object-level authorization prevents users from reading or modifying another user's records, even when they possess a resource ID.

## Activity 4 — Task, bug and data integrity

**Status:** Review prompt prepared. No actual Code0 findings supplied.

**Files to provide:** Task.js, Bug.js, Project.js, taskController.js, bugController.js, projectController.js, dashboardController.js, itemController.js, validation.js, projectProgress.js, relevant routes, authMiddleware.js and server.js.

**Suggested Code0 prompt:**

> Review the Phase 4 source for project/task/bug ownership, mass assignment, query injection, immutable references, statuses/deadlines, progress calculations, grouped dashboard counts and transaction correctness. Review the parent write in child creation and project cascade deletion for concurrent orphan risks. Report findings with code evidence, severity, suggestions and manual verification tests. Do not access a remote build or secrets; do not modify files or claim runtime verification.

**Implementation context (ChatGPT-provided code):** Task and Bug share a reusable controller; creation checks parent ownership in a transaction and writes its internal childRevision. Project deletion deletes the owned parent and related owned children within one transaction. Progress is computed from tasks, not a client-submitted percentage.

**Independent evidence from generation environment:** 22/22 backend validation tests passed and supplied JavaScript syntax checks passed. These are not Code0 execution results and do not verify MongoDB transactions or authenticated API calls. The 48-request Postman collection was prepared, not executed.

### Complete after genuine review

- Actual prompt/date and files provided: Pending.
- Actual Code0 findings, suggestions and developer response: Pending.
- Actual changes and diff: Pending.
- Local validation tests, cross-account resource denial, progress/dashboard counts, cascade deletion and concurrent child-create/delete tests: Pending.

**Learning to demonstrate:** Referential consistency and concurrency require database-level coordination, not just a sequential series of deletes.

## Activity 5 — React frontend and integration

**Status:** Review prompt prepared. No actual Code0 findings supplied.

**Files to provide:** frontend/src/services/api.js, context/AuthContext.jsx, App.jsx, pages/AuthPage.jsx, ResourcePage.jsx, Kanban.jsx, components/ResourceForm.jsx and relevant backend API contract.

**Suggested Code0 prompt:**

> Review the supplied frontend statically. Check Axios base URL and Bearer token handling, protected routes and session restoration, expired-token behavior, validation, immutable project references, exact backend endpoints and request fields, pagination, stale/loading/error states, Kanban status updates, mobile/keyboard controls and delete confirmations. Provide file-specific findings, fixes and tests. Use only pasted source, do not read secrets or modify files, and do not claim runtime verification.

**Implementation context (ChatGPT-provided code):** React routes, authentication/theme contexts, Axios interceptors, forms, dashboard, responsive pages and mock-browser test were generated. The application retrieves server-calculated statistics and uses PATCH for edits and Kanban transitions.

**Independent evidence from generation environment:** 11/11 frontend unit tests and Vite production build passed. Chromium smoke test passed against a mocked API: registration, protected routes, login/logout, project/task creation, status-selector movement, bug creation/edit, dashboard, mobile navigation, theme persistence and delete API invocation. No live database or Code0 execution involved.

### Complete after genuine review

- Actual prompt/date and files provided: Pending.
- Actual Code0 findings/recommendations: Pending.
- Developer changes and diff: Pending.
- Developer reports application working locally; record individual live registration/login, CRUD, persistence, cross-user data isolation, responsive and error-state results. Hosted integration is pending.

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
