# Etihasam website

Website, booking and reminder system for **Etihasam** (a brand of Artflix Private Limited), featuring the flagship experience *The Legacy of Maharana*.

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL (Drizzle ORM) · React Three Fiber for the immersive home layer.

---

## Design system and home page (December 2026 redesign)

* **Palette** — Royal Midnight and Champagne Gold, defined once in `src/app/globals.css` (`:root` tokens plus Tailwind `@theme` colours `navy`, `navy-2`, `deep`, `champagne`, `antique`, `ivory`, `muted`, `dark`, `burgundy`). Legacy names (`ink`, `char`, `gold`…) map onto the same palette.
* **Type** — Cormorant Garamond (display, italic accents via `<em className="accent">`) and DM Sans (body).
* **Home page** — `src/app/page.tsx`, in order: navigation → cinematic scroll story (`src/components/home/CinematicStory.tsx`, GSAP ScrollTrigger, five scenes, Skip button, static fallback for reduced motion / Save-Data / `?lite=1`) → 3D gallery (`HomeStage`, lazy-mounted near the viewport) → flagship → How History Comes Alive → original videos → Kumbhalgarh → craft → Club Mahindra Udaipur → vision and mission → founders and journey → hospitality and partnerships → booking and enquiries → footer.
* **Content** — original etihasam.com copy (pillars, vision, mission, NYU journey, founders, showcases, videos, contact) lives in `original` in `src/content/site.ts`.
* **Motion utilities** — `data-reveal` / `data-reveal="image"` (observer in `src/components/RevealObserver.tsx`), `data-magnetic` on primary buttons (desktop pointers only), `hover-zoom`.
* **Screenshots** — `node scripts/dev/sections.mjs <label> <width> <height>` (home scene by scene) and `node scripts/dev/screens.mjs <label>` (inner pages). Set `GL=sw` to force software WebGL for 3D gallery shots (slow).

## Hosting (Vercel)

* GitHub `kapil0047/etihasam` (private) → Vercel project `etihasam` in "kapil0047's projects". Every push to `main` deploys to production; other branches get preview URLs.
* Database: Neon Postgres `etihasam-db` (Singapore), connected through the Vercel Marketplace; it sets `DATABASE_URL`.
* `vercel.json`: functions in `sin1` (next to the database); the build (`scripts/vercel-build.mjs`) runs migrations and seeds an empty database on production deploys; a Vercel Schedule calls `/api/cron/notifications` every 15 minutes (Hobby plan minimum; reminders may be up to ~30 minutes late; Pro allows every minute).
* Secrets (`APP_SECRET`, `CRON_SECRET`, `STAFF_PASSWORD`) are stored as Vercel secrets. The production staff login is in the git-ignored `.env.production-staff` on the developer machine.
* `SMS_PROVIDER=demo` and `DEMO_CONTENT=true` until the client supplies an SMS provider and real schedules. In demo SMS mode, verification codes are not shown to the public, so public bookings cannot complete; staff see messages at `/staff/messages`.

## 1. Local startup

Requires Node.js 20+.

```bash
npm install
cp .env.example .env          # then edit APP_SECRET, STAFF_PASSWORD, CRON_SECRET
npm run db:dev                # terminal 1: local PostgreSQL on port 5433 (keep running)
npm run db:migrate            # create tables
npm run db:seed               # venues, offerings, demo slots, staff account
npm run dev                   # terminal 2: http://localhost:3000
npm run worker                # terminal 3: SMS confirmation/reminder worker
```

`npm run db:dev` runs a self-contained PostgreSQL (the `embedded-postgres` package, data in `.pgdata/`), so no Postgres installation or Docker is needed. To use your own server instead, point `DATABASE_URL` and `TEST_DATABASE_URL` at it and skip `db:dev`.

`npm run db:seed -- --reset` wipes and re-seeds. The seed is skipped if venues already exist.

Other commands:

