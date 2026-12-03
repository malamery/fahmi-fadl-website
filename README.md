# مركز فهمي فضل — Website and CMS

Website and admin for **مركز فهمي فضل للتجارة العامة** (Seiyun, since 2003), exclusive agent for Al Jawhara Paints. Arabic first (RTL), English ready. Every word, number and link on the site is managed from the admin at `/admin`, including the partner program for painters, contractors and engineering offices.

- Architecture and decisions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Guide for staff (Arabic): [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md)

## Stack

Next.js 16 (App Router) · React 19 · Payload CMS 3 inside the same app · PostgreSQL · Tailwind CSS 4 · Zod · Vitest · Playwright. Hosting target: Vercel + Neon Postgres + Vercel Blob + Resend.

## Run locally

Requires Node 22 and PostgreSQL 15+.

```bash
cp .env.example .env          # fill DATABASE_URL, PAYLOAD_SECRET, IP_HASH_SALT, SEED_ADMIN_*
npm install
npm run dev                   # first run creates the schema (dev only)
npm run seed                  # sample content, interface text, first admin; safe to run again
```

Site: http://localhost:3000 · Admin: http://localhost:3000/admin

## Checks

| Command | What it runs |
|---|---|
| `npm run typecheck` | TypeScript, strict |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run test:unit` | 73 unit and use-case tests, no database |
| `npm run test:int` | 11 partner-program tests against the database in `.env` (they clean up after themselves) |
| `npm run test:e2e` | 52 browser tests, desktop and mobile, with axe accessibility checks (starts `npm run dev` if nothing runs on port 3000) |
| `npm run build` | Production build |

CI (`.github/workflows/ci.yml`) runs all of them on every push and pull request, on a fresh database built from migrations.

## Database changes

Development syncs the schema automatically. Production changes the schema **only** through committed migrations, applied on start:

```bash
npm run payload migrate:create <name>   # after changing collections or globals
npx payload generate:types              # refresh src/payload-types.ts
```

## Deploy (Vercel)

1. Create a Neon Postgres database and a Vercel Blob store; add a Resend API key.
2. Set the variables from `.env.example` in the Vercel project (never commit `.env`).
3. Deploy. Migrations run on start; then sign in to `/admin`, or run the seed once against the production database to load the starting content.
4. `vercel.json` schedules publishing jobs daily; raise the frequency on a paid plan.

## Content rules

- Business facts are never invented. Unknown details (WhatsApp number, lead email, branch details, social links, product data) stay empty until entered in the admin.
- The partner program ships switched off, with sample rules for the business to approve (docs/ARCHITECTURE.md, section 15).
