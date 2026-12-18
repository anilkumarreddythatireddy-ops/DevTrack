# DevTrack

**Developer project, task and bug management platform**

DevTrack is a MERN-stack application for individual developers who want to organize projects, manage tasks, track software defects and monitor completion from a single workspace. It combines authenticated REST APIs with a responsive React interface, a Kanban board and project-level analytics.

**Developer:** Thatireddy Anil Kumar Reddy  
**Assessment:** Frigga Cloud — Software Developer Intern

> **Development status (18 December 2026):** MongoDB Atlas connected and the Express server started on port 5000 on the developer’s Windows laptop. The developer reported that all application features work. The generated-source validation and frontend suites, production build and mocked browser workflow also passed. Formal live Postman results, individual negative/concurrency test evidence, Code0 activities 3–5, final GitHub upload and cloud deployment are pending confirmation. See [TESTING.md](TESTING.md).

## Features

- Register, sign in, view profile, sign out and access protected routes.
- Manage personal projects with statuses, priorities, deadlines, search, filtering and pagination.
- Create, edit and delete tasks associated with an owned project.
- Move tasks across To Do, In Progress and Completed Kanban columns using drag-and-drop or a status selector.
- Report bugs with severity, reproduction steps, deadlines and resolution status.
- Compute project progress from completed tasks and display aggregate dashboard statistics.
- Restrict data to the authenticated owner and use transaction-based project cascade deletion.
- Responsive navigation, light/dark themes, validation, loading states and error messages.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 7, React Router, Axios, Lucide React, custom CSS |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB Atlas |
| Authentication | bcryptjs, signed JWT (HS256), express-rate-limit |
| Testing | Node test runner, Postman, optional Playwright mock browser workflow |
| Development | VS Code, Git, GitHub, Code0 and ChatGPT assistance |

## Architecture

```mermaid
flowchart LR
  U[User] --> R[React application]
  R -->|Axios JSON + Bearer JWT| E[Express REST API]
  E --> A[JWT authentication and validation]
  A --> C[Resource controllers]
  C --> M[Mongoose models]
  M --> D[(MongoDB Atlas)]
  D --> M --> C --> E --> R
```

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the data model, request lifecycle, authorization design and business rules.

## Quick start

Requirements: a supported Node.js release compatible with the frontend (Node 22.12+), npm, Git, and a transaction-capable MongoDB Atlas deployment. Use the complete existing DevTrack backend and frontend. The final local installation was reported working; compare the actual checked-in source to this architecture and update any differences. These Markdown files are documentation, not replacement application source.

1. In the project root, ensure the real backend environment is configured privately using the placeholders shown below.
2. Install dependencies in both directories using their own package lockfiles.
3. Start the backend and check its health endpoint before starting React.

**Backend terminal (Windows CMD)**

```cmd
cd backend
npm ci
npm run dev
```

**Frontend terminal (from the project root)**

```cmd
cd frontend
npm ci
npm run dev
```

- Frontend: http://localhost:5173/
- API base: http://localhost:5000/api
- Health: http://localhost:5000/api/health

### Environment variables

Never commit real `.env` files. Preserve an existing working connection string and JWT secret.

