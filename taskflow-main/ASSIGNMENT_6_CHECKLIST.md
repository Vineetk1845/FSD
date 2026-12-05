# Assignment 6 – Completion Checklist

### A. REST API Development
- [x] POST – Create task — PASS: Jest/Supertest endpoint test returned 201.
- [x] GET – Retrieve all tasks — PASS: endpoint test returned the task array with 200.
- [x] GET – Retrieve task by ID — PASS: endpoint test returned the requested task with 200.
- [x] PUT – Update task — PASS: endpoint test verified replacement request and 200 response.
- [x] PATCH – Partially update task — PASS: endpoint test verified only supplied fields are updated.
- [x] DELETE – Delete task — PASS: endpoint test verified success response.
- [x] JSON responses — PASS: success and error endpoint responses were asserted as JSON.
- [x] Correct HTTP status codes — PASS: create, validation, missing-resource and normal success statuses were tested.

### B. MongoDB Integration
- [x] MongoDB Atlas connection — PASS: connected using the configured Atlas URI.
- [x] Mongoose schema — PASS: fields, validation constraints and timestamps are defined in `models/Todo.js`.
- [x] Mongoose model — PASS: model uses the `todos` collection.
- [x] Data persistence verified — PASS: created, read back and removed one test record in separate `taskflow_db_assignment6_test`; application database was untouched.
- [x] Environment variables configured — PASS: dotenv config loads ignored `.env` with `MONGO_DB_NAME=taskflow_db`; `.env.example` documents placeholders.

### C. Validation and Error Handling
- [x] Required field validation — PASS: missing title returns 400 in Jest/Supertest.
- [x] Invalid input handling — PASS: invalid priority returns 400 in Jest/Supertest.
- [x] Invalid ObjectId handling — PASS: malformed ID returns 400 in Jest/Supertest.
- [x] Task not found handling — PASS: well-formed missing ID returns 404 in Jest/Supertest.
- [x] Centralized error middleware — PASS: shared JSON error handler is mounted after routers.

### D. Postman Testing
- [x] Postman collection created — PASS: required 11 requests and response scripts are in the v2.1 collection.
- [ ] Collection imports successfully — PENDING: JSON parses successfully; import in Postman itself has not been run.
- [ ] Create request tested — PENDING: Postman/Newman execution not available in this verification run.
- [ ] Read requests tested — PENDING: Postman/Newman execution not available in this verification run.
- [ ] Update requests tested — PENDING: Postman/Newman execution not available in this verification run.
- [ ] Delete request tested — PENDING: Postman/Newman execution not available in this verification run.
- [ ] Invalid input tested — PENDING: Postman/Newman execution not available in this verification run.
- [ ] Automated Postman tests executed — PENDING: collection test scripts are present but were not executed by Postman/Newman.

### E. Automated Testing
- [x] Backend test suite created — PASS: Jest/Supertest suite uses a mocked model, isolated from Atlas.
- [x] CRUD tests executed — PASS: all endpoint tests passed (`npm test`, 10 tests), including the existing bulk clear-completed route.
- [x] Validation tests executed — PASS: missing title and invalid priority tests passed.
- [x] Error-handling tests executed — PASS: invalid ID and missing-task tests passed.

### F. Deployment
- [x] Render configuration ready — PASS: server reads `PORT`; README documents `npm install` and `npm start`.
- [x] Environment variables documented — PASS: README lists Atlas URI, database name and production mode variables.
- [x] MongoDB Atlas configured — PASS: isolated Atlas connection/persistence check succeeded.
- [x] Deployment instructions written — PASS: README has Render setup and verification steps.
- [ ] Live deployment verified (only if actually deployed) — PENDING: no live deployment was performed.

## Final report

- Total requirements: 35
- Passed: 23
- Failed: 0
- Pending: 12
- Remaining work: import and run the collection in Postman/Newman; deploy to Render and verify the live service if required.
