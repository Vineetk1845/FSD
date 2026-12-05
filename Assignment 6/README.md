# TaskFlow

TaskFlow is a browser based todo list backed by an Express REST API and MongoDB. This repository upgrades the existing app for Assignment 6 while retaining its frontend, styling, filters, sorting, statistics and bulk clear-completed action.

## Assignment 6 objectives

The project demonstrates REST CRUD, MongoDB persistence with Mongoose, server-side validation, Express routers and middleware, Postman checks, automated endpoint tests, and deployment preparation. See [ASSIGNMENT_6_CHECKLIST.md](ASSIGNMENT_6_CHECKLIST.md) for verification state; untested external behavior is marked pending.

## Technologies and features

- Node.js, Express 5, Mongoose 9, MongoDB Atlas and dotenv
- HTML, CSS and browser JavaScript (existing UI preserved)
- Jest and Supertest for isolated API tests
- `npm run verify:atlas` for a separate database connection and write/read/delete check
- Postman v2.1 collection and local environment
- CRUD endpoints, task filters/sorts, completion toggle, statistics and bulk deletion
- Server validation, centralized JSON errors, request logging, production-safe error messages

## Project structure

```text
server.js                              dotenv, middleware, database startup
models/Todo.js                         Mongoose Todo schema (todos collection)
routes/tasks.js                        Task CRUD and preserved bulk-delete route
routes/stats.js                        Dashboard statistics
middleware.js                          Request logging, 404 and error handling
tests/tasks.test.js                    Jest + Supertest API tests with mocked model
postman/TaskFlow.postman_collection.json
postman/TaskFlow.postman_environment.json
public/index.html, style.css, app.js   Existing TaskFlow frontend
.env.example                           Safe environment template
ASSIGNMENT_6_CHECKLIST.md               Requirement status and evidence
```

## MongoDB Atlas setup

1. Create an Atlas cluster, database user and network access rule for your development machine/deployment host.
2. Copy `.env.example` to `.env` and set `MONGO_URI` to the cluster connection string. Use the cluster host and credentials from Atlas; do not include a database name in the URI because `MONGO_DB_NAME` selects the database.
3. Set `MONGO_DB_NAME=taskflow_db` for the database configured for this copy of TaskFlow. The model explicitly uses the `todos` collection.
4. `.env` is ignored by Git. Never commit it or paste its credentials into source, README, Postman exports or logs.

`server.js` awaits `mongoose.connect()` before listening. Connection failures stop startup with a generic message; secrets and driver details are not logged. The actual Atlas connection and persistence status are recorded separately in the checklist.

## Installation and local execution

Requires Node.js 18+ and npm.

```powershell
npm install
Copy-Item .env.example .env
# Edit .env and supply your Atlas settings
npm start
```

Open <http://localhost:5000>. For development, `npm run dev` starts the same server. The default port is 5000; `PORT` overrides it. The API is also available at `/api`.

## REST API

All responses are JSON. Successful task responses retain `{ "success": true, "task": ... }` and collection responses retain `{ "success": true, "tasks": [...] }` for compatibility with the current frontend.

| Method | Endpoint | Result |
|---|---|---|
| POST | `/api/tasks` | Create task (201) |
| GET | `/api/tasks` | List tasks (200); supports `filter=active\|completed`, `priority`, `category`, `sort=priority\|dueDate\|name` |
| GET | `/api/tasks/:id` | Get one task (200) |
| PUT | `/api/tasks/:id` | Replace task fields; title is required (200) |
| PATCH | `/api/tasks/:id` | Update supplied fields only (200) |
| DELETE | `/api/tasks/:id` | Delete one task (200) |
| GET | `/api/stats` | Counts: `total`, `completed`, `active`, `highPriority` (200) |
| DELETE | `/api/tasks/completed/all` | Existing UI action to delete completed tasks (200) |

Example create body:

