# Campus Fix

A MERN-stack web app where students report campus problems (water, electricity, Wi-Fi, hostel, classroom) and admins update their status. Every issue keeps a status timeline, so the person who reported it can see exactly how it progressed.

**Demo video:** [Watch the demo](https://drive.google.com/file/d/1jDiZ21AoOuOKqi8nNXK_0zdfkz9VQeKl/view?usp=sharing)

## The problem it solves
Campus complaints are usually raised through scattered WhatsApp messages or paper forms, so nobody knows whether an issue was seen, who is handling it, or when it was fixed. Campus Fix gives each issue a single record with a visible status history.

## User workflows
**Student**
1. Opens the student side of the app.
2. Reports an issue (title, description, category, priority, location).
3. Browses and filters all issues, and opens one to see its status timeline.

**Admin**
1. Signs in on the admin login page with the secret admin key.
2. Views counts by status on the dashboard.
3. Changes an issue's status with a note (this adds a timeline entry), or deletes an issue.

## Features
- Report an issue with title, description, category, priority and location
- Browse all issues with search and filters (status, category)
- Issue detail page with a full status timeline
- Separate student and admin sections with their own navigation
- Admin dashboard protected by a secret key: change status with a note, delete issues, view counts by status
- Validation on both frontend and backend
- Central error handling with clear messages (400, 403, 404, 500)
- Seed script for demo data and automated API tests

## Tech stack
| Layer | Technology |
|---|---|
| Database | MongoDB Atlas (Mongoose ODM) |
| Backend | Node.js, Express |
| Frontend | React (Vite), React Router, Axios |
| Validation | express-validator + Mongoose schema rules |
| Testing | Jest, Supertest |
| AI assistant | Code0 (VS Code extension) |

## Architecture

### System overview
```mermaid
flowchart LR
    A["React app (Vite)<br/>Student and admin screens"] -->|"Axios, JSON over HTTP"| B["Express API"]
    B --> C["Validators and middleware<br/>validate, adminOnly"]
    C --> D["Controllers<br/>business logic"]
    D --> E["Mongoose model<br/>Issue schema"]
    E --> F[("MongoDB Atlas<br/>campusfix database")]
    B -.->|"errors"| G["Central error handler"]
```

### Request flow: admin changes a status
```mermaid
sequenceDiagram
    participant Admin as Admin (React)
    participant API as Express API
    participant DB as MongoDB
    Admin->>API: PATCH /api/issues/:id/status (x-admin-key header)
    API->>API: adminOnly checks the key (403 if wrong)
    API->>API: validators check status and note (400 if invalid)
    API->>DB: find the issue by id (404 if missing)
    API->>DB: set status, push timeline entry, save
    DB-->>API: updated issue
    API-->>Admin: 200 with the updated issue
```

### Data model
One collection, `issues`. The timeline is embedded in each issue because it is always read together with its issue, so one query returns the issue and its history.

| Field | Type | Rules |
|---|---|---|
| `title` | String | required, 5-100 characters |
| `description` | String | required, 10-1000 characters |
| `category` | String | water, electricity, wifi, hostel, classroom, other |
| `location` | String | required |
| `priority` | String | low, medium, high (default medium) |
| `status` | String | open, in-progress, resolved (default open) |
| `reportedBy`, `contact` | String | name required, contact optional |
| `timeline` | Array | `{ status, note, at }` entries, first one added on creation |
| `createdAt`, `updatedAt` | Date | added automatically |

A compound index on `status`, `category` and `createdAt` supports the filtered, newest-first list query.

### Folder structure
```
campus-fix/
├── server/
│   ├── config/db.js              MongoDB connection
│   ├── models/Issue.js           Schema, validation, embedded timeline, index
│   ├── validators/               Request body rules
│   ├── controllers/              Business logic for each endpoint
│   ├── routes/                   URL -> controller mapping
│   ├── middleware/               adminOnly, validate, errorHandler
│   ├── utils/asyncHandler.js     Forwards async errors to the error handler
│   ├── tests/                    Jest + Supertest API tests
│   ├── app.js                    Express app (exported for tests)
│   ├── server.js                 Starts DB connection and server
│   └── seed.js                   Demo data
├── client/src/
│   ├── api/                      Axios client and error message helper
│   ├── pages/                    Student and admin screens
│   └── components/               Reusable UI pieces
└── docs/screenshots/             README images
```

### Design decisions
- **Controllers pick fields one by one** instead of saving `req.body`, so a client cannot set `status` or `timeline` directly.
- **`/api/issues/stats` is declared before `/:id`** so Express does not read "stats" as an issue id.
- **Errors go through one handler**, which maps Mongoose validation errors and bad ids to 400, missing documents to 404, and hides internals on 500.
- **Tests use a separate database** (`MONGO_URI_TEST`) because they delete data.

## API
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/issues` | Report an issue | Public |
| GET | `/api/issues?status=&category=&search=` | List and filter issues | Public |
| GET | `/api/issues/stats` | Counts by status and category | Public |
| GET | `/api/issues/:id` | Issue with timeline | Public |
| PATCH | `/api/issues/:id/status` | Change status and add a note | Admin |
| DELETE | `/api/issues/:id` | Delete an issue | Admin |
| GET | `/api/admin/verify` | Check an admin key | Admin |
| GET | `/api/health` | Health check | Public |

Admin requests send the secret in the `x-admin-key` header.

## Setup and installation
**Requirements:** Node.js 20.19 or newer, and a MongoDB database (a free MongoDB Atlas cluster, or local MongoDB).

```bash
git clone https://github.com/sakshii0902/campus-fix.git
cd campus-fix
npm run install-all
```

**Configure the backend**
```bash
cd server
cp .env.example .env      # on Windows: copy .env.example .env
```
Edit `server/.env`:
```
PORT=5000
MONGO_URI=<your MongoDB connection string, ending in /campusfix>
MONGO_URI_TEST=<same cluster, but ending in /campusfix_test>
ADMIN_KEY=<any secret you choose>
CLIENT_ORIGIN=http://localhost:5173
```

**Configure the frontend**
```bash
cd ../client
cp .env.example .env      # on Windows: copy .env.example .env
```

## Running the app
Open two terminals in the project root.
```bash
npm run server     # API on http://localhost:5000
npm run client     # App on http://localhost:5173
npm run seed       # optional: load 10 sample issues (deletes all existing issues first)
```
Open http://localhost:5173. To use the admin side, go to the admin login and enter the `ADMIN_KEY` you set in `server/.env` (if you keep the default from `.env.example`, it is `change-me`).

## Testing
```bash
npm test
```
Runs 11 API tests against the separate test database.

| Area | What is checked |
|---|---|
| Create | Valid issue returns 201 with the first timeline entry; missing title returns 400 and saves nothing |
| List | Filtering by status returns only matching issues |
| Admin protection | Status change without the key returns 403 |
| Status update | With the key, status changes and a timeline entry is added |
| Delete | Without the key returns 403; with the key the issue is deleted; unknown id returns 404 |
| Search | The search query returns only matching issues |
| Error cases | Malformed id returns 400; unknown id returns 404 |
| Admin verify | Right key returns 200; wrong key returns 403 |

## Screenshots
![Issue list](docs/screenshots/issue-list.png)
![Report issue](docs/screenshots/report-issue.png)
![Issue timeline](docs/screenshots/issue-detail.png)
![Admin dashboard](docs/screenshots/admin.png)

## AI development experience: Code0
I used the Code0 VS Code extension while building and improving this project. Four tasks are described below. I reviewed Code0's plans and changes before accepting them, and tested the app and ran `npm test` afterwards.

| # | Task | Type |
|---|---|---|
| 1 | Getting Code0 connected to my project | Debugging |
| 2 | Designing the login and separating student and admin sections | Component development, refactoring |
| 3 | Designing the user interface | UI design |
| 4 | Adding tests for the delete route and search | Testing |

### 1. Getting Code0 connected to my project (debugging)
- **What happened:** My first Code0 request failed because the GitHub Copilot CLI was not installed. After I installed it and signed in, Code0 reported that no repository was open and its workspace was an empty scratch folder, so it could not find `client/src`.
- **How Code0 helped:** Its error messages named the exact cause each time, which pointed me to the fix.
- **What I verified myself:** I installed and signed in to the Copilot CLI, turned my project folder into a Git repository and pushed it to GitHub, then confirmed Code0 could see the repository.
- **Outcome:** Code0 could read my project and produce a plan for the next task.

### 2. Designing the login and separating student and admin sections
- **What I asked Code0:** To create separate student and admin layouts with their own navigation, move the admin key form onto a dedicated login page, and protect the admin dashboard so it redirects to login when no key is stored. I asked it to change only the client and leave the server untouched.
- **How Code0 helped:** It wrote a plan (nested layouts, a dedicated admin login, a protected admin route) which I approved before it made changes, and then implemented it.
- **What I verified myself:** The student navigation shows no admin link, the admin dashboard redirects to login when logged out, a wrong key is rejected and the right key opens the dashboard. The server rejects admin requests without the key, so hiding the page is only a convenience.
- **Outcome:** Students and admins now have separate entry points, and the admin side is protected on both the client and the server.

### 3. Designing the user interface
- **What I asked Code0:** To redesign the client to look like a polished product: a consistent colour and spacing system, cleaner cards and status badges, a clear status timeline, loading and empty states, and a layout that works on phones and desktops. I asked it to change only client files and add no new libraries.
- **How Code0 helped:** It proposed a design system using CSS variables and updated the pages and components to use it, which gave me a more consistent interface than I would have written alone.
- **What I verified myself:** I checked each page in the browser, including narrow widths, confirmed the filters, report form and admin actions still worked after the redesign, and confirmed no server or API code changed.
- **Outcome:** A cleaner, responsive interface with the same working features.

### 4. Adding tests for the delete route and search
- **What I asked Code0:** To add tests for `DELETE /api/issues/:id` (403 without the admin key, successful delete with the key, 404 for an unknown id) and for the search filter, following the style of the existing tests and changing only the test file.
- **How Code0 helped:** It wrote the new tests in the same style as the existing ones.
- **What I verified myself:** I read each new test to understand what it checks, ran `npm test`, and confirmed the tests pass. `git status` showed only the test file had changed.
- **Outcome:** The test suite now also covers deleting issues and searching, beyond the original tests.

### Where Code0 fell short
It needed the repository to be open and pushed to GitHub before it could edit files, so setup took longer than expected. I also had to read its changes carefully to make sure it only touched the files I asked for.

## Known limitations
- No real user accounts: students are not authenticated with passwords, and admin access uses a single shared secret key sent in a header. A production app would use JWT or sessions with hashed passwords.
- The admin key is kept in `sessionStorage` in the browser, which is fine for a demo but not for production.
- Hiding the admin page in the UI is only a convenience; the real protection is the server-side `adminOnly` check.
- No image uploads, email notifications or pagination.
- No rate limiting, so spam reports are not prevented.
- Frontend has no automated tests; testing covers the API only.
- `npm run seed` replaces all existing issues with demo data.

## Future improvements
- JWT authentication with a User model and hashed passwords
- Pagination and image attachments
- Email or push notifications when an issue's status changes
- Frontend tests with React Testing Library

## Author
Sakshi Singh