# Sports Management Platform — Setup Guide

A full-stack college sports event management system. Students browse and register for events; maintainers manage events and post results; admins control everything including users and sports.

---

## What You Get

| Role | Can Do |
|------|--------|
| **Admin** | Full control: users, events, sports, approve/reject cancellations |
| **Maintainer** | Create/edit events, post results, add sports, request cancellations |
| **Student** | Browse events, sign up, view own registrations |
| **Guest** | Browse events and rules — no signup |

**Tech stack:** React 18 + Vite · Express + TypeScript · PostgreSQL + Prisma · Nodemailer (Gmail SMTP)

---

## Prerequisites — Install These First

### 1. Node.js (v18 or higher)

Download: https://nodejs.org/en/download — choose **LTS**, keep all defaults.

Verify:
```bash
node --version   # v18.x.x or higher
npm --version    # 9.x.x or higher
```

### 2. PostgreSQL (v15 or higher)

Download: https://www.postgresql.org/download/windows/

During installation:
- Set a password for the `postgres` superuser — **write it down**
- Keep default port `5432`
- Keep default locale

Verify:
```bash
psql --version   # psql (PostgreSQL) 15.x or higher
```

> pgAdmin is installed alongside PostgreSQL — useful for visual DB management.

### 3. Git (optional)

Download: https://git-scm.com/downloads — keep all defaults.

---

## Step 1 — Get the Project

