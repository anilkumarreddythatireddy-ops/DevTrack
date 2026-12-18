# DevTrack — Testing and verification

## 1. Test policy

Only mark a test **PASS** when its actual result agrees with the expected result. Use **FAIL** for an observed mismatch and **PENDING** for a test not executed or whose result is unavailable. Static review, unit tests, simulated APIs and live integration tests are different types of evidence.

Historical results below apply to the supplied source or the reported earlier local run, not necessarily the current files on the developer's laptop.

## 2. Recorded results

| ID | Test and environment | Actual result | Status |
|---|---|---|---|
| H01 | Prior standalone Mongoose connectivity test, developer's Windows PC | Console printed "MongoDB Connected Successfully" and disconnected. | PASS (historical) |
| H02 | More recent complete backend startup, Windows PC | Nodemon reported failure to connect to Atlas. Later startup passed (H11). | FAIL (historical; superseded by successful retest) |
| H03 | Earlier taskController module import, Windows PC | Missing ../utils/itemController error. Later server startup succeeded without the missing-module error (H11). | FAIL (historical; startup subsequently passed) |
| H04 | Syntax checks of supplied Phase 4 JavaScript, generation environment | Passed. | PASS |
| H05 | Phase 4 validation tests, generation environment | 22 passed, 0 failed. | PASS |
| H06 | Phase 5 frontend unit tests, generation environment | 11 passed, 0 failed. | PASS |
| H07 | Phase 5 Vite production build, generation environment | Build passed. | PASS |
| H08 | Phase 5 Chromium smoke test, simulated API | Registration, protected-route redirect, login/logout, create project/task, move task by selector, create/edit bug, dashboard, mobile navigation, theme persistence and project delete API invocation; no page errors observed. | PASS (mock only) |
| H09 | 48-request Phase 4 Postman collection | Collection prepared; no runner result supplied. | PENDING |
| H10 | Current real backend + frontend + Atlas integration | Developer stated “all the working properly” after startup and the application walkthrough. No individual test traces supplied. | REPORTED WORKING (developer confirmation) |
| H11 | Full backend startup on Windows, 18 Dec 2026 | MongoDB connected successfully. Server running on port 5000; allowed frontend http://localhost:5173; auth, project, task, bug and dashboard APIs ready. | PASS (user-supplied terminal output) |
| H12 | Hosted production deployment | No deployment URL or hosted test results supplied. | PENDING |

Code0 activities 1 and 2 have actual static review responses; activities 3–5 still require genuine review evidence. See [AI_USAGE.md](AI_USAGE.md). Do not count static reviews as passing runtime tests.

On 18 December 2026, the Phase 7 preparation reran the available generated-source backend validation suite (22/22), frontend unit suite (11/11), JavaScript syntax checks and frontend build successfully. These are generation-environment results, not tests on the current Windows checkout.

## 3. Reproduce the automated checks locally

Open two Windows CMD terminals in VS Code. Use the supplied Phase 4 and Phase 5 source files and current project dependencies.

Backend:

```cmd
cd /d C:\Users\navee\Desktop\DevTrack\backend
node --check server.js
node --check utils\itemController.js
node --check controllers\projectController.js
node --check controllers\taskController.js
node --check controllers\bugController.js
node --test tests\phase4-validation.test.js
```

Expected: zero syntax errors and 22 passing tests for the unchanged supplied validation suite. These tests exercise input allowlists, IDs, filtering, pagination, date validation, enums and request data handling; they do not use Atlas.

Frontend:

```cmd
cd /d C:\Users\navee\Desktop\DevTrack\frontend
npm ci
npm test
npm run build
```

Expected: 11 passing unit tests for the unchanged supplied suite and a successful build to dist/. The optional browser smoke script in tests/browser-smoke.cjs uses Playwright with mocked API responses, not the real database. See the script for setup and browser prerequisites before running it.

Record your own results in the local result log at the end of this document. Do not copy historical results into the current-local-test column.

## 4. Live backend test plan

Use a dedicated development database and disposable accounts A and B. Set the frontend origin correctly and start the server as described in [docs/INSTALLATION.md](docs/INSTALLATION.md). Confirm it listens before running tests.

For authenticated Postman calls, use Bearer Token authorization with a freshly issued disposable-account token. Send JSON bodies with Content-Type: application/json. Keep tokens and credentials out of screenshots, committed collections and logs.

The Phase 4 Postman collection is included as [DevTrack_Phase4.postman_collection.json](docs/postman/DevTrack_Phase4.postman_collection.json). Import into Postman and run the collection once, in order, against http://localhost:5000. It creates fresh test users and a project with related records, then deletes that project and its children. Dispose of only the test accounts afterward if desired. Do not run against production or personal data. Clear any tokens stored by the collection after testing. Respect the auth rate limiter; if it returns 429, wait before rerunning.

### Live API and validation matrix

The developer reported the app working. Detailed assertions in the following matrices are **PENDING** until measured and individually recorded on the current installation. Record observed status/body and evidence alongside them.