```dotenv
# backend/.env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER_HOST/devtrack?retryWrites=true&w=majority
JWT_SECRET=REPLACE_WITH_GENERATED_64_CHARACTER_HEX_SECRET
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

```dotenv
# frontend/.env
VITE_API_URL=http://localhost:5000/api
```

The frontend variable is public configuration, not a place to store secrets. See the complete [installation guide](docs/INSTALLATION.md) for Windows steps, Atlas setup and troubleshooting.

## Repository structure

```text
DevTrack/
├── backend/
│   ├── config/db.js
│   ├── models/                  User, Project, Task, Bug
│   ├── controllers/             auth, project, task, bug, dashboard
│   ├── middleware/              JWT authentication
│   ├── routes/                  REST API routes
│   ├── utils/                   validation, itemController, projectProgress
│   ├── tests/                   phase4-validation.test.js
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── docs/
│   ├── ARCHITECTURE.md
│   ├── INSTALLATION.md
│   ├── SUBMISSION_CHECKLIST.md
│   └── postman/DevTrack_Phase4.postman_collection.json
├── screenshots/                 Add real, sanitized evidence after testing
├── README.md
├── AI_USAGE.md
├── TESTING.md
└── .gitignore
```

## API reference

The following paths are relative to http://localhost:5000.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/health | Public | Minimal service health |
| POST | /api/auth/register | Public | Create account and return JWT |
| POST | /api/auth/login | Public | Sign in and return JWT |
| GET | /api/auth/profile | JWT | Retrieve authenticated profile |
| POST | /api/projects | JWT | Create owned project |
| GET | /api/projects | JWT | List, search, filter and paginate owned projects |
| GET | /api/projects/:id | JWT | Retrieve owned project and computed progress |
| PATCH / PUT | /api/projects/:id | JWT | Update allowed project fields |
| DELETE | /api/projects/:id | JWT | Delete project and related tasks/bugs |
| POST | /api/tasks | JWT | Create task in owned project |
| GET | /api/tasks | JWT | List/filter owned tasks |
| GET | /api/tasks/:id | JWT | Retrieve owned task |
| PATCH / PUT | /api/tasks/:id | JWT | Update task or move Kanban status |
| DELETE | /api/tasks/:id | JWT | Delete owned task |
| POST | /api/bugs | JWT | Report bug in owned project |
| GET | /api/bugs | JWT | List/filter owned bugs |
| GET | /api/bugs/:id | JWT | Retrieve owned bug |
| PATCH / PUT | /api/bugs/:id | JWT | Update bug or resolution status |
| DELETE | /api/bugs/:id | JWT | Delete owned bug |
| GET | /api/dashboard | JWT | Retrieve owner-specific aggregate statistics |

All protected endpoints require `Authorization: Bearer <JWT>`. Both PATCH and PUT accept partial updates for compatibility; the React application uses PATCH.

List endpoints support `search`, `status`, `page` and `limit`; projects/tasks also accept `priority`, bugs accept `severity`, tasks/bugs accept `projectId`. The default page size is 10, maximum 100. Dates use YYYY-MM-DD or null.

### Demonstration workflow

1. Register a disposable account and create a project.
2. Add two tasks and one bug.
3. Move one task to Completed on the Kanban board; project progress should be 50%.
4. Resolve the bug and refresh dashboard counts.
5. Edit the project, test search/filters and verify persistence after reload.
6. Use a second account to check data isolation; run the Phase 4 Postman authorization tests.
7. Delete a disposable project and verify its tasks and bugs are removed.

## Verification

```cmd
cd backend
node --test tests\phase4-validation.test.js
```

From the project root in another terminal:

```cmd
cd frontend
npm test
npm run build
```

Historical generation-environment results: **22/22 backend validation unit tests, 11/11 frontend unit tests and production build passed**. Mocked browser smoke testing also passed. Local Atlas connectivity and backend startup were confirmed by terminal output, and the developer reported that the application works. Formal individual live API checks and the [48-request Postman collection](docs/postman/DevTrack_Phase4.postman_collection.json) still require recorded execution results. The collection is in the Phase 7 documentation package. See [TESTING.md](TESTING.md).

## Screenshots

Capture the actual running login, dashboard, projects, tasks, Kanban, bugs and dark-mode screens after live verification. Add sanitized screenshots to the repository's screenshots directory and link them here only when the files exist. No mock screenshot is presented as live evidence.

## Security and current limitations

Passwords are hashed using bcrypt and omitted from public responses. The API validates and verifies JWTs, checks owner IDs on resource queries, allowlists inputs and rejects owner/project reassignment. Transactions coordinate child creation with cascade deletion. These properties are implemented in supplied source; end-to-end security and concurrency tests must still be run. Registration duplicates are intentionally disclosed for usability; account enumeration is a known limitation.

The assessment version is a single-user-per-workspace application: no shared team roles, email verification, password reset, JWT revocation or WebSocket updates. Cloud deployment has not yet been verified. SessionStorage tokens are accessible to JavaScript; a production redesign could use secure HttpOnly cookies with suitable CSRF controls. Single-instance rate limiting, separate dashboard reads, and substring search are appropriate for a small assessment, not a production scale guarantee.

## Documentation

The additional files under docs/ were supplied in the Phase 7 package. Retain that directory when copying these three updated Markdown files.


- [System architecture and data model](docs/ARCHITECTURE.md)
- [Windows installation and troubleshooting](docs/INSTALLATION.md)
- [AI-assisted development record](AI_USAGE.md)
- [Test results and pending verification](TESTING.md)
- [GitHub submission checklist](docs/SUBMISSION_CHECKLIST.md)

## AI assistance

Code0 produced two meaningful static reviews in the recorded conversation. Further Code0 activities are planned or awaiting evidence. ChatGPT helped generate the implementation, test scaffolding and documentation. See [AI_USAGE.md](AI_USAGE.md) for the actual findings, implementation decisions and remaining verification steps.

## Cloud deployment — Render and MongoDB Atlas

**Status:** Planned. The local application was reported working; no hosted deployment has been completed or verified in this conversation.

Recommended architecture: a Render web service for Express, a Render static site for React, and MongoDB Atlas for persistent data. This uses the existing backend/ and frontend/ directories; no new hosting-specific application source is required if the supplied server and build settings are present. You will need your GitHub account, Render account and Atlas project access.

### 1. Prepare and push the final project

Copy this README, AI usage record and testing record to the DevTrack root. Retain the Phase 7 docs/ directory. Review the latest source and tests.

Windows CMD:

```cmd
cd /d C:\Users\navee\Desktop\DevTrack
git status
git branch --show-current
git remote -v
type .gitignore
git check-ignore -v backend/.env frontend/.env
git ls-files backend/.env frontend/.env
```

Keep node_modules/, .env, .env.*, dist/, coverage/ and logs ignored; allow only a placeholder .env.example. The git ls-files command must return no real environment files. Review all tracked/staged files for secrets (including connection strings, JWT secrets, actual Postman tokens). If a secret was committed, rotate it and address old history before publishing. Do not expose credentials in screenshots.

```cmd
git add .gitignore README.md AI_USAGE.md TESTING.md docs
git add backend frontend
git diff --cached --stat
git diff --cached --name-only
git diff --cached
```

Review the staged diff carefully. Add sanitized screenshots separately only if present. If main and the origin URL are correct:

```cmd
git commit -m "Finalize DevTrack MERN application and deployment documentation"
git push -u origin main
```

If nothing changed, check status. If the push is rejected, inspect remote changes and reconcile them; do not force push. The previously reported repository was https://github.com/anilkumarreddythatireddy-ops/DevTrack . Verify the latest branch actually contains all source, lockfiles, tests and documentation.

### 2. Create a Render backend web service

Go to https://dashboard.render.com/ and sign in. Choose New > Web Service, authorize the intended GitHub repository if prompted, and select the main branch.

| Setting | Value |
|---|---|
| Name | devtrack-api (or another available name) |
| Runtime | Node |
| Branch | main |
| Root Directory | backend |
| Build Command | npm ci |
| Start Command | node server.js |
| Health Check Path | /api/health |
| Instance | Free if available for assessment; review usage limits and any charges before selecting a plan |

If the current source lacks a matching package-lock.json, fix the lockfile locally with npm install, test and commit it first. The supplied server reads PORT from the environment; allow Render to set its platform port. If your final server explicitly binds to localhost, change it to bind to 0.0.0.0 while retaining the platform port. Do not run Nodemon in hosting.

In Render's environment configuration, add:

| Variable | Value |
|---|---|
| NODE_VERSION | 24.19.0 (matches the developer's previously reported Node version; choose a supported matching version if updated) |
| NODE_ENV | production |
| MONGO_URI | Private Atlas connection URI for the hosted demo database |
| JWT_SECRET | Privately generated 64-character hexadecimal value |
| CLIENT_URL | https://example.invalid temporarily (replace with actual frontend origin below) |

The supplied server rejects missing production CLIENT_URL and requires a 64-character hex JWT secret. Generate a fresh deployment-only secret on your local CMD, then paste it privately into Render:

```cmd
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Do not copy this output into the README, chat, screenshots or Git.