**From zip:**
1. Extract `sports-management.zip` to a folder (e.g. `C:\Projects\`)
2. You now have a `sports-management/` folder

**From git:**
```bash
git clone <repository-url>
cd sports-management
```

---

## Step 2 — Create the Database

### Using pgAdmin:
1. Open pgAdmin → enter your PostgreSQL password
2. Expand Servers → PostgreSQL → right-click **Databases** → **Create** → **Database**
3. Name: `sports_mgmt` → Save

### Using Command Prompt:
```bash
psql -U postgres
# enter your PostgreSQL password when prompted
```
Inside psql:
```sql
CREATE DATABASE sports_mgmt;
\q
```

If `psql` is not found, use the full path:
```bash
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
```
(replace `17` with your installed version)

---

## Step 3 — Set Up the Environment File

The `.env.example` file is at the **project root** (not inside server/).

```bash
# From the sports-management root folder:
copy .env.example server\.env
```

Open `server\.env` in any text editor and fill in your values:

```env
PORT=5000
NODE_ENV=development

# Your PostgreSQL password goes here
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/sports_mgmt

# Generate with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# Run that command twice — use one output for each secret
ACCESS_TOKEN_SECRET=paste_long_random_string_here
REFRESH_TOKEN_SECRET=paste_different_long_random_string_here

# Gmail SMTP — see Step 4
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your.gmail@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
EMAIL_FROM="Sports Management <your.gmail@gmail.com>"

CLIENT_URL=http://localhost:5173
```

---

## Step 4 — Gmail App Password (for emails)

The app sends emails for: account verification, password reset, event registration confirmations.

1. Go to https://myaccount.google.com → **Security**
2. Enable **2-Step Verification** (required)
3. Go back to Security → **App passwords**
4. Select **Mail** → **Generate**
5. Copy the 16-character password (e.g. `abcd efgh ijkl mnop`)
6. Paste into `server/.env`:
   ```
   SMTP_USER=your.gmail@gmail.com
   SMTP_PASS=abcd efgh ijkl mnop
   ```

> App Passwords option only appears after 2-Step Verification is enabled.

---

## Step 5 — Install Dependencies

From the **project root**:

```bash
# Install root dependencies (concurrently, prisma)
npm install

# Install server + client dependencies
npm run install:all
```

Takes 1–3 minutes total.

---

## Step 6 — Run Migrations

```bash
cd server

# Apply all database migrations (creates tables)
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

> If `migrate deploy` fails with auth error — your `DATABASE_URL` password is wrong. Fix it in `server/.env` and retry.

---

## Step 7 — Seed Sample Data

```bash
# Still in server/ folder:
npm run seed
```

Expected output:
```
Seed complete.
```

This creates:
- 3 sports: Cricket, Kabaddi, Kho-Kho
- 5 sample events (1 completed, 1 ongoing with teams, 2 upcoming, 1 cancelled)
- Dummy teams with players for the ongoing events
- Admin account: `admin@sports.local` / `Admin@123`

---

## Step 8 — Start the Application

```bash
# From the project root:
cd ..
npm run dev
```

Wait for both servers to be ready:
```
[server] Server running on port 5000
[client] Local: http://localhost:5173/
```

Open: **http://localhost:5173**

---

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@sports.local` | `Admin@123` |

Students must register via the signup form. Email verification is required before login.

### Skip email verification for testing:
Run in pgAdmin Query Tool or psql:
```sql
UPDATE "User" SET "emailVerified" = true WHERE email = 'student@example.com';
```

---

## Step 9 — Verify Everything Works

The app is running when you see:
```
[0] Server running on port 5000
[1] Local: http://localhost:5173/
```

Login with:
- Email: `admin@sports.local`
- Password: `Admin@123`

---

## Daily Development — Quick Start

**Every time you open the project:**

### 1. Start PostgreSQL Service
Windows 10/11:
```powershell
# Right-click PowerShell → "Run as Administrator", then:
net start postgresql-x64-15
```
(Replace `15` with your PostgreSQL version if different)

Or use Services:
- Press `Win+R` → type `services.msc` → find `postgresql-x64-15` → right-click → **Start**

### 2. Run the App
```bash
npm run dev
```

Wait for:
```
[0] Server running on port 5000
[1] Local: http://localhost:5173/
```

Open: **http://localhost:5173**

**That's it.** You're done. No migrations or seeding needed after the first setup.

---

## Quick Start (Fresh Install Summary)

**One-time setup (do once):**
1. Install Node.js v18+ and PostgreSQL v15+
2. Extract/clone the project
3. Create database `sports_mgmt` in PostgreSQL
4. Copy `.env.example` → `server\.env` and fill in DATABASE_URL with your password
5. Run:
   ```bash
   npm install
   npm run install:all
   cd server
   npx prisma migrate deploy
   npx prisma generate
   npm run seed
   cd ..
   ```

**Every day after that:**
1. Start PostgreSQL service: `net start postgresql-x64-15`
2. Run: `npm run dev`
3. Open: http://localhost:5173

---

## Available Scripts

From the **project root**:

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start frontend (5173) + backend (5000) |
| `npm run build` | Build both for production |
| `npm install` | Install root dependencies |
| `npm run install:all` | Install server + client dependencies |

From the **`server/`** folder:

| Command | What it does |
|---------|-------------|
| `npx prisma migrate deploy` | Apply existing migrations (one-time) |
| `npx prisma migrate dev` | Create + apply new migration (dev only) |
| `npx prisma generate` | Regenerate Prisma client (one-time) |
| `npx prisma studio` | Visual DB browser at http://localhost:5555 |
| `npm run seed` | Re-seed database with sample data (one-time) |

---

## Folder Structure

```
sports-management/
├── client/              React frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── pages/       All pages (Home, Events, Dashboards, Auth)
│   │   ├── components/  Reusable UI components
│   │   ├── context/     Auth + Toast providers
│   │   └── services/    Axios API client
│   └── public/sports/   Sport images
├── server/              Express backend (TypeScript)
│   ├── src/
│   │   ├── controllers/ Request handlers
│   │   ├── routes/      API route definitions
│   │   ├── middleware/  Auth, RBAC, error handling
│   │   ├── services/    Email + JWT services
│   │   └── schemas/     Zod validation schemas
│   └── .env             Your local config (create from .env.example)
├── prisma/
│   ├── schema.prisma    Database models
│   ├── seed.ts          Sample data seeder
│   └── migrations/      Migration history
├── docs/
│   └── SETUP.md         This file
├── .env.example         Environment template (fill in and copy to server/.env)
└── package.json         Root scripts
```

---

## API Endpoints

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new account |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/logout` | Auth | Logout |
| POST | `/api/auth/refresh` | Cookie | Refresh access token |
| GET | `/api/auth/verify-email/:token` | Public | Verify email address |
| POST | `/api/auth/forgot-password` | Public | Send password reset email |
| POST | `/api/auth/reset-password` | Public | Reset password with token |
| GET | `/api/sports` | Public | List all sports |
| GET | `/api/sports/:slug` | Public | Sport detail + rules |
| POST | `/api/sports` | Admin/Maintainer | Create sport |
| PUT | `/api/sports/:id` | Admin/Maintainer | Update sport |
| GET | `/api/events` | Public | List events (filter: status, sportId) |
| GET | `/api/events/:id` | Public | Event detail |
| POST | `/api/events` | Admin/Maintainer | Create event |
| PUT | `/api/events/:id` | Admin/Maintainer | Update event |
| PATCH | `/api/events/:id/results` | Admin/Maintainer | Post results |
| DELETE | `/api/events/:id` | Admin | Cancel event |
| GET | `/api/events/:id/participants` | Public | Who's playing (ONGOING only) |
| PATCH | `/api/events/:id/request-cancel` | Maintainer | Request cancellation |
| PATCH | `/api/events/:id/withdraw-cancel` | Maintainer | Withdraw cancellation request |
| PATCH | `/api/events/:id/reject-cancel` | Admin | Reject cancellation request |
| POST | `/api/registrations/events/:id` | Student | Register for event |
| DELETE | `/api/registrations/events/:id` | Student | Cancel registration |
| GET | `/api/registrations/my` | Student | My registrations |
| GET | `/api/registrations/events/:id` | Admin/Maintainer | All registrations for event |
| GET | `/api/users` | Admin | List all users |
| PATCH | `/api/users/:id/role` | Admin | Change user role |

---

## Troubleshooting

### P1000 — Authentication failed
PostgreSQL password is wrong. Fix `DATABASE_URL` in `server/.env` — replace `YOUR_POSTGRES_PASSWORD` with the password set during PostgreSQL installation.

To find/reset the PostgreSQL password:
```bash
# Open pgAdmin and try connecting, or reset via cmd (as Administrator):
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
# Inside psql:
ALTER USER postgres PASSWORD 'newpassword';
```

### PostgreSQL service not running
Win+R → `services.msc` → find the postgresql service → right-click → Start.
Or find the exact service name:
```powershell
Get-Service | Where-Object {$_.DisplayName -like '*postgres*'}
```

### Seed fails with `Cannot find module`
```bash
cd server
npx prisma generate
npm run seed
```

### Port already in use
```bash
netstat -ano | findstr :5000
taskkill /PID <pid> /F
```

### Page refresh logs the user out
Server is not running. Start it with `npm run dev` from project root, then refresh the page.

### `npx prisma migrate dev` asks for a migration name
Type any name (e.g. `update`) and press Enter.

### "Please verify your email" on login
Check inbox and spam for the verification link. Or manually verify:
```sql
UPDATE "User" SET "emailVerified" = true WHERE email = 'youremail@example.com';
```
Run in pgAdmin Query Tool or `psql -U postgres -d sports_mgmt`.

### `Unknown field` Prisma error after pulling new code
```bash
cd server
npx prisma generate
```
Then restart the server.