| ID | Test | Expected result | Current result |
|---|---|---|---|
| A01 | GET /api/health after startup | 200, minimal success/message JSON | PENDING |
| A02 | GET non-existent /api route | 404 JSON; no stack trace | PENDING |
| A03 | Send malformed JSON to registration | 400, generic JSON error | PENDING |
| A04 | Valid localhost origin; invalid origin | Browser access allowed for configured origin only; no matching CORS allowance for another origin | PENDING |
| A05 | Production absent/invalid CLIENT_URL; invalid JWT_SECRET (isolated configuration) | Startup fails clearly without listening | PENDING |
| A06 | Invalid database connection in isolated test config | Startup fails without listening; restore config | PENDING |
| A07 | Database becomes unavailable after successful start | Health eventually returns 503 once connection is detected as disconnected | PENDING |
| AUTH01 | Register account A with valid input | 201, user and JWT; no passwordHash | PENDING |
| AUTH02 | Register duplicate normalized email, including whitespace/case variants | 409 with documented duplicate response | PENDING |
| AUTH03 | Short password, more than 72 UTF-8 bytes, invalid email or fields | 400; no account created | PENDING |
| AUTH04 | Sign in correctly | 200, user and JWT; no hash | PENDING |
| AUTH05 | Wrong password vs nonexistent email | Same generic 401 response for both | PENDING |
| AUTH06 | GET profile with valid JWT | 200, current user only; no hash | PENDING |
| AUTH07 | Missing, malformed, expired or wrong-signature token | 401; no protected data | PENDING |
| AUTH08 | Wrong issuer/audience/algorithm, invalid subject or deleted test user | 401 | PENDING |
| AUTH09 | Simultaneous duplicate registration | One account created, duplicate request rejected | PENDING |
| AUTH10 | Exceed configured authentication rate limit (isolated test) | 429; wait for the window to reset | PENDING |
| P01 | Create, list, retrieve and edit owned project | 201/200; persisted values | PENDING |
| P02 | Invalid project ID, enum, date, owner or progress field | 400; no unintended update | PENDING |
| P03 | Search, priority/status filter and pagination | Only owned matching results; bounded pagination | PENDING |
| P04 | Account B reads, edits or deletes account A's project ID | 404; A's record unchanged | PENDING |
| T01 | Create, list, retrieve and update tasks | 201/200; persisted project relationship | PENDING |
| T02 | Reject unknown statuses, invalid IDs, owner/project reassignment | 400; unchanged record | PENDING |
| T03 | Account B uses A's project to create a task | 404; no child created | PENDING |
| T04 | B reads/edits/deletes A's task ID | 404; A's task unchanged | PENDING |
| T05 | Filter tasks by another owner's project | 404; no unauthorized records | PENDING |
| T06 | Delete owned task | 200; GET of removed task returns 404 | PENDING |
| B01 | Create, list, retrieve and edit bug; change severity/status | 201/200; persisted values | PENDING |
| B02 | Reject invalid severity, status, dates and owner/project reassignment | 400; unchanged record | PENDING |
| B03 | B creates bug against A's project and reads/edits/deletes A's bug | 404; no foreign data changed | PENDING |
| B04 | Delete owned bug | 200; GET removed bug returns 404 | PENDING |
| D01 | Owner with no records requests dashboard | 200; zero counts and 0% progress | PENDING |
| D02 | Create two tasks, then complete one and both | Project progress 0%, 50%, 100% respectively | PENDING |
| D03 | Resolve an open bug; verify dashboard | Open count drops, resolved count increases | PENDING |
| D04 | Overdue pending item; due today; completed item | Only unfinished items with past UTC dates counted | PENDING |
| D05 | GET dashboard using account B's token | A's records excluded | PENDING |
| D06 | Delete project with tasks and bugs | Project and owned children removed atomically; subsequent GETs return 404 | PENDING |
| D07 | Child creation and parent deletion concurrently | If deletion succeeds, no orphan children remain | PENDING |
| D08 | MongoDB error response | Generic error; no URI, stack or credentials | PENDING |

Authorization tests must check persisted data as account A after the denied action; a status code alone is insufficient. For D07, use separate Postman tabs against disposable projects; repeat with task creation and bug creation. A create may succeed before deletion or be rejected after deletion. Inspect both child collections for the deleted project ID using authorized development access.

Optional supplementary AUTH05 timing check: after the dummy bcrypt comparison change, sample both login failure paths under similar conditions, respecting the limiter. Record the actual observations, sample size and tolerance; do not claim constant time.

## 5. Live browser integration test plan

The overall workflow was reported working by the developer, but specific assertions below have not yet been documented.

Start the real backend and React, then open http://localhost:5173/ in Chrome or Edge. Disable any mock interception. Use a disposable account.

