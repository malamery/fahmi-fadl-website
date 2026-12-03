# Fahmi Fadl Trading Center — Website System Architecture

**Version:** 1.1 · **Date:** 3 December 2026 · adds the partner program, live counts and the test results
**Scope:** Public website + content management system (CMS) for مركز فهمي فضل للتجارة العامة, the exclusive agent for دهانات الجوهرة (Al Jawhara Paints) in Yemen.

---

## 1. Goals and constraints

| # | Goal | How the architecture meets it |
|---|------|-------------------------------|
| G1 | **Every piece of content is editable from an admin panel. Nothing is hard-coded.** | All pages, product families, products, branches/agents, tips, legal pages, navigation, footer, contact details, form labels and microcopy live in the CMS database. Counts (branches, agents, families, years) are computed live from the database and dropped into any text with tokens such as `{branches}`. The code only holds layout and behaviour. |
| G2 | Arabic-first (RTL), English-ready | CMS field-level localization (`ar` default, `en` optional). Routes `/` (Arabic) and `/en/...`. Layout uses logical CSS properties so both directions work from one codebase. |
| G3 | Turn visitors into quote requests | Order list (cart) → 5-step quote form → lead stored in CMS + email alert + WhatsApp handoff. No prices on the site, by design. |
| G4 | Fast on weak mobile networks in Yemen | Static generation with on-demand revalidation, image optimisation, self-hosted fonts, small JS bundles, page weight budget ≤ 200 KB JS on first load. |
| G5 | Accurate, compliant product claims | All technical figures come from the manufacturer's data sheets (uploaded as PDFs in the CMS). Articles carry a review status; unreviewed drafts never reach production. |
| G6 | Low running cost (≈1,000 SAR/yr target from the roadmap) | Managed free/low tiers: Vercel, Neon Postgres, Vercel Blob, Resend. |
| G7 | Ready for the Odoo ERP in the 12-month roadmap | Lead delivery goes through a port (interface) so an Odoo CRM adapter can be added later without touching the UI. |

**Visual baseline:** the approved preview `fahmi-fadl-site-preview (2).html` and the Brand Identity v1.1 design tokens (navy `#121328`, teal `#04B598`, Cairo + Montserrat, 8/12 px radii, light/dark themes).

---

## 2. Functional scope (from the approved preview)

**Public site**
- Home: hero, key stats (founded year, branch, agent and family counts, all computed live from the admin data), product families list, surface finder, network map, "how to order" steps, technicians teaser, latest tips, CTA band.
- Products: 8 product families → family detail (typical uses, products and pack sizes, data sheet download, "add to order list", related families).
- Surface finder ("ماذا تريد أن تدهن؟"): pick a surface → suggested families.
- Paint quantity calculator: area, coats, openings, coverage from the data sheet → litres (no default coverage, by design).
- Branches & agents: filter by city, nearest branch (browser geolocation, never sent to the server), open in maps, copy, share, print list.
- For technicians (للمعلمين والفنيين): specialties, surface-prep checklist, how to read a data sheet, link to the partner program.
- Partner program (برنامج الشركاء, `/partners`): see section 15. Painters, contractors and engineering offices register, earn points, refer customers, order for their projects and redeem rewards from their own account (`/account`).
- Tips: article list and article pages with table of contents and print view.
- About, Agency & brand, Contact (with QR code), Privacy, Disclaimer.
- Quote request: 5 steps (items → project type → city → contact → review), honeypot, privacy note.
- Global: header with mega-menu, command palette search (Ctrl K), theme (light/dark/system), font-size control (A−/A+), floating WhatsApp button, order-list drawer, footer.

**Admin (CMS) at `/admin`**
- Content editing for everything above, with drafts, scheduled publish, version history and live preview.
- Leads inbox: quote requests (public, partner orders and partner referrals) with status workflow, assignment to a branch, internal notes.
- Partner program: partners, points ledger, rewards, reward requests, receipts, and one settings screen for every rule (section 15).
- Media library (images, PDFs) with alt text and focal point.
- Users and roles.