### 3. Configure Atlas for hosted connectivity

Use a dedicated assessment/demo database and a dedicated database user with least-privilege read/write access to that database. Use a transaction-capable Atlas deployment. Keep the production/demo URI and user password private. URL-encode password special characters if needed.

Once the backend service exists, open its Render details page, select Connect > Outbound and copy **all** listed outbound CIDR ranges. In the Atlas project, open Security > Database & Network Access > IP Access List; add those ranges. Retain the local trusted IP entry if you still need local development. Render region ranges are shared, so strong credentials and scoped database permissions remain essential. Do not use the all-internet 0.0.0.0/0 shortcut. If the backend first deploy fails before Atlas access is configured, update the list and redeploy.

In Render logs, check the database connection and listening status. Open the actual generated service URL followed by /api/health. Expect HTTP 200 and minimal health JSON. An example name-based URL would be https://devtrack-api.onrender.com/api/health, but use the URL actually assigned by Render; this example is not a live verified service.

### 4. Create a Render frontend static site

In the Render dashboard, choose New > Static Site. Select the same repository.

| Setting | Value |
|---|---|
| Name | devtrack-web (or another available name) |
| Branch | main |
| Root Directory | frontend |
| Build Command | npm ci --include=dev && npm run build |
| Publish Directory | dist |

