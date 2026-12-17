Hardening the DevTrack backend server
Context
Keep the public health endpoint useful without revealing MongoDB state, and make API errors predictable. Validate the frontend origin without breaking local development, while preserving the existing MongoDB connection and startup flow.

Approach
Update backend/server.js only. Return a minimal health result with HTTP 200 or 503, validate CLIENT_URL as an HTTP(S) origin (using http://localhost:5173 outside production when unset), and reject missing production configuration. Add an API-only 404 middleware and a centralized JSON error handler that uses suitable HTTP status codes without returning internal server details. Leave backend/config/db.js, dependencies, .env, node_modules, and commit history unchanged.

Risks
Production startup will now fail clearly if CLIENT_URL is missing or invalid; this is intentional to prevent accidental CORS misconfiguration. Starting the server for manual testing would load .env through dotenv.config(), so validation will not launch the server.

Verification
Run node --check backend/server.js. Then manually verify: development with no CLIENT_URL allows http://localhost:5173; a valid configured HTTP(S) origin is accepted; malformed or missing production configuration stops startup; /api/health returns only a health result with 200 when connected and 503 when disconnected; an unknown /api/... route returns a JSON 404; malformed JSON returns a JSON client error without a stack trace; MongoDB connection failure still prevents the server from listening.

Undo
Restore the previous backend/server.js; no other repository files or dependencies are changed.