**Out of scope (v1):** online payments, retail customer accounts (only partners have accounts), public price lists, inventory sync (planned with Odoo).

---

## 3. Technology choices

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 16 (App Router, `src/proxy.ts` for routing and headers), React 19, TypeScript (strict)** | Server Components, static generation + on-demand revalidation, the preview was already built on Next.js. |
| CMS | **Payload CMS 3** (runs inside the same Next.js app) | Open source, self-owned data, full admin UI, field-level localization, drafts/versions, live preview, access control, hooks, typed Local API (no HTTP hop). One deployable, one codebase. |
| Database | **PostgreSQL** (Neon serverless) via `@payloadcms/db-postgres` | Relational integrity, migrations, branching for preview environments. |
| Media storage | **Vercel Blob** via `@payloadcms/storage-vercel-blob` | Serverless filesystems are read-only; Blob is CDN-backed. (S3/R2 adapter is a drop-in swap.) |
| Styling | **Tailwind CSS v4** with brand tokens as CSS variables | Matches the preview; logical properties (`ms-`, `pe-`) for RTL. |
| Validation | **Zod** | One schema shared by client form, server action and tests. |
| Email | **Resend** (adapter) | Lead notifications; swappable through the `Notifier` port. |
| Testing | **Vitest** (unit + integration against Postgres), **Playwright** (end-to-end, desktop and mobile, a11y with axe) | |
| CI/CD | **GitHub Actions** + Vercel Git integration | Lint, typecheck, tests, migrations on every PR; preview deployment per branch. |

---

## 4. System context

```mermaid
flowchart LR
  V[Visitor<br/>mobile / desktop] -->|HTTPS| CDN[Vercel Edge / CDN]
  E[Editors & sales staff] -->|/admin| CDN
  CDN --> APP[Next.js app<br/>public site + Payload admin + API]
  APP -->|SQL| DB[(Neon Postgres)]
  APP -->|uploads| BLOB[(Vercel Blob<br/>images & data sheets)]
  APP -->|lead alert| MAIL[Resend email]
  V -.->|wa.me deep link| WA[WhatsApp Business]
  V -.->|maps link| MAPS[Google Maps]
  APP -.->|future adapter| ODOO[Odoo ERP / CRM]
```

---

## 5. Application architecture

The codebase follows a **layered (clean) architecture** with dependencies pointing inward. Domain logic has no knowledge of Next.js, React or Payload, so it is unit-testable and portable.

```mermaid
flowchart TB
  subgraph Presentation
    RSC[Server Components / pages]
    CC[Client components<br/>order list, calculator, finder, quote wizard]
    SA[Server Actions / Route handlers]
  end
  subgraph Application
    UC[Use cases<br/>submitQuoteRequest, registerTechnician, getNearestLocation]
  end
  subgraph Domain
    D[Entities & pure logic<br/>calculator, finder rules, quote schema, phone normalisation]
  end
  subgraph Infrastructure
    REPO[Content repositories<br/>Payload Local API]
    NOTIF[Notifier adapters<br/>Resend, (Odoo later)]
    RL[Rate limiter]
  end
  RSC --> REPO
  CC --> SA --> UC --> D
  UC -->|ports| REPO
  UC -->|ports| NOTIF
  UC -->|ports| RL
```

**Rules**
1. `src/domain` imports nothing outside itself.
2. `src/application` depends only on `domain` and on **port interfaces** it defines (`LeadRepository`, `Notifier`, `RateLimiter`).
3. `src/infrastructure` implements those ports (Payload, Resend, DB-backed rate limiter).
4. UI never calls Payload directly; it goes through `src/infrastructure/content/*` query functions that return typed view models and are cached by tag.
5. Wiring happens in one composition root (`src/infrastructure/container.ts`).

### 5.1 Repository layout

