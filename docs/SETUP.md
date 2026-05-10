# Sports Management Platform — Setup Guide

A full-stack college sports event management system. Students browse and register for events; maintainers manage events and post results; admins control everything including users and sports.

---

## What You Get

| Role | Can Do |
|------|--------|
| **Admin** | Full control: users, events, sports, cancellations |
| **Maintainer** | Create/edit events, post results, request cancellations |
| **Student** | Browse events, sign up, view registrations |
| **Guest** | Browse events and rules — no signup |

**Tech stack:** React 18 + Vite (frontend) · Express + TypeScript (backend) · PostgreSQL + Prisma (database) · Nodemailer (email)

---

## Prerequisites — Install These First

### 1. Node.js (v18 or higher)

Download from: https://nodejs.org/en/download  
Choose the **LTS** version. Run the installer, keep all defaults.

Verify installation:
```bash
node --version   # should print v18.x.x or higher
npm --version    # should print 9.x.x or higher
```

### 2. PostgreSQL (v15 or higher)

Download from: https://www.postgresql.org/download/windows/  
During installation:
- Set a password for the `postgres` superuser — **remember this password**
- Keep default port: `5432`
- Keep default locale

Verify:
```bash
# Open Command Prompt or PowerShell and run:
psql --version   # should print psql (PostgreSQL) 15.x or higher
```

> **Tip:** pgAdmin is installed alongside PostgreSQL and gives you a visual interface if you prefer.

### 3. Git (optional, for cloning)

Download from: https://git-scm.com/downloads — keep all defaults.

---

## Step 1 — Get the Project