| Command | Purpose |
| --- | --- |
| `npm test` | Migrates the test database, runs the integration tests (real Postgres, controllable clock, fake SMS) |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm run db:generate` | Create a new migration in `drizzle/` after editing `src/db/schema.ts` |
| `npm run worker -- --once` | Process due notification jobs once and exit |

## 2. Staff access

Staff area: **`/staff`** (also linked in the footer). Sign in with `STAFF_EMAIL` / `STAFF_PASSWORD` from `.env`; `npm run db:seed` creates or updates that account (re-run it after changing the password). Sign-in is rate-limited and the session cookie lasts 8 hours.

| Page | What staff can do |
| --- | --- |
| Overview | Today's numbers, failed SMS, new enquiries |
| Reservations | Look up a booking by exact reference or full mobile number; see its SMS jobs; cancel (releases places, cancels pending reminder, sends cancellation SMS). The upcoming list shows masked numbers |
| Enquiries | Review all enquiries, mark contacted/closed, add notes |
| Slots & blackouts | Generate dated slots, change capacity (never below booked), close/reopen, move a slot (reminders are rescheduled), delete unbooked slots, add/remove blackout dates |
| Venues | Address, timezone, arrival instructions, **reminder lead time** (changing it reschedules pending reminders) |
| Offerings | Title, copy, image, status (published / upcoming / draft), booking mode (slots or enquiry), eligibility, duration, season, inclusions, price, party size limit |
| Notifications | Every confirmation/reminder/cancellation job with status, attempts and last error; filter failed; retry; run the worker now; (demo only) simulate a provider outage |
| SMS preview | Messages captured by the demo SMS adapter (clearly labelled; nothing is delivered) |

## 3. Database

* Schema: `src/db/schema.ts`. Migrations: `drizzle/`. Apply with `npm run db:migrate` (safe to run on every deploy).
* All timestamps are stored in UTC (`timestamptz`) and displayed in the venue's IANA timezone (Udaipur: `Asia/Kolkata`).
* Reservations take places with a single conditional `UPDATE … WHERE booked + party <= capacity` inside a transaction, so two visitors can never oversell the last places. Each checkout carries an idempotency key, so double taps and network retries return the same booking. Cancellation releases places exactly once.
* Guest phone numbers are stored for staff, plus a keyed hash used for lookups. They never appear in public API responses; SMS logs keep only masked numbers.
* Production: any managed PostgreSQL 14+ (Neon, Supabase, RDS, Cloud SQL…). Set `DATABASE_URL`, run `npm run db:migrate`, then `npm run db:seed` once to create the staff account. With `DEMO_CONTENT=false`, demo venues/slots/packages are hidden everywhere; delete them from the staff area or re-seed a clean database.

## 4. Demo vs live SMS

`SMS_PROVIDER=demo` (default): no SMS leaves the server. Messages are written to `/staff/messages`; in development the booking page also shows the one-time code under the code field, labelled "Demo SMS adapter (development only)". The demo code display is disabled whenever `NODE_ENV=production`.

To go live, set on the server only (never in client code):

* **MSG91** (recommended for India, DLT-compliant): `SMS_PROVIDER=msg91`, `MSG91_AUTH_KEY`, `MSG91_FLOW_ID_GENERIC` (a Flow whose DLT-approved template contains the variable `##message##`), `SMS_SENDER_ID` (your DLT header). Register templates for the OTP, confirmation, reminder and cancellation texts in `src/lib/messages.ts` and `src/lib/otp.ts`; DLT requires the template wording to match.
* **Twilio**: `SMS_PROVIDER=twilio`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`.

Another provider: implement the `SmsProvider` interface in `src/lib/sms/index.ts` (one `send()` method that throws `SmsError` with `retryable` true/false) and register it in `getSmsProvider()`.

### How reminders work

1. A confirmed booking creates a **confirmation** job (sent immediately, also triggered right after the response) and a **reminder** job due at *start − venue lead time* (2 hours by default).
2. If the booking is made inside the lead time, the confirmation includes arrival details and the reminder is stored as `suppressed`, so the guest gets one message, not two.
3. Cancelling cancels pending jobs and queues a cancellation SMS. Moving a slot or changing a venue's lead time reschedules pending reminders.
4. Failures retry with back-off (1, 5, 15, 60 min) up to 5 attempts, then show as `failed` in Notifications. Non-retryable errors (e.g. invalid number) fail immediately. Jobs are claimed with `FOR UPDATE SKIP LOCKED` and a unique dedupe key, so several workers never send twice. Reminders whose experience has started are marked `expired`.

## 5. Deploying the scheduler

Reminders are persisted jobs, so they go out even after the visitor leaves the site. Something must process due jobs at least every minute or two. Choose one:

* **Long-running worker** (VM, Railway, Render, Fly, ECS): run `npm run worker` as a second process alongside `npm start`. Interval: `WORKER_INTERVAL_MS` (default 30000).
* **Hosted cron** (Vercel Cron, Cloud Scheduler, GitHub Actions, cron-job.org): call `GET` or `POST https://<site>/api/cron/notifications` every minute with header `Authorization: Bearer <CRON_SECRET>`. On Vercel, add to `vercel.json`: `{ "crons": [{ "path": "/api/cron/notifications", "schedule": "* * * * *" }] }`. Vercel sends the `CRON_SECRET` header automatically.
* **System cron**: `* * * * * cd /app && npm run worker -- --once`.

Running more than one of these at the same time is safe.

## 6. Replacing assets and content

| What | Where |
| --- | --- |
| Approved copy (hero, brand idea, flagship story, partnerships, our story, journal) | `src/content/site.ts` |
| Logo | `public/brand/etihasam-logo-original.png` (supplied file, shown on an ivory plaque). Add a transparent PNG/SVG variant here if one exists |
| Photographs | `public/images/placeholders/*.jpg`, plus `sm/` (480 px) and `md/` (1024 px) copies. Replace each file with a real photo of the same name and crop, or put new files in `public/images/` and update the path in `src/content/site.ts`, `src/lib/ring-geometry.ts`, `src/lib/gallery.ts` or the offering's image in the staff area. See `docs/ASSET-MANIFEST.md` |
| Share image | `public/og-default.jpg` (1200×630) |
| Hotels, services, wildlife packages, prices, eligibility | Staff area → Offerings (database) |
| Venues, arrival instructions, reminder lead time | Staff area → Venues |
| Schedule and capacity | Staff area → Slots & blackouts |
| Hospitality partner name and attribution | `S7_DISPLAY_NAME`, `S7_ATTRIBUTION` |
| Contact details and social links | `CONTACT_*`, `SOCIAL_*` in `.env` |
| Privacy policy, terms | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` (currently marked as drafts awaiting legal text) |

Journal entries and draft statistics have `draft: true` in `src/content/site.ts` and are not shown until switched off.

## 7. Production checklist

* `NODE_ENV=production`, `DEMO_CONTENT=false`, real `SITE_URL`.
* Unique `APP_SECRET` (32+ random characters), `CRON_SECRET` and a strong `STAFF_PASSWORD`.
* Live SMS provider configured and DLT templates approved.
* Scheduler running (section 5).
* Real slots created for Club Mahindra Udaipur.