```
fahmi-fadl-website/
├─ docs/ARCHITECTURE.md, docs/ADMIN-GUIDE.md
├─ src/
│  ├─ app/
│  │  ├─ (frontend)/[[...locale]]-style routes: /, /products, /products/[slug], /branches,
│  │  │   /technicians, /tips, /tips/[slug], /quote, /contact, /[slug] (CMS pages)
│  │  ├─ (payload)/admin, (payload)/api  ← generated by Payload
│  │  ├─ sitemap.ts, robots.ts, manifest.ts
│  ├─ cms/
│  │  ├─ collections/  Pages, ProductFamilies, Products, Surfaces, Locations, Articles,
│  │  │                QuoteRequests, TechnicianRegistrations, Media, Documents, Users
│  │  ├─ globals/      SiteSettings, Header, Footer, UiStrings, QuoteForm
│  │  ├─ blocks/       Hero, Stats, FamiliesList, Finder, NetworkMap, Steps, CTA, RichText, FAQ, …
│  │  ├─ access/       role-based access functions
│  │  └─ hooks/        revalidation, slug generation, lead notifications
│  ├─ domain/          calculator.ts, finder.ts, quote.ts (zod), phone.ts, location.ts
│  ├─ application/     submit-quote.ts, register-technician.ts, ports.ts
│  ├─ infrastructure/  content/ (queries), notifier/, rate-limit/, container.ts
│  ├─ components/      ui/ (Button, Card, Field…), layout/ (Header, Footer…), blocks/ (renderers)
│  ├─ i18n/            locale config, direction helpers, number formatting
│  ├─ styles/          globals.css, tokens.css (from FF_Tokens.css)
│  └─ payload.config.ts
├─ src/migrations/     Payload SQL migrations (committed)
├─ seed/               idempotent seed with the preview's real content
├─ tests/unit, tests/e2e
└─ .github/workflows/ci.yml
```

---

## 6. Content model

All text fields marked *(L)* are localized (ar/en).

### Collections

| Collection | Key fields | Notes |
|---|---|---|
| **Pages** | title (L), slug, layout: blocks[] (L), SEO (L), status | Home, About, Agency, Privacy, Disclaimer and any new page are built from blocks. |
| **ProductFamilies** | name (L), slug, order, icon, summary (L), description (rich text, L), typicalSurfaces → Surfaces, image, relatedFamilies, SEO | The 8 Al Jawhara families. |
| **Products** | name (L), family → ProductFamilies, code, packSizes[] (size, unit), finishes, dataSheet → Documents, image, availability note (L), active | Items and pack sizes per family. No prices. |
| **Surfaces** | label (L), icon, order, suggestedFamilies → ProductFamilies, hint (L) | Drives the "What do you want to paint?" finder. |
| **Locations** | name (L), type (hq / branch / agent / upcoming), city (L), address (L), phones[], whatsapp, geo (lat/lng), mapsUrl, openingHours[] (L), notes (L), order, published | Branches & agents page, network map, footer, JSON-LD LocalBusiness. |
| **Articles** | title (L), slug, excerpt (L), body (rich text with headings → TOC, L), cover, readingTime (auto), reviewStatus (draft / under review / approved), audience (public / technicians), SEO | Only `approved` articles are published. |
| **Documents** | file (PDF), title (L), kind (data sheet / certificate / agency letter), product links | Stored in Blob. |
| **Media** | image, alt (L), caption (L), focal point, auto-generated sizes | |
| **QuoteRequests** | reference (e.g. `Q-2026-00042`), items[] (family, product, qty note), projectType, city, location → Locations, name, phone, email, preferredChannel, notes, status (new / contacted / quoted / won / lost / spam), assignedTo → Users, internalNotes, source page, consent timestamp | Created by the site only; readable by sales roles. |
| **Partners** (auth) | type (painter / contractor / engineering office), company details, name, mobile (sign-in), city, branch, specialties, status (pending / active / suspended), member code `FF-XXXXXX`, cached balance, lifetime, pending and held points, tier, invited by | Replaces the earlier technician registrations. Sign-in is by mobile number; see section 15. |
| **PointsTransactions** | reference `P-…`, partner, kind (purchase, signup, referral, customer_referral, bonus, adjustment, redemption, reversal), status, points, invoice no./date/amount/litres, branch, receipt, linked quote or redemption, reviewed by/at | The ledger. Approved and rejected entries are final; corrections are new reversal entries. |
| **Rewards** | name (L), points cost, stock, minimum tier, image, active | |
| **Redemptions** | reference `R-…`, partner, reward, pickup branch, status (requested / approved / ready / fulfilled / rejected / cancelled) | Approval deducts points and stock; cancelling after approval refunds both. |
| **PartnerFiles** | private file (receipt, registry, other), owner | Stored privately; readable only by staff and the owner. |
| **Users** | name, email, role (admin / editor / sales), locations | Payload auth for the admin. |