**Option A — Extract the zip:**
1. Copy `sports-management.zip` to a folder of your choice (e.g., `C:\Projects\`)
2. Right-click → Extract All
3. You should now have a `sports-management/` folder

**Option B — Git clone (if repo is hosted):**
```bash
git clone <repository-url>
cd sports-management
```

---

## Step 2 — Create the Database

Open **pgAdmin** (installed with PostgreSQL) or use the command line:

### Using Command Prompt:
```bash
# Open Command Prompt and run:
psql -U postgres
```
Enter your PostgreSQL password when prompted. Then inside the psql shell:
```sql
CREATE DATABASE sports_mgmt;
\q
```

### Using pgAdmin:
1. Open pgAdmin → Login with your PostgreSQL password
2. Expand Servers → PostgreSQL → Right-click **Databases** → **Create** → **Database...**
3. Name: `sports_mgmt` → Save

---

## Step 3 — Set Up the Environment File

Navigate to the `server/` folder inside the project. You will find a file called `.env.example`.

**Copy it and rename the copy to `.env`:**

```bash
# In Command Prompt, from inside the sports-management folder:
copy server\.env.example server\.env
```

Now open `server/.env` in any text editor (Notepad, VS Code, etc.) and fill in your values:

```env
PORT=5000
NODE_ENV=development

# Replace with your actual PostgreSQL password
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/sports_mgmt

# Generate two random secrets — run this in Command Prompt:
# node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
ACCESS_TOKEN_SECRET=paste_a_long_random_string_here_at_least_32_chars
REFRESH_TOKEN_SECRET=paste_a_different_long_random_string_here

# Gmail SMTP — see Step 4 for how to get these
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your.gmail@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
EMAIL_FROM="Sports Management <your.gmail@gmail.com>"

CLIENT_URL=http://localhost:5173
```

### Generate secret keys quickly:
Open Command Prompt and run this **twice** (once for ACCESS, once for REFRESH):
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Copy each output and paste into the respective field in `.env`.

---

## Step 4 — Gmail App Password (for emails)

The system sends emails for: account verification, password reset, event registration confirmations.

1. Go to your Google Account: https://myaccount.google.com
2. Click **Security** in the left sidebar
3. Scroll to **"How you sign in to Google"** → click **2-Step Verification** → enable it
4. Go back to Security → scroll down → click **App passwords**
5. In the dropdown, select **Mail** and your device → click **Generate**
6. Google shows a **16-character password** (e.g., `abcd efgh ijkl mnop`)
7. Copy it into `server/.env`:
   ```
   SMTP_USER=your.gmail@gmail.com
   SMTP_PASS=abcd efgh ijkl mnop
   EMAIL_FROM="Sports Management <your.gmail@gmail.com>"
   ```

> **If App Passwords option is not visible:** Make sure 2-Step Verification is fully enabled first.

---

## Step 5 — Install Dependencies

Open Command Prompt, navigate to the project root:

```bash
cd path\to\sports-management

# Install all dependencies (root + server + client)
npm run install:all
```

This installs packages for the backend (Express, Prisma, etc.) and frontend (React, Tailwind, etc.). Takes 1–3 minutes.

---

## Step 6 — Set Up the Database Schema

```bash
# From the server folder:
cd server

# Run database migrations (creates all tables)
npx prisma migrate deploy

# Generate Prisma client
npx prisma generate
```

> **Note:** If `migrate deploy` fails, try `npx prisma migrate dev` instead — this is the development version that also creates the migration history.

---

## Step 7 — Seed Sample Data

This creates 3 sports (Cricket, Kabaddi, Kho-Kho), sample events with dummy teams/players, and an admin account.

```bash
# From the server folder (you should still be there):
npm run seed
```

Expected output:
```
Seeding...
Created sports: Cricket, Kabaddi, Kho-Kho
Created admin user
Created 5 events
Created registrations with teams
Done!
```

---

## Step 8 — Start the Application

Go back to the project root and start both servers with a single command:

```bash
# From the sports-management root folder:
cd ..
npm run dev
```

You will see output from both the backend and frontend servers. Wait until you see:

```
[server] Server running on port 5000
[client] Local: http://localhost:5173/
```

Open your browser and go to: **http://localhost:5173**

---

## Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@sports.local` | `Admin@123` |

> Students need to **register** through the signup form. Their accounts require email verification before login. If you want to skip verification for testing, manually set `emailVerified = true` in the database.

### Skip email verification for testing (pgAdmin or psql):
```sql
UPDATE "User" SET "emailVerified" = true WHERE email = 'student@test.com';
```

---

## Folder Structure

```
sports-management/
├── client/              React frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── pages/       All pages (Home, Events, Dashboards, Auth)
│   │   ├── components/  Reusable UI components
│   │   ├── context/     Auth + Toast context providers
│   │   └── services/    Axios API client
│   └── public/sports/   Sport images (cricket.jpg, kabaddi.jpg, kho-kho.jpg)
├── server/              Express backend (TypeScript)
│   ├── src/
│   │   ├── controllers/ Request handlers
│   │   ├── routes/      API route definitions
│   │   ├── middleware/  Auth + RBAC + error handling
│   │   ├── services/    Email + JWT token services
│   │   └── schemas/     Zod validation schemas
│   └── .env             Your local environment config (not in zip)
├── prisma/
│   ├── schema.prisma    Database model definitions
│   ├── seed.ts          Sample data seeder
│   └── migrations/      Auto-generated migration history
├── docs/
│   └── SETUP.md         This file
└── package.json         Root scripts (dev, build, install:all)
```

---

## Available Scripts

Run these from the **project root** (`sports-management/`):

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start both frontend (5173) and backend (5000) |
| `npm run build` | Build both for production |
| `npm run install:all` | Install all dependencies |
| `npm run seed` | Re-seed the database with sample data |

Run these from the **`server/`** folder:

| Command | What it does |
|---------|-------------|
| `npx prisma migrate dev` | Create + apply a new migration |
| `npx prisma migrate deploy` | Apply existing migrations (no new ones) |
| `npx prisma generate` | Regenerate Prisma client after schema changes |
| `npx prisma studio` | Open visual DB browser at http://localhost:5555 |

---

## API Endpoints Reference

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new account |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/logout` | Auth | Logout |
| POST | `/api/auth/refresh` | Cookie | Refresh access token |
| GET | `/api/auth/verify-email/:token` | Public | Verify email |
| POST | `/api/auth/forgot-password` | Public | Send reset email |
| POST | `/api/auth/reset-password` | Public | Reset password |
| GET | `/api/sports` | Public | List all sports |
| POST | `/api/sports` | Admin/Maintainer | Create sport |
| GET | `/api/events` | Public | List events (filter by status/sport) |
| POST | `/api/events` | Admin/Maintainer | Create event |
| PUT | `/api/events/:id` | Admin/Maintainer | Update event |
| DELETE | `/api/events/:id` | Admin | Cancel event |
| GET | `/api/events/:id/participants` | Public | Who's playing (ONGOING only) |
| PATCH | `/api/events/:id/request-cancel` | Maintainer | Request cancellation |
| PATCH | `/api/events/:id/withdraw-cancel` | Maintainer | Withdraw request |
| PATCH | `/api/events/:id/reject-cancel` | Admin | Reject maintainer request |
| POST | `/api/registrations/events/:id` | Student | Register for event |
| DELETE | `/api/registrations/events/:id` | Student | Cancel registration |
| GET | `/api/registrations/my` | Student | My registrations |
| GET | `/api/registrations/events/:id` | Admin/Maintainer | All registrations for event |
| GET | `/api/users` | Admin | List all users |
| PATCH | `/api/users/:id/role` | Admin | Change user role |

---

## Troubleshooting

### `ECONNREFUSED` or database connection error
- PostgreSQL is not running. Open **Services** (Win+R → `services.msc`) → find **postgresql** → Start.
- Wrong password in `DATABASE_URL`. Double-check the password you set during PostgreSQL installation.

### `npm run dev` port already in use
- Something else is using port 5000 or 5173.
- Find and kill it: open Command Prompt and run `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F`

### Email not sending / SMTP error
- Gmail App Password not set up correctly. Re-read Step 4.
- `SMTP_PASS` must be the 16-char app password (spaces are OK, Gmail ignores them).
- Check spam folder — first emails often land there.

### `Unknown field` Prisma error after pulling new code
```bash
cd server
npx prisma generate
```
Restart the server.

### Page refresh logs the user out
This is expected if the server is not running. The app restores session via the refresh token cookie — if the server is down, restore fails and the user appears logged out. Start the server and refresh.

### `npx prisma migrate dev` asks for a migration name
Type any name (e.g., `init`) and press Enter.

### Student registered but can't log in ("Please verify your email")
Either:
- Check email inbox (including spam) for the verification link, OR
- Run this SQL to manually verify:
  ```sql
  UPDATE "User" SET "emailVerified" = true WHERE email = 'youremail@example.com';
  ```
  Run via pgAdmin Query Tool or `psql -U postgres -d sports_mgmt`.