Set the build environment variables:

```dotenv
NODE_VERSION=24.19.0
VITE_API_URL=https://ACTUAL-BACKEND-HOST.onrender.com/api
```

Replace the example host with the actual backend URL. Vite reads VITE_API_URL during its build, so changing it requires a fresh build/deploy. VITE_ variables are browser-visible and must never hold database credentials, JWT signing keys or other secrets. The supplied frontend uses hash routes, so static hosting does not require SPA rewrite routing for those hash paths.

Deploy and wait for Render to provide the actual HTTPS static site URL.

### 5. Finish the backend CORS configuration

In the backend web service's Environment settings, replace temporary CLIENT_URL with the actual frontend origin, for example:

```dotenv
CLIENT_URL=https://devtrack-web.onrender.com
```

Use the true assigned frontend origin, with no /api, path, query string or fragment. Save and redeploy the backend. If the frontend build accidentally used localhost, correct VITE_API_URL and rebuild it too.

### 6. Verify before submission

- Open the hosted backend /api/health, expect 200.
- Open the actual frontend URL. Confirm its network requests go to the hosted HTTPS API, not localhost.
- Register/login with a disposable account, create a project, two tasks and a bug.
- Move one task to Completed; verify project progress 50%, resolve the bug and reload.
- Test data isolation from a second account and verify project cascade on disposable data.
- Run the Postman collection against the hosted development/demo backend. Never commit populated token variables.
- Record actual status, deployed commit, URLs and screenshots in TESTING.md, then update the status above.

Frontend live URL: **Pending deployment**  
Backend API URL: **Pending deployment**  
Git commit deployed: **Pending verification**

### Troubleshooting

| Symptom | Check |
|---|---|
| Atlas connection or server selection error | Backend outbound CIDRs in Atlas, cluster active, actual URI and database-user grants |
| No open port detected | Server uses process.env.PORT and binds to 0.0.0.0 rather than loopback |
| Invalid CLIENT_URL or JWT_SECRET | Correct production origin and 64 hexadecimal characters; restart/redeploy |
| Frontend API still uses localhost | Correct VITE_API_URL and rebuild the static site |
| CORS browser error | Actual frontend HTTPS origin exactly matches backend CLIENT_URL; backend health is reachable |
| Vite command missing | Install development dependencies during the build, verify Node version and lockfile |
| Module not found only on Render | Verify exact case of file imports and missing tracked files (Linux is case-sensitive) |
| 401 or 429 | Check session expiry, credentials and rate limit; do not disable auth protection |
| Rate limiter warns about proxies | Review the platform's trusted-proxy configuration and actual middleware; do not blindly trust all forwarded headers |
| Free backend slow after idle | Free Render web services can sleep after 15 minutes idle; allow about one minute for startup, open health first and retry (frontend times out after 20 seconds) |

Choose the instance type knowingly. Render's free web service has usage limits and cold starts; paid services may incur charges. Free static sites also count towards workspace usage limits. Set realistic expectations for an assessment demo. Do not treat this demo deployment as a production security certification.

### Official hosting references

- Render web service: https://render.com/docs/web-services
- Initial deployment: https://render.com/docs/your-first-deploy
- Static site: https://render.com/docs/static-sites
- Node runtime: https://render.com/docs/node-version
- Outbound IPs: https://render.com/docs/outbound-ip-addresses
- Health checks: https://render.com/docs/health-checks
- Free plan limitations: https://render.com/docs/free
- Atlas IP access: https://www.mongodb.com/docs/atlas/security/ip-access-list/
- Vite build environment: https://vite.dev/guide/env-and-mode.html