### Globals (singletons)

| Global | Contents |
|---|---|
| **SiteSettings** | Company name (L), tagline (L), founded year, HQ address (L), main phone, WhatsApp number + default message (L), email, social links, commercial registry no., stats block values, default SEO/OG image, analytics toggle. |
| **Header** | Navigation items (L), mega-menu source, CTA label & link. |
| **Footer** | Link groups (L), legal text (L). |
| **Interface text** (`ui-<group>`, one global per group) | Every interface label and message (L). Split per group because Postgres limits one query to 100 function arguments; each group stays under 95 keys (a unit test enforces it). |
| **Partner program settings** (`loyalty-settings`) | On/off switch, wording, partner types, and all rules (section 15). Rules are admin-only. |
| **QuoteForm** | Step titles (L), project types (L), city list source, success message (L), notification recipients. |

---

## 7. Key flows

### 7.1 Publishing content

```mermaid
sequenceDiagram
  participant Ed as Editor
  participant CMS as Payload admin
  participant DB as Postgres
  participant Next as Next.js cache
  Ed->>CMS: Edit & save draft
  CMS->>DB: Store version (draft)
  Ed->>CMS: Live preview (draft mode)
  Ed->>CMS: Publish
  CMS->>DB: Store published version
  CMS->>Next: afterChange hook → revalidateTag("families", "family:slug")
  Next-->>Ed: Next visitor gets the fresh static page
```

Pages are statically generated and cached by **tag**; a publish invalidates only the affected tags, so changes appear within seconds without a rebuild.

### 7.2 Quote request

```mermaid
sequenceDiagram
  participant U as Visitor
  participant W as Quote wizard (client)
  participant SA as Server Action
  participant UC as submitQuoteRequest
  participant DB as QuoteRequests
  participant N as Notifier
  U->>W: Order list + 5 steps
  W->>SA: FormData
  SA->>UC: parsed input
  UC->>UC: Zod validation, honeypot, rate limit (5/h per IP hash)
  UC->>DB: create (status = new, reference no.)
  UC->>N: email to sales (+ branch email if set)
  UC-->>W: reference no. + prefilled WhatsApp link
  W-->>U: Success screen, order list cleared
```

If email fails, the lead is still saved and flagged; a failed notification never loses a lead.

---

## 8. Localization and RTL

- Payload `localization: { locales: ['ar', 'en'], defaultLocale: 'ar', fallback: true }`.
- URL strategy: Arabic at `/` (no prefix), English at `/en/...`. `<html lang dir>` set per locale; `hreflang` alternates in metadata.
- English launches hidden behind a `SiteSettings.englishEnabled` switch until content is ready.
- Numerals: Western digits on the site (as in the approved preview); a setting allows Arabic-Indic digits later through a single `formatNumber()` helper.
- Fonts: Cairo (Arabic) and Montserrat (Latin) self-hosted with `next/font`, `display: swap`, subset.

---

## 9. Security

