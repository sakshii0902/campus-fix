# Beginner Setup Guide (for you, not for the evaluators)

You can delete this file before submitting. Follow it top to bottom.

## Step 1: Install the tools (skip what you already have)
1. **Node.js** (LTS version): https://nodejs.org. After installing, open a terminal and check: `node -v` and `npm -v`.
2. **VS Code**: https://code.visualstudio.com
3. **Git**: https://git-scm.com. Check with `git --version`.
4. **Code0 extension**: in VS Code press `Ctrl+Shift+X` (Mac: `Cmd+Shift+X`), search for "Code0" by frigga, click Install. Or open https://marketplace.visualstudio.com/items?itemName=frigga.code0

## Step 2: Open the project
Unzip `campus-fix.zip`, then in VS Code choose **File > Open Folder** and select the `campus-fix` folder. Open the built-in terminal with `` Ctrl+` ``.

## Step 3: Get a MongoDB database
MongoDB is where the issues are stored. The easiest free option is **MongoDB Atlas** (cloud). Screens change slightly over time, but the steps are the same.

1. Go to https://www.mongodb.com/atlas and sign up (free).
2. Create a cluster: choose the **free (M0)** option, any provider/region near you, and click Create.
3. **Create a database user**: left menu **Database Access > Add New Database User**. Choose "Password", set a username (e.g. `campusfix`) and a simple password using only letters and numbers (special characters break the connection string). Give it "Read and write to any database". Save the password somewhere.
4. **Allow your computer to connect**: left menu **Network Access > Add IP Address**. For development choose **Allow access from anywhere** (`0.0.0.0/0`) and confirm. (Mention in your README that you would restrict this in production.)
5. **Get the connection string**: go to **Database** (or Clusters) > click **Connect** on your cluster > **Drivers**. Copy the string. It looks like:
   `mongodb+srv://campusfix:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority`
6. Edit it:
   - replace `<password>` with your real password (no angle brackets)
   - add the database name after `.net/`, before the `?`:
   `mongodb+srv://campusfix:YourPassword@cluster0.abcde.mongodb.net/campusfix?retryWrites=true&w=majority`
7. Make a second string for tests: the same thing but with `/campusfix_test` instead of `/campusfix`.

**Alternative: local MongoDB.** Install MongoDB Community Server from https://www.mongodb.com/try/download/community, make sure it is running, and use `mongodb://127.0.0.1:27017/campusfix` (and `.../campusfix_test` for tests). No Atlas account needed.

## Step 4: Configure the backend (`server/.env`)
In `campus-fix/server`, copy `.env.example` to a new file named `.env` and fill it in:
```
PORT=5000
MONGO_URI=mongodb+srv://campusfix:YourPassword@cluster0.abcde.mongodb.net/campusfix?retryWrites=true&w=majority
MONGO_URI_TEST=mongodb+srv://campusfix:YourPassword@cluster0.abcde.mongodb.net/campusfix_test?retryWrites=true&w=majority
ADMIN_KEY=pick-any-secret-word
CLIENT_ORIGIN=http://localhost:5173
```
- `MONGO_URI` is how the API connects to MongoDB (this is the "connect MongoDB to the API" step).
- `ADMIN_KEY` is the password you type on the Admin page.
- Never commit `.env`. It is already in `.gitignore`.

## Step 5: Configure the frontend (`client/.env`)
In `campus-fix/client`, copy `.env.example` to `.env`. The default (`VITE_API_URL=http://localhost:5000/api`) is correct, so no edits are needed.

## Step 6: Install and run
In the VS Code terminal, from the `campus-fix` folder:
```bash
npm run install-all     # installs server and client packages (takes a minute)
npm run seed            # optional: adds 10 sample issues
```
Then open **two terminals** (the `+` icon in the terminal panel):
```bash
npm run server          # terminal 1: should print "MongoDB connected" and "Server running on port 5000"
npm run client          # terminal 2: prints http://localhost:5173
```
Open http://localhost:5173 in your browser.

Quick checks:
- http://localhost:5000/api/health should show `{"status":"ok"}`
- http://localhost:5000/api/issues should show the issues as JSON

## Step 7: Run the tests
```bash
npm test
```
All 7 tests should pass. If you see "Set MONGO_URI_TEST", you missed that line in `server/.env`.

## Step 8: Troubleshooting
| Problem | Fix |
|---|---|
| `MongoServerError: bad auth` | Wrong username/password in `MONGO_URI`. Re-check Database Access. |
| `ECONNREFUSED` or timeout connecting | Atlas Network Access does not include your IP (add `0.0.0.0/0`), or local MongoDB is not running. |
| Password has special characters and connection fails | Create a new user with a letters-and-numbers password. |
| Frontend says "Cannot reach the server" | Backend is not running, or `VITE_API_URL` is wrong. Restart the client after editing `client/.env`. |
| CORS error in browser console | `CLIENT_ORIGIN` in `server/.env` must match the address in your browser exactly. Restart the server. |
| Admin says "Wrong admin key" | Type exactly the `ADMIN_KEY` value from `server/.env`. |
| Port 5000 already in use | Change `PORT` in `server/.env` and update `VITE_API_URL` to match. |

## Step 9: Use Code0 for real, then write it down
The evaluators read the Code0 section closely, and they will ask you about the code. Do these, and write notes as you go:
1. Open `server/models/Issue.js`, ask Code0 to review the validation and suggest missing cases. Test any change you make.
2. Ask Code0 to explain `server/middleware/errorHandler.js`, then trigger each error yourself (a bad ID, bad JSON, a wrong admin key) and watch the response.
3. Ask Code0 to add one more feature or test, for example a test for the delete route. Then break the code on purpose to confirm your test fails.
4. Ask Code0 to explain how the `IssueList` page's filters and 300 ms delay work, then change the delay and observe it.
5. Whenever you hit a real error, ask Code0 for help and note what the cause was.

Then fill in the "AI development experience" section of `README.md` with what actually happened. Only write what you really did.

## Step 10: Understand it before you submit
Be ready to explain these in a follow-up:
- Why `/stats` is declared before `/:id` in `issueRoutes.js`
- What `adminOnly` does and why it is only a lightweight substitute for real authentication
- Why `createIssue` copies fields one by one instead of using `req.body` directly
- What the timeline is and why it is embedded inside the issue document
- How the React list page re-fetches when filters change

## Step 11: Take screenshots
Run `npm run seed`, then screenshot these four pages into `docs/screenshots/` with the names used in the README: `issue-list.png`, `report-issue.png`, `issue-detail.png`, `admin.png`.

## Step 12: Push to GitHub
1. Create a free account at https://github.com, then click **New repository**. Name it `campus-fix`, choose **Public**, and do **not** tick "Add a README".
2. In the VS Code terminal, from the `campus-fix` folder:
```bash
git init
git add .
git commit -m "Initial Campus Fix project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/campus-fix.git
git push -u origin main
```
3. Check on github.com that `.env` is NOT in the repo (only `.env.example` should be).
4. Make a few more small commits as you edit (for example "Add delete route test", "Fix README"). A history of several commits looks better than one.
5. Before pushing, delete this `SETUP_GUIDE.md` if you do not want it in the repo.

## Step 13: Submit
Reply to Arushi Sharma's email before **21 December, 8:25 PM** with your public GitHub link. Submit a few hours early so a late problem does not cost you.
