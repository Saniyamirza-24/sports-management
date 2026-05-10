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

## Quick Start

See **[docs/SETUP.md](docs/SETUP.md)** for the full step-by-step guide.

```bash
# 1. Install dependencies
npm run install:all

# 2. Copy and fill in environment file
copy server\.env.example server\.env

# 3. Run migrations + seed
cd server
npx prisma migrate deploy
npx prisma generate
npm run seed

# 4. Start dev servers
cd ..
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Default Admin Account

| Email | Password |
|-------|----------|
| `admin@sports.local` | `Admin@123` |

## Project Structure

```
sports-management/
├── client/          React frontend
├── server/          Express backend
├── prisma/          Schema, migrations, seed
├── docs/            Setup guide
└── package.json     Root scripts
```

## API Overview

| Resource | Endpoints |
|----------|-----------|
| Auth | register, login, logout, refresh, verify-email, forgot/reset-password |
| Sports | list, get, create, update |
| Events | list, get, create, update, cancel, results, participants, cancellation workflow |
| Registrations | register, cancel, my-registrations, per-event list |
| Users | list, change-role |