| Area | Control |
|---|---|
| Admin access | Payload auth, strong password policy, login rate limiting, account lockout; optional 2FA plugin. Admin on the same domain under `/admin`, `noindex`. |
| Authorisation | Role-based access per collection/field: **admin** (all), **editor** (content only, no leads), **sales** (leads only, scoped to their locations). |
| Public forms | Server-side Zod validation, honeypot, per-IP-hash rate limiting, length limits, no HTML accepted. |
| Headers | CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (geolocation=self). |
| Secrets | Only in Vercel environment variables; `.env.example` documents names, never values. |
| Personal data | Leads store only what the visitor enters. Retention: auto-flag after 24 months for deletion. IPs are stored hashed. Privacy page is CMS-managed. |
| Uploads | MIME and size limits (images ≤ 5 MB, PDFs ≤ 15 MB), SVG uploads disabled for non-admins. |
| Dependencies | Dependabot, `npm audit` in CI, pinned versions. |

---

## 10. Performance, SEO and accessibility

- **Rendering:** static + on-demand ISR for all public pages; quote wizard and calculator are small client islands.
- **Budgets:** LCP < 2.5 s on 4G, CLS < 0.1, first-load JS ≤ 200 KB.
- **Images:** `next/image`, AVIF/WebP, sizes from CMS focal point.
- **SEO:** per-document SEO fields, generated `sitemap.xml` and `robots.txt`, canonical URLs, Open Graph images, JSON-LD (`Organization`, `LocalBusiness` per location, `Product` group per family without price, `Article`, `BreadcrumbList`).
- **Accessibility (WCAG 2.2 AA):** skip link, focus rings in brand teal, 44 px targets, form errors announced, font-size control, light/dark/system theme, reduced motion respected, automated axe checks in CI.

---

## 11. Infrastructure and environments

| Environment | Branch | Database | URL |
|---|---|---|---|
| Local | any | Docker Postgres or Neon dev branch | `localhost:3000` |
| Preview | every PR | Neon branch per PR | Vercel preview URL |
| Production | `main` | Neon main | `fahmifadl.com` (domain from the roadmap) |

- **Migrations:** `payload migrate:create` in development; `payload migrate` runs in CI before deploy. No schema push in production.
- **Backups:** Neon point-in-time restore (7 days on free tier) + weekly logical dump via GitHub Action to private storage.
- **Monitoring:** Vercel Web Analytics (cookieless, matches the privacy page), Vercel logs; optional Sentry.
- **Environment variables:** see `.env.example` (`DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, `IP_HASH_SALT`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM_*`, `LEADS_NOTIFY_TO`, `CRON_SECRET`).
- **Scheduled publishing:** Vercel Cron calls `/api/payload-jobs/run` daily (`vercel.json`); raise the frequency on a paid plan.

### CI pipeline (GitHub Actions)
1. Install (npm ci, cached) → 2. Lint (ESLint) → 3. Typecheck (`tsc --noEmit`, Payload types generated) → 4. Unit tests (Vitest) → 5. Build → 6. E2E smoke + axe (Playwright, against a seeded Postgres service container).

---

## 12. Testing strategy and current results (3 Dec 2026)

| Level | What | Tool | Result |
|---|---|---|---|
| Unit (73) | Calculator, numbers (Arabic digits), phone, search, geo, link safety, live tokens, quote schema, interface text, loyalty rules (points, tiers, balances, rewards, member codes, schemas), use cases with fakes (sign-up, sign-in without account enumeration, claims and receipt sniffing, rewards, orders, referrals, rate limits) | Vitest | all pass |
| Integration (11) | The partner program against a real Postgres: registration, sign-in formats, welcome bonus once, claims and duplicate invoices, final entries, invite bonus, orders won → points, customer referrals and link attribution window, reward hold/approve/cancel with stock, bulk approval, access control as a partner | Vitest | all pass |
| End-to-end (52) | Every public page on desktop and mobile (RTL, one h1, no console errors), API access checks, account area while the program is off, quote wizard validation, navigation | Playwright | all pass |
| Accessibility | axe WCAG 2.1 AA on key pages and the 404 | @axe-core/playwright | no serious or critical issues |
| Build | `next build` with type checking | Next.js | passes |