| ID | Action | Expected user-visible behavior | Current result |
|---|---|---|---|
| UI01 | Visit /#/projects without session | Redirect to login | PENDING |
| UI02 | Register and sign in | User dashboard displays real API data | PENDING |
| UI03 | Invalid credentials or duplicate registration | Clear error; no invalid login | PENDING |
| UI04 | Create project and edit/filter/list | Persisted project shown and detail route works | PENDING |
| UI05 | Create two tasks and move one to Completed by drag-and-drop | Saved task shown in correct column; project has 50% progress | PENDING |
| UI06 | Move task by status selector; reload | Persisted status and correct progress | PENDING |
| UI07 | Create bug, edit severity and resolve | Dashboard reflects updated saved data | PENDING |
| UI08 | Filter tasks/bugs by parent project; paginate and clear deadline | Correct matching results; null deadline persists | PENDING |
| UI09 | Refresh authenticated page | Session restored after profile check | PENDING |
| UI10 | Sign out; view protected route; sign in as account B | Login required; A's records not exposed | PENDING |
| UI11 | Delete cancel, then confirm child/project | Cancel changes nothing; confirmed deletion persists and cascade works | PENDING |
| UI12 | Toggle dark mode, reload | Theme retained | PENDING |
| UI13 | DevTools 390px and 768px; keyboard/touch alternative | Accessible navigation, forms and selector; usable layout | PENDING |
| UI14 | Stop backend, trigger query, restart and retry | Error and retry; no fake statistics; recovery | PENDING |
| UI15 | Expired token followed by protected request | Session cleared, sign-in required | PENDING |

## 6. Local execution record

Fill this in after your own tests. Attach sanitized screenshots or console/runner logs to screenshots/ or docs/evidence/ (actual files only). Do not include tokens, credentials, full environment files or private user details.

| Date/time | Commit/version | Test ID | Expected | Actual | PASS / FAIL / PENDING | Evidence path |
|---|---|---|---|---|---|---|
| To fill | To fill | H05 | 22 tests pass | Not recorded locally | PENDING | To fill |
| To fill | To fill | H06 | 11 tests pass | Not recorded locally | PENDING | To fill |
| To fill | To fill | H09 | Collection runs successfully | Not executed/recorded | PENDING | To fill |
| To fill | To fill | A01 | 200 health | Not recorded for current source | PENDING | To fill |
| To fill | To fill | UI05 | Task persisted and 50% progress | Not recorded | PENDING | To fill |

Add rows for every test performed. Preserve failures and retest outcomes rather than replacing or inventing evidence.

**Release gate:** Local startup failure has been resolved according to the later terminal log. Run the local suites and build; complete recorded Postman and browser flows; verify account isolation and cascade consistency; record genuine Code0 reviews; check the final repository for secrets; and verify hosted integration. See the [submission checklist](docs/SUBMISSION_CHECKLIST.md).

## 7. Actual local startup evidence (18 December 2026)

The user supplied this console output after running npm run dev in the backend folder:

```text
MongoDB connected successfully
Server running on port 5000
Allowed frontend: http://localhost:5173
Authentication API is ready
Project Management API is ready
Task Management API is ready
Bug Management API is ready
Dashboard API is ready
```

The developer then said all application features were working. Record this as the successful startup retest and reported functional operation, not as proof that every individual assertion or every Postman request passed.

## 8. Cloud deployment verification (Render + Atlas)

Deployment is planned. Run all checks against the actual hosted HTTPS URLs using disposable accounts and an isolated demo database. Fill in results only once performed.

| ID | Check | Expected outcome | Status |
|---|---|---|---|
| DEP01 | Backend Render build and deploy logs | Successful dependency installation and server startup on platform PORT | PENDING |
| DEP02 | Hosted GET /api/health | HTTP 200 and minimal health JSON | PENDING |
| DEP03 | Frontend static site deployment | Build succeeds; HTTPS site loads without console errors | PENDING |
| DEP04 | Hosted frontend API requests | Requests target hosted HTTPS backend /api, not localhost | PENDING |
| DEP05 | CORS | Expected frontend origin works; unrelated origin does not receive matching access allowance | PENDING |
| DEP06 | Register/login and protected dashboard | Valid credentials work; invalid/expired token is rejected | PENDING |
| DEP07 | Create fresh project, two tasks, complete one | Persisted task and project progress 50% | PENDING |
| DEP08 | Create/resolve bug and reload | Persisted status and dashboard counts | PENDING |
| DEP09 | Second account and foreign resource request | Foreign resource inaccessible; original remains unchanged | PENDING |
| DEP10 | Delete test project and children | Related records removed; no orphans | PENDING |
| DEP11 | Browser reload and responsive UI | Session restoration, responsive layout and dark mode work | PENDING |
| DEP12 | Cold start / service restart | After backend wakes, health returns 200; persisted Atlas records remain | PENDING |
| DEP13 | Repository and environment review | No actual .env, secrets, tokens or dependency/build directories tracked | PENDING |
| DEP14 | Postman collection against hosted demo API | Actual results recorded; token values cleared afterward | PENDING |

Hosted frontend URL: Pending  
Hosted API base URL: Pending  
Deployed Git commit: Pending  
Verification date and evidence: Pending

If the hosted backend runs a free instance, a cold start may exceed the frontend timeout. Open the hosted health URL first, wait for a successful response, then retry the frontend.
