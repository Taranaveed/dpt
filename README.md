# Your Relief Physio (YRP)

**Expert physiotherapy, wherever you are.**

A full-stack physiotherapy platform for **Your Relief Physio** ([@your_reliefphysio](https://www.instagram.com/your_reliefphysio/)). Patients can browse treatment protocols, book consultations, find home-visit physiotherapists on a map, and use AI-powered specialist chatbots. Doctors register, complete profiles, and await admin approval. Admins manage doctor verification.

Built with **Next.js 14**, **TypeScript**, **PostgreSQL**, **Prisma**, **NextAuth**, and **Groq AI**.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Database setup](#database-setup)
- [Seed data](#seed-data)
- [Running the app](#running-the-app)
- [User roles & routes](#user-roles--routes)
- [AI chatbots (Groq)](#ai-chatbots-groq)
- [Optional integrations](#optional-integrations)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Production build](#production-build)

---

## Features

| Area | What it does |
|------|----------------|
| **Homepage** | Marketing hero with 3D AI assistant, specialty pathways, featured content |
| **Patient** | Browse free protocol library, book online/home consultations, physio finder map |
| **AI chatbots** | 7 specialty bots (General, Neuro, MSK, Gynae, Paeds, Sports, Post-op) with history performa + PDF prescriptions |
| **Doctor** | Profile setup, availability, appointments, subscription (Stripe-ready) |
| **Admin** | Approve or reject doctor registrations |
| **Auth** | Email/password signup; role-based access (Patient / Doctor / Admin) |

---

## Tech stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui
- **Database:** PostgreSQL via Prisma 7 + `@prisma/adapter-pg`
- **Auth:** NextAuth.js (credentials)
- **AI:** Groq API (OpenAI-compatible), streaming chat
- **Maps:** Leaflet + OpenStreetMap + Nominatim geocoding (no Google Maps key required)
- **3D:** React Three Fiber (homepage hero robot)
- **PDF:** jsPDF (AI prescription downloads)
- **Payments (optional):** Stripe

---

## Prerequisites

Install before you begin:

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org/) | 20.x or later recommended |
| [npm](https://www.npmjs.com/) | Comes with Node |
| [Git](https://git-scm.com/) | Any recent version |

You also need a free **[Groq API key](https://console.groq.com/keys)** for AI chatbots to work.

---

## Quick start

```bash
# 1. Clone and enter the project
git clone <your-repo-url>
cd dpt

# 2. Install dependencies
npm install

# 3. Create environment file (see section below)
cp .env .env.local   # or create .env from the template below

# 4. Start local PostgreSQL (Prisma Dev)
npm run db:start

# 5. Sync database schema
npx prisma db push

# 6. Seed admin account
npm run db:seed

# 7. Start the dev server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**.

> **Important:** Steps 4–6 must succeed before registration and login will work. If signup says “Could not create account” or “Database is offline”, run `npm run db:start` again.

---

## Environment variables

Create a `.env` file in the project root. **Never commit real secrets to Git.**

```env
# ─── Database ───────────────────────────────────────────────────────────────
# After `npm run db:start`, Prisma prints connection strings — paste them here.
DATABASE_URL="prisma+postgres://localhost:51213/?api_key=..."
DIRECT_DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"

# ─── NextAuth (required) ────────────────────────────────────────────────────
# Generate a secret:  openssl rand -base64 32
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# ─── Groq AI (required for chatbots) ────────────────────────────────────────
# Free key: https://console.groq.com/keys
GROQ_API_KEY="gsk_..."
# Optional override (defaults try llama-3.3-70b-versatile, then fallbacks)
# GROQ_MODEL="llama-3.3-70b-versatile"

# ─── Google OAuth (optional) ────────────────────────────────────────────────
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED="false"

# ─── Stripe (optional — doctor subscriptions) ─────────────────────────────────
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
STRIPE_DOCTOR_STARTER_PRICE_ID=""
STRIPE_DOCTOR_PRO_PRICE_ID=""

# ─── Email (optional) ───────────────────────────────────────────────────────
RESEND_API_KEY=""

# ─── Video calls (optional) ─────────────────────────────────────────────────
DAILY_API_KEY=""

# ─── File storage (optional) ────────────────────────────────────────────────
SUPABASE_URL=""
SUPABASE_ANON_KEY=""
```

| Variable | Required | Purpose |
|----------|----------|---------|
| `DIRECT_DATABASE_URL` | **Yes** | App runtime DB connection |
| `DATABASE_URL` | **Yes** | Prisma CLI / migrations |
| `NEXTAUTH_SECRET` | **Yes** | Session encryption |
| `NEXTAUTH_URL` | **Yes** | Must match your app URL |
| `GROQ_API_KEY` | **Yes** (for AI) | Powers all chatbots |
| Stripe / Google / etc. | No | Enable when you need those features |

---

## Database setup

This project uses **Prisma Dev** for local PostgreSQL (no separate Postgres install required).

### Start the database

```bash
npm run db:start
```

Prisma starts a local Postgres instance and prints updated `DATABASE_URL` / `DIRECT_DATABASE_URL` values. If ports change, update your `.env` and restart the app.

### Stop the database

```bash
npm run db:stop
```

### Apply schema

```bash
npx prisma db push
```

### Open Prisma Studio (visual DB browser)

```bash
npx prisma studio
```

### Production database

For deployment, point `DIRECT_DATABASE_URL` and `DATABASE_URL` at your hosted Postgres (Neon, Supabase, Railway, etc.) and run `npx prisma db push` or your migration workflow against that instance.

---

## Seed data

Creates the platform admin account and removes any old demo doctor emails (`*@yrpphysio.demo` doctors only — admin is kept):

```bash
npm run db:seed
```

**Default admin login:**

| Field | Value |
|-------|-------|
| Email | `admin@yrpphysio.demo` |
| Password | `Admin123!` |
| Dashboard | `/admin/doctors` |

Change this password after first login in production.

Doctors must register at `/auth/register` (choose **I'm a Doctor**), complete their profile, then wait for admin approval before appearing in patient search.

---

## Running the app

| Command | Description |
|---------|-------------|
| `npm run db:start` | Start local PostgreSQL |
| `npm run db:stop` | Stop local PostgreSQL |
| `npm run dev` | Development server → http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | ESLint |
| `npm run db:seed` | Seed admin user |

### Recommended daily workflow

**Terminal 1 — database**

```bash
npm run db:start
```

**Terminal 2 — app**

```bash
npm run dev
```

If you change `.env`, restart `npm run dev`.

---

## User roles & routes

The app requires login for almost all pages. Unauthenticated visitors are redirected to `/auth/register`.

| Role | Register as | After login | Main areas |
|------|-------------|-------------|------------|
| **Patient** | I'm a Patient | `/` (homepage) | `/patient/consult`, `/patient/browse`, `/patient/chat`, `/patient/physio-finder` |
| **Doctor** | I'm a Doctor | `/doctor/profile` | `/doctor/dashboard`, `/doctor/appointments`, `/doctor/subscription` |
| **Admin** | Seeded only | `/admin/dashboard` | `/admin/doctors` (approve/reject) |

### AI chatbot specialties

| Slug | Route |
|------|-------|
| General | `/patient/chat/general` |
| Neurological | `/patient/chat/neuro` |
| Musculoskeletal | `/patient/chat/msk` |
| Gynaecological | `/patient/chat/gynaec` |
| Paediatric | `/patient/chat/paeds` |
| Sports | `/patient/chat/sports` |
| Post-operative | `/patient/chat/postop` |

Hub page: `/patient/chat`

---

## AI chatbots (Groq)

1. Get a key from [console.groq.com/keys](https://console.groq.com/keys).
2. Set `GROQ_API_KEY` in `.env`.
3. Restart the dev server.
4. Go to **AI Chatbots** → pick a specialty → complete the **history performa** → **Get my personalised plan**.

The bot streams a tailored exercise and therapy plan. Substantial responses can be saved as a **PDF prescription**.

If chat fails, check the red error banner in the UI and the terminal for `Groq model ... failed` logs. Common fixes:

- Invalid or expired API key → generate a new key
- Server not restarted after editing `.env`
- Groq rate limits → wait a minute and retry

---

## Optional integrations

| Service | Env vars | Used for |
|---------|----------|----------|
| **Google OAuth** | `GOOGLE_CLIENT_*`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` | Patient Google sign-in |
| **Stripe** | `STRIPE_*` | Doctor subscription billing |
| **Resend** | `RESEND_API_KEY` | Transactional email |
| **Daily.co** | `DAILY_API_KEY` | Online consultation video rooms |
| **Supabase** | `SUPABASE_*` | File storage |

The app builds and runs without these; related features stay disabled until configured.

---

## Project structure

```
dpt/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/                # REST handlers (auth, chat, appointments, admin, stripe)
│   ├── auth/               # Login, register, forgot password
│   ├── patient/            # Patient-facing pages
│   ├── doctor/             # Doctor dashboard & profile
│   ├── admin/              # Admin dashboard & doctor approval
│   └── page.tsx            # Public homepage (auth required)
├── components/             # React components (home, patient, shared, ui)
├── lib/                    # DB, auth, branding, chat prompts, geocoding, stripe
├── prisma/
│   ├── schema.prisma       # Database models
│   └── seed.ts             # Admin seed script
├── public/branding/        # Logo & marketing images
├── middleware.ts           # Auth & role-based route protection
└── .env                    # Local secrets (not committed)
```

---

## Troubleshooting

### “Could not create account” / “Database is offline”

PostgreSQL is not running.

```bash
npm run db:start
npx prisma db push
```

Then retry registration.

### 404 on `/auth/register` or other pages

Clear the Next.js cache and restart:

```bash
# Stop the dev server, then:
Remove-Item -Recurse -Force .next   # PowerShell
# rm -rf .next                      # macOS / Linux

npm run dev
```

### Chatbot not responding

1. Confirm `GROQ_API_KEY` is set in `.env`.
2. Restart `npm run dev`.
3. Check the browser error message in the chat panel.
4. Verify the key at [console.groq.com](https://console.groq.com/).

### `Connection terminated unexpectedly` (Prisma)

- Run `npm run db:start`.
- Ensure `DIRECT_DATABASE_URL` in `.env` matches the URL printed by Prisma Dev.
- Restart the dev server.

### Doctor not visible to patients

Doctors must be **approved by admin** at `/admin/doctors` after completing their profile.

### Port already in use

Run on another port:

```bash
npx next dev -p 3001
```

Update `NEXTAUTH_URL=http://localhost:3001` in `.env`.

---

## Production build

```bash
npm run db:start          # or use hosted Postgres in production
npx prisma db push
npm run db:seed           # first deploy only
npm run build
npm run start
```

Set all production env vars on your host (Vercel, Railway, etc.). Use a strong `NEXTAUTH_SECRET` and a real `NEXTAUTH_URL` matching your domain.

---

## Brand

- **Name:** Your Relief Physio  
- **Instagram:** [@your_reliefphysio](https://www.instagram.com/your_reliefphysio/)  
- **Tagline:** Your Recovery Partner  

Brand constants live in `lib/branding.ts`.

---

## License

Private project — all rights reserved unless otherwise specified.