Run them with `npm run test:unit`, `npm run test:int`, `npm run test:e2e`; CI runs all of them on every push (`.github/workflows/ci.yml`).

---

## 13. Future integration: Odoo ERP

The roadmap plans Odoo (sales, inventory, CRM). The `Notifier`/`LeadRepository` ports let us add an `OdooLeadAdapter` that pushes each quote request to Odoo CRM via XML-RPC/JSON-RPC, and later a scheduled job that syncs product availability from Odoo into the `Products` collection. No UI changes are needed.

---

## 14. Decisions pending from the business

1. WhatsApp number (international format) and the email that receives quote requests.
2. Branch and agent details: addresses, phones, opening hours, map pins.
3. Official email and social media accounts.
4. Approved product list, pack sizes and data sheets from the manufacturer.
5. Permission and files for the Al Jawhara logo and the agency document/certificates.
6. Domain registration (`fahmifadl.com`) and who owns the Vercel/Neon accounts.
7. Partner program: approve or change the sample rules, rewards and terms, then switch the program on.

All of these are entered through the admin; none of them blocks development.


---

## 15. Partner program (برنامج الشركاء)

### 15.1 Who and what
Painters/technicians, contractors and engineering offices register on `/partners`. Staff approve them in the admin. Active partners earn points and spend them on rewards. Each partner has a member code (`FF-XXXXXX`, no ambiguous letters) shown as a QR code to read out at the counter.

Ways to earn (all amounts and switches are in **Partner program settings**):
- **Purchases**: points per amount or per litre, recorded by staff at the counter, or added by the partner as an invoice claim that staff review (claim window in days, optional receipt photo).
- **Welcome bonus** when the account is approved (can differ per partner type).
- **Partner invite bonus** when an invited partner makes their first approved purchase.
- **Customer referrals**: a partner sends a customer by form or by their link (`/quote?p=FF-XXXXXX`). When staff mark that quote request **Won** and enter the sale, the partner earns a share of the sale points or a fixed amount. Link credit lasts a set number of days; the first partner keeps the credit; self-referral is refused.
- **Own project orders** from the account: when won, they earn normal purchase points.
- **Tiers** by lifetime points, each with a multiplier and perks; partner types can also have a multiplier.

### 15.2 Ledger rules
- The ledger (`points-transactions`) is the only source of truth. Partner balances are cached totals, recomputed after each change while the partner row is locked (`SELECT … FOR NO KEY UPDATE`), so simultaneous approvals cannot leave a wrong balance.
- Approved and rejected entries cannot be edited; corrections are reversal entries. Rule changes apply to new entries only.
- Duplicate invoice numbers per branch are refused. Reward requests hold points until approved; approval deducts points and stock; cancelling refunds them.

### 15.3 Security
- Partners are a separate auth collection with their own httpOnly cookie (`__Host-ff-partner` in production). Staff checks require the `users` collection, so a partner token can never pass a staff check. Partners have no admin panel access.
- Sign-in by mobile number in any format (`+967…`, `00967…`, `07…`), lockout after 5 failures, the same message for unknown number and wrong password, rate limits on sign-up, sign-in, claims, rewards, orders and referrals.
- Receipts are checked by their bytes (JPEG, PNG, WebP, PDF only, ≤ 6 MB) and stored privately.
- Every account page checks sign-in itself (pages and layouts render in parallel).
- Links typed in the CMS are restricted to site paths, `#`, `http(s)`, `mailto:` and `tel:` in the admin and again when rendered.

### 15.4 Launch state
The program ships **switched off**, with sample rules for review: 1 point per 10 SAR, welcome 100, invite 200, customer referral 50 % within 30 days, claim window 30 days, tiers Bronze 0 / Silver 1,000 (×1.1) / Gold 5,000 (×1.25), and four sample rewards. While off, `/partners` shows a pre-launch note and the sign-up form (sign-ups are collected and wait for approval) and `/account` sends visitors to the sign-up form. Staff can preview everything in draft mode.
