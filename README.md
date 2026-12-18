# BugDesk — Software Issue Tracker

BugDesk is a small MERN application that helps developers report defects, prioritize them, and track their progress until resolution. It replaces scattered bug notes with one shared view.

## Features
- Report, view, edit and delete issues.
- Track Open, In Progress and Resolved issues.
- Set Low, Medium, High or Critical priority.
- Search titles and descriptions; filter by status and priority.
- See counts by status across all issues.
- Persist records in MongoDB, with created/updated timestamps.
- Client-side form checks, server-side validation, error feedback and deletion confirmation.
- Sort issues by newest, oldest, highest and lowest priority.
- Trim form inputs and display inline validation errors.

## Stack & architecture
React + Vite (frontend), Node.js + Express (REST API), MongoDB + Mongoose (storage), plain CSS (styling).

```text
React UI → fetch /api/issues → Express routes → validation → Mongoose model → MongoDB
                    ← JSON response ←
BugDesk/
  client/src/       Components, API client, styles
  server/src/       Server, routes, model, validation, optional sample seed
  server/test/      Validation tests and live API smoke test
  docs/             Submission checklist and Code0 activity template
```

## Setup and run locally

Requirements: Node.js 22 LTS (or >=20.19), npm, VS Code, and a running MongoDB instance or MongoDB Atlas connection.

1. Open the extracted BugDesk folder in VS Code.
2. Open a terminal in the project root and run `npm install`.
3. Copy `server/.env.example` to `server/.env`. Keep the default URL if your local MongoDB is running, or replace MONGODB_URI with your Atlas connection URI. Never commit credentials.
4. For Atlas: create a cluster and database user, allow your current IP in Network Access, copy the application connection string, replace placeholders (URL-encode special characters in your password), and use database name `bugdesk`.
5. Run `npm run dev` in the root. Both servers start.
6. Visit http://localhost:5173. The API runs on port 5000; the Vite proxy forwards /api calls.
7. Optional: open another terminal and run `npm run seed` to insert example issues without deleting existing data. Refresh the browser.

Windows PowerShell: `Copy-Item server/.env.example server/.env`.
macOS/Linux: `cp server/.env.example server/.env`.

## User workflow
Create a bug report with a title and reproduction details, select priority, and save. Locate the report via search/filters. Edit its status as work progresses, then mark it Resolved. Delete only when necessary.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Database connection |
| GET | /api/issues | List issues |
| GET | /api/issues/:id | Read issue |
| POST | /api/issues | Create issue (201) |
| PUT | /api/issues/:id | Replace editable issue fields (200) |
| DELETE | /api/issues/:id | Delete issue (204) |

Example POST/PUT body:
```json
{"title":"Login error","description":"Login fails after password reset.","priority":"High","status":"Open"}
```
Validation: title 3–100 characters; description 5–1000; enumerated status and priority. Bad input returns 400, missing records 404, and unexpected errors 500.

## Testing
- `npm test` runs dependency-free server validation unit tests.
- With the API and MongoDB running, use `npm run test:api` to exercise CRUD, validation and persistence; the test cleans up its own temporary record.
- `npm run build` checks the React production build.
- Follow the manual workflow tests in [docs/TESTING.md](docs/TESTING.md) and replace pending entries with actual results.


## AI Development Experience

ChatGPT assisted with the initial MERN application scaffold.
Frigga CodeZero was used with OpenRouter during development
for application analysis, feature implementation and testing.

| Activity | How Code0 helped | Independent verification | Outcome |
|---|---|---|---|
| Architecture analysis | Explained components, APIs, database models and application data flow. | Reviewed the project structure and ran the application. | Improved understanding of the MERN architecture. |
| Sorting functionality | Added date-based and priority-based sorting in App.jsx. | Confirmed the sorting dropdown appeared on the dashboard. | Added four sorting options. |
| Form validation | Improved input trimming and inline validation in IssueForm.jsx. | Ran the production build successfully. | Improved frontend validation and error feedback. |
| Testing | Added edge-case tests for whitespace, character limits and invalid data types. | Reviewed the added test cases and ran final tests. | Expanded validation test coverage. |

## Development Challenges

During development, MongoDB Atlas presented authentication
and DNS connectivity issues. These were investigated using
DNS resolution and network connectivity tests.

The application was subsequently configured to use a local
MongoDB Community Server for reliable local development.

## Dependency Security

The dependency audit reported zero known vulnerabilities
after updating Mongoose. The React production build also
completed successfully.

## Screenshots / demonstration
Add your own screenshots to `docs/screenshots/` after running the app. Include a screenshot of the dashboard with sample or test issues and one of the issue creation form. Replace this placeholder with Markdown image links pointing to those files, or include a short demonstration link.

## Known limitations
This is a local single-workspace demonstration, not a production service. No authentication, ownership, role permissions, pagination, audit trail, or attachment support. List filtering is client-side and intended for small data sets. Do not deploy it publicly without access controls. If changing ports, update the Vite proxy and CLIENT_ORIGIN accordingly.
