# Vala Waterproofing: Corporate Website & CMS

Corporate website, lead-management backend and admin CMS for **Vala Waterproofing**, a Mumbai-based waterproofing and roofing contractor.

- **Public site:** Home, About, Services (+ 9 service pages), Projects (filterable portfolio + case studies), Industries, Why Choose Us, Contact, Privacy Policy, custom 404.
- **Admin (`/admin`):** enquiries (status, notes, search, filters, CSV export), services, projects & categories, testimonials, media library (Cloudinary), website content, SEO overrides, users & roles, account security.

---

## Contents

1. [Tech stack](#tech-stack)
2. [Architecture](#architecture)
3. [Local development](#local-development)
4. [Environment variables](#environment-variables)
5. [Deploying to Vercel](#deploying-to-vercel)
6. [Admin guide](#admin-guide)
7. [Testing](#testing)
8. [Security](#security)
9. [Content to confirm before launch](#content-to-confirm-before-launch)

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React Server Components, Server Actions), TypeScript |
| Styling | Tailwind CSS v4, design tokens in `src/app/globals.css`; Manrope + Inter via `next/font` |
| Motion | CSS for the hero entrance and scroll reveal; Framer Motion only for menus, lightbox and the portfolio filter |
| Icons | lucide-react (+ inline brand SVGs) |
| Data | PostgreSQL + Prisma 6, Zod validation |
| Auth | bcrypt password hashes + signed JWT (HS256, `jose`) in an httpOnly cookie, revalidated against the DB on every request |
| Email | Resend (staff notification + customer acknowledgement) |
| Media | Cloudinary uploads, `next/image` optimisation (AVIF/WebP) |
| Hosting | Vercel + managed PostgreSQL (Neon / Supabase / Vercel Postgres) |

## Architecture

```
src/
  app/
    (site)/              Public pages (static + ISR, revalidate 1h)
    admin/(auth)/login   Sign-in
    admin/(panel)/       Protected CMS (dynamic, per-section server actions)
    api/enquiries        JSON endpoint (same pipeline as the contact form)
    actions/enquiry.ts   Contact-form server action
    sitemap.ts robots.ts opengraph-image.tsx icon.svg not-found.tsx
  components/
    layout/ ui/ sections/ forms/ admin/
  lib/
    content/
      seed-data.ts       Verified baseline content (single source of truth)
      repository.ts      Read layer: DB first, falls back to seed-data
      settings.ts        Zod schemas for editable site settings
    auth/                token (edge-safe), session, password
    validation/          enquiry + admin form schemas
    enquiries.ts         Spam → validate → rate-limit → persist → email
    email.ts cloudinary.ts rate-limit.ts seo.ts env.ts db.ts logger.ts
  middleware.ts          Admin session + route-role gate
prisma/
  schema.prisma  migrations/  seed.ts
scripts/local-postgres.ts   Zero-install local Postgres (PGlite)
tests/unit  tests/integration
```

**Key design decisions**

- **Resilient content layer.** Every public query goes through `repository.ts`. If `DATABASE_URL` is missing or the DB errors, the site serves the verified baseline from `seed-data.ts`, so a database outage never takes the public site down. The same file seeds the DB, so there is one source of truth.
- **Settings are code-defaults + DB overrides.** Company/contact/homepage/about copy has typed defaults in code; the admin stores only overrides in `SiteSetting` (JSON, validated by Zod on write *and* read).
- **Cache invalidation.** Public pages are statically generated with hourly ISR; every admin mutation calls `revalidatePath("/", "layout")`, so edits go live immediately.
- **Honest imagery.** `MediaAsset.isRepresentative` marks stock/third-party images. They always render with a visible *"Representative image"* label. Vala's own site-work projects use only real photographs (enforced by a unit test). Client projects currently use licensed Unsplash imagery with an on-page notice that the photos are illustrative ([docs/IMAGE-CREDITS.md](docs/IMAGE-CREDITS.md)).
- **Portfolio.** Projects can have several categories and an optional client. The Projects page uses an editorial grid (`src/lib/editorial-layout.ts`: rows of large+small / three-up / small+large, with short final rows evened out). Filters only show categories that have published projects. The homepage shows featured *client* projects under "Trusted Project Experience" and featured own-photo projects under "Work from our sites".

### Database schema (summary)

`AdminUser` (role enum OWNER/ADMIN/EDITOR, lockout, token version) · `MediaAsset` (incl. `isRepresentative`, licence `credit`) · `Service` ↔ `ServiceImage` · `Client` (name, slug, logo → MediaAsset, website, description) · `ProjectCategory` ↔ `ProjectCategoryRelation` ↔ `Project` (many-to-many) · `Industry` (↔ services) · `Project` (→ optional `Client`) ↔ `ProjectImage` (↔ services) · `Enquiry` (status enum, hashed IP) ↔ `EnquiryNote` · `Testimonial` · `SiteSetting` (key → JSON) · `SeoSetting` (path overrides). Roles are an enum rather than a table: three fixed roles don't justify a join.

## Local development

Requirements: Node.js ≥ 20.11.

```bash
npm install

# 1. Database. Either use any Postgres, or the zero-install local one:
npm run db:local            # PGlite on 127.0.0.1:5433 (keep running in its own terminal)

# 2. Configure
cp .env.example .env.local  # set DATABASE_URL and AUTH_SECRET (see below)

# 3. Schema + content + first owner account
npm run db:deploy
SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='A-strong-Passw0rd' npm run db:seed

# 4. Run
npm run dev                 # http://localhost:3000, admin at /admin
```

> **OneDrive note:** if the project lives in a OneDrive folder, OneDrive can turn files in `.next`
> into cloud placeholders, which makes Next.js fail with `EINVAL: invalid argument, readlink …\.next\server\chunks`.
> `npm run dev` / `npm run build` now detect this and clear the cache automatically (`scripts/clean-next.mjs`).
> The permanent fix is to keep the project outside OneDrive (e.g. `C:\dev\vala-website`).
>
> **Admin note:** never add a `loading.tsx` under `src/app/admin/`; it leaves admin saves stuck on "Saving…" in production (a unit test guards this). OneDrive restored it once after it was deleted.
>
> **PGlite note:** it serves one connection at a time and shares one session, so use
> `?connection_limit=1&sslmode=disable&pgbouncer=true` in `DATABASE_URL`. Use a real
> Postgres if you need `next build` to read from the DB (build workers run in parallel).

The public site also runs with **no database at all**; it then serves the built-in verified content, and `/admin` is disabled.

## Environment variables

All documented in [`.env.example`](.env.example). Validated at startup in `src/lib/env.ts`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical base URL (sitemap, OG, email links) |
| `DATABASE_URL` | for admin/leads | PostgreSQL connection (use the **pooled** URL on Neon/Supabase) |
| `AUTH_SECRET` | for admin | ≥ 32 random chars. Signs sessions, salts IP hashes |
| `RESEND_API_KEY`, `EMAIL_FROM` | for email | Resend key; `EMAIL_FROM` domain must be verified in Resend |
| `ENQUIRY_NOTIFY_EMAIL` | for email | Comma-separated staff inboxes for new-lead alerts |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | Admin image uploads |
| `CLOUDINARY_FOLDER` | no | Root folder (default `vala-waterproofing`) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | seed only | Creates the first OWNER on `npm run db:seed` |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

If email isn't configured, enquiries are still saved to the database (and the admin dashboard shows a warning). If **neither** DB nor email works, the form tells the visitor to call/WhatsApp, so a lead is never silently lost.

## Deploying to Vercel

1. **Create a managed Postgres** (Neon recommended: free tier, Mumbai region `ap-south-1`). Copy the pooled connection string.
2. **Import the project** into Vercel (Framework: Next.js). The `vercel-build` script runs `prisma generate && prisma migrate deploy && next build`, so migrations apply on every deploy.
3. **Set environment variables** (Production + Preview) from the table above. Set `NEXT_PUBLIC_SITE_URL` to the final domain.
4. **Deploy.**
5. **Seed once** from your machine against the production DB:
   ```bash
   DATABASE_URL="<prod url>" SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... npm run db:seed
   ```
   Then remove the `SEED_ADMIN_*` values. The seed is idempotent and never overwrites admin edits.
6. **Resend:** verify the sending domain (SPF/DKIM DNS records), then send a test enquiry.
7. **Domain:** add it in Vercel → Domains; HTTPS is automatic. Submit `https://<domain>/sitemap.xml` in Google Search Console and create/verify a Google Business Profile for local SEO.

## Admin guide

| Role | Can do |
| --- | --- |
| **Editor** | Services, projects, categories, testimonials, media |
| **Admin** | + enquiries (view/notes/status/export/delete), website content, SEO, deleting content |
| **Owner** | + user management (create, role, deactivate, reset password) |

- **Enquiries:** statuses *New → Contacted → In progress → Converted / Closed*; internal notes are timestamped with the author. Search covers name, phone, email, location and message; filter by status, service and date; *Export CSV* respects current filters.
- **Services / projects:** unpublished items are hidden from the site, sitemap and navigation. Images are picked from the media library in display order. Each project needs at least one category, and can be linked to a client. *Featured* client projects appear on the homepage.
- **Project details & video:** each project can have *Work executed*, *Purpose* and a *Project video* (shown as "Project Work in Action" with controls; never autoplays). Put MP4 files (H.264, ideally ≤720p with `-movflags +faststart`) in `public/videos/`, or paste an https link such as a Cloudinary video URL, and pick a poster frame from Media.
- **Service videos:** each service can have up to four videos (Admin → Services → *Service videos*), shown in slot order in a "Work in Action" section, each with its own heading and description (e.g. Mangalore: 1 "Roof Cleaning & Preparation", 2 "Completed Waterproofing Work"). Each plays silently only when scrolled into view, one at a time, and nothing downloads before then.
- **Retired services** (APP Membrane, Roof Leakage, Bathroom) redirect permanently (`src/lib/content/retired-services.ts`); `npm run db:seed` unpublishes them in an existing database.
- **Work items:** a project can list several distinct pieces of work (title, category, work executed, description, optional photo), shown in order under "Work carried out at this project". Tick *Highlight* to show an item as a highlighted sub-item of the one above (e.g. Brickbat Coba under Terrace Waterproofing). The video section title can be customised per project.
- **Clients:** add/edit companies, website and logo (upload the company's **actual** logo in Media first; without one, the name is typeset). Deleting a client keeps its projects but removes the company name from them.
- **Media:** upload up to 10 images at once (JPEG/PNG/WebP/AVIF, ≤10 MB; file type verified by magic bytes; EXIF/GPS stripped). Tick *Stock / third-party* for anything that isn't Vala's own photo. In-use images can't be deleted.
- **Website content:** company, contact details, social links, homepage, about, why-choose-us and process copy. Lists use one item per line; value lists use `Title | Description`.
- **Testimonials:** only genuine feedback, with a private verification note. The section is hidden on the site until one is published.

## Testing

```bash
npm run typecheck && npm run lint
npm test                                   # unit tests
TEST_DATABASE_URL="<migrated+seeded db>" npm test   # + DB integration tests
```

- **Unit (47):** enquiry validation & sanitisation, spam heuristics, admin form schemas (incl. clients/categories), JWT signing/tamper/expiry, password policy, rate limiter, IP hashing, settings merge, editorial grid layout, content integrity (images exist, unique slugs, valid references, stock imagery always flagged and credited, no stock images in own-photo projects, client projects carry no invented details or partnership wording, no fabricated testimonials).
- **Integration (4):** the full enquiry pipeline against Postgres: persistence with service snapshot and hashed IP, field errors, honeypot drop, DB-backed rate limit.

Also verified manually against a production build: all routes, the contact pipeline and API (validation, spam, cross-origin rejection, rate limiting), real login (incl. no-JS), every admin page, status/notes/content/service/testimonial edits going live, unpublish → 404, editor role restrictions, session revocation on deactivation and logout, CSV export, XSS escaping, no horizontal overflow at 390px, and Lighthouse on 7 pages (local production build: Performance 90–100, Accessibility/Best Practices/SEO 100 on mobile and desktop). Re-run Lighthouse on the live domain after launch.

## Security

- Admin: middleware session gate + per-route role gate; every page and server action re-checks the user, role, active flag and token version in the DB. Next.js server actions enforce same-origin.
- Passwords: bcrypt (cost 12), strength policy, 5-attempt lockout for 15 minutes, per-IP login throttling, constant-time-ish unknown-user path.
- Sessions: httpOnly, `Secure` (production), `SameSite=Lax`, 8 h expiry; *Sign out everywhere*; password changes and role changes revoke other sessions.
- Enquiries: Zod validation + control-character stripping, honeypot + minimum fill time, in-memory and DB rate limits, raw IPs never stored (salted SHA-256), HTML-escaped emails, CSV formula-injection guard.
- Headers: HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`; `/admin` is `noindex`. No secrets reach client bundles (`server-only` guards).

## Content to confirm before launch

Everything published is taken from the previous Vala website or neutrally describes those services. These items need Vala's confirmation (all editable in the admin):

1. **Hero/crew photographs:** two site photos (`tile-roof-installation-crew.jpg`, `membrane-underlay-before-tiling.jpg`) show workers in shirts branded **"SAVANI"**. Confirm these are Vala's own projects (e.g. a partner crew) or replace them. They are kept off the homepage hero for now.
2. **Representative images:** 21 images from the old site appear to be stock/web images. They are labelled on the site, but **their licences are unknown**; replace them with Vala's own photos or licensed stock before launch.
3. **Experience claims:** "Waterproofing at Wankhede Stadium" (confirmed by Vala; published as a waterproofing experience project without a client company. No genuine Wankhede photograph yet), "Projects in Goregaon", "Amazon godown (warehouse) projects". Confirm the last two, and get permission before naming Amazon. Their draft case studies are seeded **unpublished** in Admin → Projects. Add Wankhede Stadium's scope and real photographs when available.
4. **Client projects (Kalpataru, Painterior):** published with only the supplied wording and scope. Before launch: (a) confirm Vala has permission to name each company; (b) for Kalpataru, confirm the exact contracting entity. The wording says "associated with Kalpataru" and implies no partnership with Kalpataru Group; (c) upload real project photographs and the companies' actual logos when available; (d) add location, completion date and verified technical details in Admin → Projects. The "Structural Repairs" category exists but stays hidden from the filter until a project uses it.
5. **Vision, mission, safety commitment:** proposed wording (marked DRAFT in `seed-data.ts`). Edit in Admin → Website content → About.
6. **Business email:** `keval50582@gmail.com` is a personal Gmail address; a domain address (e.g. `info@valawaterproofing.com`) looks more established.
7. **Social links:** only a personal LinkedIn profile was available; the old site's Facebook/Instagram/YouTube links pointed to the platforms' home pages and were dropped. Add company profiles in Admin → Website content → Social.
8. **Logo:** an interim wordmark was created (`src/components/layout/Logo.tsx`, `src/app/icon.svg`, `public/brand/vala-mark.png`). Replace with the official logo if one exists.
9. **Office hours, project locations, years, sectors, client names:** left blank; add verified values per project.
10. **Not included because unverified:** years in business, project counts and other statistics, certifications, team members, structural repair / podium / facade / expansion-joint services, and testimonials. Add any of these through the admin once confirmed.
11. **Privacy policy:** a general template; have it reviewed against India's DPDP Act 2023.
12. **Coating services (added 2026-12-07):** the photos for Residential Coating, Epoxy Coating, Pidilite Coating Solutions, Thermal Coating and Damp Proofing came from `src/image/chamical work` (plus `damproof.jpg` / `damproof1.jpg`). Several look web-sourced, so they are labelled "Representative image". If they are Vala's own site photos, switch them from `ref()` to `site()` in `seed-data.ts` (or untick "representative" in Admin → Media). These services have no "Working method" steps because none were supplied; add verified steps in the admin and the section appears. "Heat Proofing / Thermal Coating" was removed on Vala's instruction; its URL redirects to Thermal Coating. Thermal Coating's cover is a Vala-supplied photo of a torch-applied bitumen roll (`thermal-coating-torch-applied-roll.jpg`), labelled representative.
13. **Products & Brands We Use (Sika, Asian Paints Damp Proof, Dr. Fixit Raincoat, Sunanda):** shown as typeset names because no logos exist in the project. Edit the list in `productBrands` (`seed-data.ts`). Use official logos only with the brand owners' permission.
14. **Civil, Construction & Renovation (added 2026-12-07):** five services using Vala's wording and "Work includes" lists (new optional `scope` field, migration `20261207120000_service_scope`). No real photographs exist yet except the Kalpataru paver photo (Tiles & Flooring). Painting and Terrace & Floor Renovation use licensed Unsplash photos labelled illustrative. Building & Home Repairs and Civil Construction use `src/image/painting work.png` and `src/painting work.jpg`, which look web-sourced and are labelled representative. Replace them with Vala's own site photos when available. A real terrace / floor renovation photo is the biggest gap.
