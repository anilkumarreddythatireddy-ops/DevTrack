# DevTrack — Developer Project, Task and Bug Management Platform

**Developer:** Thatireddy Anil Kumar Reddy  
**Assessment:** Frigga Cloud — Software Developer Intern  
**Repository:** https://github.com/anilkumarreddythatireddy-ops/DevTrack

## 1. Project name and description

DevTrack is a full-stack MERN application that helps developers organize projects, manage tasks, track software defects and monitor development progress from a unified dashboard. It provides a personal, authenticated workspace with owner-scoped resources and an interactive Kanban board.

## 2. Features and functionality

- **Authentication:** registration, login, logout, bcrypt password hashing, JWT authentication and protected routes.
- **Project management:** create, view, edit, delete, search, filter and paginate projects.
- **Task management:** organize tasks by project, status, priority and deadline.
- **Kanban board:** visualize task status and move tasks through the workflow using drag-and-drop or status controls.
- **Bug tracking:** report, edit, filter and resolve bugs by project and severity.
- **Dashboard:** view owner-specific project, task and bug statistics and automatically calculated project progress.
- **Data integrity:** owner-scoped queries, input allowlists and transaction-based child creation and cascade deletion in the supplied backend design.
- **User experience:** responsive layout, light/dark themes, loading and error states.

## 3. Technologies used

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React, Vite, CSS | Responsive interface and build tooling |
| Routing | React Router (HashRouter) | Client-side navigation |
| HTTP client | Axios | REST API requests |
| Backend | Node.js, Express.js | REST API and business logic |
| Database | MongoDB Atlas, Mongoose | Persistent data and schema validation |
| Security | JWT, bcrypt, CORS | Authentication, password hashing and origin configuration |
| Development | VS Code, Git, GitHub | Development and version control |
| AI assistance | Code0, ChatGPT | Static reviews, implementation assistance and documentation |
| Testing | Node test runner, Postman, browser smoke tests | Validation and integration checks |

## 4. Application architecture

```mermaid
flowchart TD
    U[User] --> F[React UI and HashRouter]
    F -->|Axios / JSON / Bearer JWT| API[Express REST API]
    API --> MW[Authentication and validation middleware]
    MW --> C[Auth / Project / Task / Bug / Dashboard controllers]
    C --> M[Mongoose models]
    M --> DB[(MongoDB Atlas)]
    DB --> M
    M --> C
    C -->|JSON response| F
```

The frontend sends requests to the backend API. Protected endpoints verify the JWT and enforce ownership independently of the frontend. Controllers validate input and use Mongoose to access MongoDB. Tasks and bugs belong to projects; progress is derived from task completion.

### Repository structure

```text
DevTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── tests/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── README.md
├── AI_USAGE.md
└── TESTING.md
```

### Main API endpoints

| Endpoint | Purpose |
|---|---|
| GET /api/health | Service health |
| POST /api/auth/register | Register |
| POST /api/auth/login | Login |
| GET /api/auth/profile | Authenticated profile |
| /api/projects | Project CRUD |
| /api/tasks | Task CRUD and status updates |
| /api/bugs | Bug CRUD |
| GET /api/dashboard | Dashboard statistics |

Resource updates and deletions use the corresponding resource ID. Protected requests require `Authorization: Bearer <JWT>`.

## 5. Setup and installation instructions

### Prerequisites

- Node.js 22.12+ (or a compatible supported newer release), npm and Git.
- MongoDB Atlas cluster supporting transactions, database user and network access for the development machine.
- VS Code or another editor.

Clone the repository:

```bash
git clone https://github.com/anilkumarreddythatireddy-ops/DevTrack.git
cd DevTrack
```

Install backend dependencies:

```bash
cd backend
npm ci
```

Create `backend/.env` with your own private configuration:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER_HOST/devtrack?retryWrites=true&w=majority
JWT_SECRET=REPLACE_WITH_YOUR_RANDOM_SECRET
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Generate a JWT secret locally if needed:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

In Atlas, create a database user and allow your development machine's IP address in Network Access. Replace the connection-string placeholders with your own values, URL-encoding special characters in credentials where necessary.

Install frontend dependencies from the project root:

