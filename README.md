# Sports Management Platform

A full-stack college sports event management system. Students register for events, maintainers manage events and post results, admins control everything.

## Features

- **4 roles** — Admin, Maintainer, Student, Guest
- **Event management** — create, edit, cancel, post results
- **Team registration** — min/max player validation, player roster
- **Waitlist** — auto-waitlist when event is full
- **Who's Playing** — live participant viewer for ongoing events
- **Cancellation workflow** — maintainer requests → admin approves or rejects
- **Sports management** — add/edit sports with rules, images, accordion display
- **Email notifications** — registration confirmation, email verification, password reset
- **JWT auth** — access token in memory, refresh token in httpOnly cookie
- **Session persistence** — survives page refresh via refresh token cookie

## Requirements

| Component | Version | Download |
|-----------|---------|----------|
| **Node.js** | v18+ | https://nodejs.org/en/download |
| **PostgreSQL** | v15+ | https://www.postgresql.org/download/windows/ |
| **npm** | v9+ | Included with Node.js |

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Forms | React Hook Form + Zod |
| HTTP | Axios (with silent token refresh interceptor) |
| Backend | Node.js + Express + TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |
| Auth | JWT (bcryptjs, httpOnly cookie) |
| Email | Nodemailer + Gmail SMTP |

## Quick Start (Fresh Install)

**See [docs/SETUP.md](docs/SETUP.md) for full step-by-step guide.**

### One-Time Setup
```bash
# 1. Create database (in PostgreSQL / pgAdmin or psql)
CREATE DATABASE sports_mgmt;

# 2. Set up environment (copy and fill in server/.env)
copy .env.example server\.env
# Edit server\.env and set DATABASE_URL with your PostgreSQL password

# 3. Install all dependencies
npm install
npm run install:all

# 4. Migrate and seed database
cd server
npx prisma migrate deploy
npx prisma generate
npm run seed
cd ..
```

### Run the App
```bash
# 1. Start PostgreSQL service (Windows — run as Administrator)
net start postgresql-x64-15

# 2. Start both servers
npm run dev
```

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:5000/api**

### Login
- Email: `admin@sports.local`
- Password: `Admin@123`

## Default Admin Account

| Email | Password |
|-------|----------|
| `admin@sports.local` | `Admin@123` |

## Environment File

`server/.env` — copy from `.env.example` at project root and fill in:

```env
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/sports_mgmt
ACCESS_TOKEN_SECRET=<run: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))">
REFRESH_TOKEN_SECRET=<run same command again for a different value>
SMTP_USER=your.gmail@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx   # Gmail App Password (16 chars)
```

## Project Structure

```
sports-management/
├── client/          React frontend (Vite + Tailwind)
├── server/          Express backend (TypeScript)
│   └── .env         Your local config — create from .env.example
├── prisma/          Schema, migrations, seed data
├── docs/            Full setup guide (SETUP.md)
├── .env.example     Environment template (at root)
└── package.json     Root scripts
```

## API Overview

| Resource | Endpoints |
|----------|-----------|
| Auth | register, login, logout, refresh, verify-email, forgot/reset-password |
| Sports | list, get, create (Admin/Maintainer), update (Admin/Maintainer) |
| Events | list, get, create, update, cancel, results, participants, cancellation workflow |
| Registrations | register, cancel, my-registrations, per-event list |
| Users | list, change-role (Admin only) |

## Troubleshooting

**PostgreSQL not running / "Can't reach database server at `localhost:5432`"**
```powershell
# Run as Administrator in PowerShell:
net start postgresql-x64-15
```
Replace `15` with your PostgreSQL version. Or use Services: `Win+R` → `services.msc` → find postgresql service → right-click → **Start**.

**Auth failed / P1000** — PostgreSQL password wrong. Check `DATABASE_URL` in `server/.env`.

**Seed fails with `Cannot find module`** — run `npx prisma generate` from `server/` first, then retry seed.

**Port in use** — run `netstat -ano | findstr :5000` then `taskkill /PID <pid> /F`.

**Page refresh logs out** — server not running. Start it with `npm run dev` and refresh again.

**"Please verify your email"** — check inbox/spam, or run:
```sql
UPDATE "User" SET "emailVerified" = true WHERE email = 'youremail@example.com';
```

**Full setup guide:** See **[docs/SETUP.md](docs/SETUP.md)**