```json
{
  "task": "Submit Assignment 6",
  "description": "Verify the API and Postman collection",
  "priority": "high",
  "category": "Study",
  "isCompleted": false,
  "dueDate": "2026-12-12"
}
```

Example response:

```json
{
  "success": true,
  "task": {
    "_id": "64b000000000000000000001",
    "task": "Submit Assignment 6",
    "description": "Verify the API and Postman collection",
    "priority": "high",
    "category": "Study",
    "isCompleted": false,
    "dueDate": "2026-12-12T00:00:00.000Z",
    "createdAt": "2026-12-05T00:00:00.000Z",
    "updatedAt": "2026-12-05T00:00:00.000Z"
  }
}
```

The dates and ID above are illustrative. Error responses use `{ "success": false, "message": "..." }`. Invalid input/IDs return 400, missing resources return 404, and unexpected failures return 500.

## Data model and validation

`models/Todo.js` defines `task` (required, trimmed, 1–120 chars), `description` (up to 500 chars), `priority` (`low`, `medium`, `high`), `category` (up to 80 chars), `isCompleted` (Boolean), `dueDate` (Date), and timestamps (`createdAt`, `updatedAt`). Defaults preserve existing TaskFlow behavior: medium priority, General category, incomplete, and no due date. The model targets the existing `todos` collection.

`routes/tasks.js` rejects empty titles, unknown fields, invalid types, priorities, dates, and oversized text before writes. Mongoose validators also run on updates. ObjectIds are checked before lookups; missing records return 404. CRUD operations use Mongoose model methods.

## Middleware and errors

`server.js` configures `express.json()`, `express.urlencoded()` and `express.static()`, then mounts Express routers. `middleware.js` logs method/path/status/duration, handles unmatched routes, and returns a consistent JSON error shape. In production, unexpected errors return a generic message without stack traces or database details. Mongo connection failures are handled before the server begins accepting requests.

## Postman collection

1. In Postman, import `postman/TaskFlow.postman_collection.json` and optionally `postman/TaskFlow.postman_environment.json`.
2. Select **TaskFlow Local** or set the collection `baseUrl` to `http://localhost:5000` (or your deployed URL).
3. Start the server, then run the collection in order. **Create Task** saves `taskId`; the read/update/delete requests reuse it.
4. The collection includes all seven required API operations and four invalid/missing-resource cases, with status and response assertions.

Postman collection assertions are supplied but must be executed in Postman/Newman to claim Postman test execution; consult the checklist.

## Automated tests

```powershell
npm test
```

`tests/tasks.test.js` uses Jest and Supertest. It mocks the Mongoose model, so API behavior tests are isolated and cannot write to the configured Atlas database. They cover POST, GET collection/item, PUT, PATCH, DELETE, validation, malformed IDs, missing records and statistics. This mock suite verifies route behavior; it does not prove Atlas connectivity or database persistence. To check Atlas without changing the configured application database, run `npm run verify:atlas`. It connects to a separate database named `<MONGO_DB_NAME>_assignment6_test`, creates and reads back one generated record, then removes only that record. Do not use the checker if the Atlas account lacks permission to create a separate test database.

## GitHub

```powershell
git status
git add .
git commit -m "Complete Assignment 6 REST API upgrade"
git push
```

Confirm `.env` is absent from the staged files before pushing. `.gitignore` excludes it.

## Render deployment

1. Push the project to GitHub and create a Render **Web Service** for the repository.
2. Use build command `npm install` and start command `npm start`.
3. In Render **Environment**, set `MONGO_URI` to the Atlas connection URI, `MONGO_DB_NAME` to `taskflow_db`, and `NODE_ENV` to `production`. Render supplies `PORT`.
4. Allow the Render service to reach Atlas using an appropriate Atlas network access policy, then deploy.
5. Verify the deployed root page, `/api/tasks`, and `/api/stats`; run the Postman collection against the Render base URL.

Deployment is prepared in code and documented; no live deployment is claimed. Use a restricted Atlas network rule where possible and keep credentials only in Render's environment settings.
