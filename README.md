# Campus Fix

A MERN-stack web app where students report campus problems (water, electricity, Wi-Fi, hostel, classroom) and admins update their status. Every issue keeps a status timeline, so the person who reported it can see exactly how it progressed.

## The problem it solves
Campus complaints are usually raised through scattered WhatsApp messages or paper forms, so nobody knows whether an issue was seen, who is handling it, or when it was fixed. Campus Fix gives each issue a single record with a visible status history.

## Features
- Report an issue with title, description, category, priority and location
- Browse all issues with search and filters (status, category)
- Issue detail page with a full status timeline
- Admin dashboard (protected by a secret key): change status with a note, delete issues, view counts by status
- Validation on both frontend and backend
- Central error handling with clear messages (400, 403, 404, 500)
- Seed script for demo data and automated API tests

## Tech stack
| Layer | Technology |
|---|---|
| Database | MongoDB (Mongoose ODM) |
| Backend | Node.js, Express |
| Frontend | React (Vite), React Router, Axios |
| Validation | express-validator + Mongoose schema rules |
| Testing | Jest, Supertest |

## Architecture
```
campus-fix/
├── server/
│   ├── config/db.js              MongoDB connection
│   ├── models/Issue.js           Schema, validation, embedded timeline
│   ├── validators/               Request body rules
│   ├── controllers/              Business logic for each endpoint
│   ├── routes/                   URL -> controller mapping
│   ├── middleware/               adminOnly, validate, errorHandler
│   ├── tests/                    Jest + Supertest API tests
│   ├── app.js                    Express app (exported for tests)
│   ├── server.js                 Starts DB connection and server
│   └── seed.js                   Demo data
└── client/src/
    ├── api/axios.js              API client + error message helper
    ├── pages/                    IssueList, ReportIssue, IssueDetail, AdminDashboard
    └── components/               Navbar, IssueCard, Filters, StatusBadge, Message, AdminIssueRow
```
Request flow: React page -> Axios -> Express route -> validator -> controller -> Mongoose model -> MongoDB, with errors passed to the central error handler.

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
**Requirements:** Node.js 18+, and a MongoDB database (local MongoDB or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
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
npm run seed       # optional: load 10 sample issues (deletes existing issues)
```
Open http://localhost:5173. For the admin page, go to `/admin` and enter your `ADMIN_KEY`.

## Testing
```bash
npm test
```
Runs 7 API tests against the separate test database (`MONGO_URI_TEST`). They cover creating issues, validation errors, filtering, admin protection (403 without key), status updates with timeline entries, invalid/missing IDs (400/404) and admin key verification.

## Screenshots
Add your screenshots to `docs/screenshots/` and link them here:

![Issue list](docs/screenshots/issue-list.png)
![Report issue](docs/screenshots/report-issue.png)
![Issue timeline](docs/screenshots/issue-detail.png)
![Admin dashboard](docs/screenshots/admin.png)

## AI development experience: Code0
> **Fill this section in with what you really did. Delete the placeholder text.**

I used the Code0 VS Code extension throughout development. Four tasks are described below.

### 1. [Task name, e.g. Reviewing the Mongoose schema]
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

### 2. [Task name]
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

### 3. [Task name]
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

### 4. [Task name]
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

## Known limitations
- No real user accounts: admin access uses a single shared secret key sent in a header. A production app would use JWT or sessions with hashed passwords.
- The admin key is kept in `sessionStorage` in the browser, which is fine for a demo but not for production.
- No image uploads, email notifications or pagination.
- Anyone can report an issue without logging in, so spam protection (rate limiting) is not implemented.
- Frontend has no automated tests; testing covers the API only.

## Author
Sakshi Singh