```bash
cd frontend
npm ci
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Never commit real `.env` files, database passwords, JWT secrets or tokens. Vite variables are public client configuration. If a package lockfile is absent, use `npm install` to generate it.

## 6. Instructions to run the application

Open two terminals from the project root.

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

| Service | Local URL |
|---|---|
| React frontend | http://localhost:5173 |
| Express API | http://localhost:5000/api |
| Health endpoint | http://localhost:5000/api/health |

For a production frontend build, run `npm run build` in `frontend`; configure `VITE_API_URL` with the actual HTTPS backend API URL before building. Configure the backend `CLIENT_URL` to match the hosted frontend origin. HashRouter supports static hosting. Hosted deployment has not been verified.

### Testing

The supplied-source validation suite previously passed 22 backend tests, and the frontend suite passed 11 tests and a production build in the generation environment. A mocked browser smoke test also passed. Local MongoDB connection and server startup were confirmed, and the developer reported the application working locally. These results do not establish that every current live API or security test passes. See [TESTING.md](TESTING.md) for the detailed record and pending checks.

## 7. Short demonstration

Use this walkthrough to demonstrate the running application:

1. Register a disposable account and log in.
2. Create a project named Demo Project.
3. Add two tasks and one bug to the project.
4. Open the Kanban board and move one task to Completed.
5. Open the dashboard and verify the project progress is 50%.
6. Update the bug status and check the dashboard again.
7. Demonstrate search, filters, dark mode and the mobile layout.
8. Log out and verify protected pages redirect to login.

This is a reproducible demonstration script, not a recording of completed individual tests. Actual screenshots or a video can be added to the repository after capturing the running application. Suggested screenshots: login, dashboard, projects, tasks, Kanban and bugs. No screenshot or hosted demonstration URL is claimed here because none was supplied for this README update.

## 8. AI development experience — Code0

I used the Code0 VS Code extension to perform static reviews of DevTrack source code, identify security and reliability concerns, examine existing safeguards and obtain recommendations for improvements. I used file-specific prompts and reviewed the findings rather than treating AI output as proof of runtime behavior.

The workflow was to supply relevant source files, request a focused review, examine severity and confidence, record recommendations and distinguish proposed changes from implemented and tested changes. ChatGPT separately assisted with implementation, test scaffolding and documentation. Code0 did not execute the frontend build or runtime tests in the supplied review evidence.

## 9. Specific Code0 development tasks

Four substantive Code0 reviews were completed; one additional review was attempted but blocked by unavailable source files.

| Task | Code0 review findings | Developer response / status |
|---|---|---|
| 1. Backend security and startup | Health endpoint disclosure, JSON error handling and CORS configuration | Hardening code was prepared with ChatGPT assistance; subsequent local startup succeeded. Detailed regression checks remain pending. |
| 2. Authentication security | Account enumeration and login timing differences; positive bcrypt and JWT controls | Dummy bcrypt comparison implementation was prepared with ChatGPT assistance; final source and timing tests are not independently confirmed. |
| 3. Project CRUD and ownership | Low-severity rate-limiting concern (7/10); owner-scoped queries, immutable ownership, allowlists, escaped search and bounded pagination observed | Rate limiting and indexed search recommended; implementation and independent ownership tests not confirmed. No critical or high-severity project API issue was verified by Code0. |
| 4. Frontend security and integration (Phase 5) | High: conditional JWT exposure through XSS/sessionStorage (9/10). Medium: production API fallback (10/10), validation limitations (8/10). Low: error-message type handling (7/10), Kanban synchronization (8/10). | Recommendations recorded; fixes and runtime verification not confirmed. The JWT finding is a conditional risk, not evidence of an exploitable XSS vulnerability. |

**Additional attempted activity — Phase 4:** Code0 requested Task/Bug models, controllers, routes and utilities because it could not access them. No verified task/bug review findings were produced, and this attempt is not counted as a completed review.

The frontend review also observed protected routes, profile-based session restoration, 401 logout handling, escaped JSX text, HashRouter and responsive styling. Server-side authorization and validation remain authoritative. Future improvements include stronger token-storage design, CSP, explicit production API configuration, robust error normalization and Kanban failure recovery.

See [AI_USAGE.md](AI_USAGE.md) for the complete review evidence, recommendations, implementation decisions and limitations.

---

**Submitted by:** Thatireddy Anil Kumar Reddy  
**Project:** DevTrack
