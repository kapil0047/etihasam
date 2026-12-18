# Etihasam website

Website, booking and reminder system for **Etihasam** (a brand of Artflix Private Limited), featuring the flagship experience *The Legacy of Maharana*.

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL (Drizzle ORM) · GSAP ScrollTrigger for the home page's scroll film and Wheel of History.

---

## Design system and home page (December 2026: the Living Manuscript of Mewar)

* **Palette** — ivory and parchment pages with espresso type, saffron italics, burgundy actions and antique-gold detail, defined once in `src/app/globals.css`: `--ivory #FAF4EC`, `--parchment #F4E8D8`, `--antique-paper #EBD9C2`, `--royal-burgundy #750D12`, `--deep-maroon #530C0E`, `--espresso #30170F`, `--antique-gold #AF792F`, `--champagne-gold #D5AE69`, `--saffron #BD510D`, `--sandstone #CEB79C`, `--charcoal #211B18` (Tailwind colours `ink`, `copper`, `burgundy`, `antique`, `ivory`, `espresso`, `maroon`, `sandstone`…).
* **Type** — Cormorant Garamond (display), Instrument Serif italic (`<em className="accent">`), Instrument Sans (body and controls), Cinzel (`font-cinzel`, chapter labels; not preloaded).
* **Header** — `src/components/SiteHeader.tsx`: logo, four links, burgundy "Check availability ↗", and the golden bhala divider (`GoldenSpearDivider` in `src/components/Ornaments.tsx`) drawn left to right on load; compact once scrolled.
* **Home page** — `src/app/page.tsx`, thirteen chapters: I the opening film (played by scrolling) → II the Etihasam experience → III how it works (real footage) → page turn → IV The Legacy of Maharana with the 360° viewer → V Kumbhalgarh → VI the Wheel of History → page turn → VII behind the legend → VIII experience location (Club Mahindra Udaipur; past showcases marked not bookable) → IX our story (NYU → Etihasam timeline) → X founders, vision, mission → XI partnerships → XII booking (the real `BookingFlow`) → XIII footer with a Rajasthan panorama.
* **The opening film** — `src/components/home/EtihasamScrollExperience.tsx`. The client's 15-second home-page film (`assets/homepage-video/etihasam-homepage-1080p.mp4`, 1920×1080, 24 fps, 360 frames) is played by scrolling on a canvas: GSAP ScrollTrigger pins the section (`scrub: true`) and the frame is `round(progress × 359)`, forwards and backwards, holding when scrolling stops. Desktop scrolls through it in 4.5 screen heights plus 0.5 of hold on the last frame; phones in 3 plus 0.35. Wide screens show the whole frame under the header, with invisible HTML controls laid exactly over the two buttons painted into frame 0 (boxes in `.esx-hot-*` in `globals.css`); phones show the same words and buttons in HTML above a 6:5 window that follows the boy, the flag and Maharana Pratap with Chetak (keyframes in `VIEW`). Both controls go at frame 27, as the camera leaves the page. Reduced motion, Save-Data, slow connections, low-memory devices, short screens, `?lite=1` and no-JavaScript visitors get frame 0 with working controls.
* **Rebuilding the frames** — `ffmpeg -i film.mp4 -an -fps_mode passthrough -vf scale=1600:900:flags=lanczos -c:v libwebp -quality 66 -start_number 0 public/animations/etihasam/desktop/frame-%03d.webp`, the same at `scale=1024:576` and `-quality 62` into `mobile/`, and `mobile/poster.webp` from frame 0 (`crop=1040:867:880:106,scale=780:650`). A new cut that moves the painted buttons or changes length needs `CONTROLS_UNTIL`, the `.esx-hot-*` boxes and `VIEW` updated.
* **360° viewer** — `src/components/home/Maharana360Viewer.tsx`: 96 frames in `public/media/maharana-360/d|m/` (`scripts/dev/build-360-frames.sh`); drag or swipe with inertia, arrow keys, a quarter turn with scroll, and a slow turn of its own.
* **Page turns** — `src/components/home/ManuscriptPageTurn.tsx`, scrubbed by scroll; at rest already turned with reduced motion.
* **Screenshots and checks** — `node scripts/dev/esx-checks.mjs <dir> [WxH,…]` (the opening film: exact frame at 0–100% forwards and in reverse, held frame, controls, header fit, overflow) and `node scripts/dev/esx-interactions.mjs <dir>` (wheel, touch, keyboard, Skip, reduced motion, and a screen recording), `node scripts/dev/home-chapters.mjs <dir> <WxH,…>` (each chapter), `PAGES=… node scripts/dev/pages-shots.mjs <dir> <w> <h>` (inner pages), `BASE=http://localhost:3100 node scripts/dev/perf.mjs [mobile]` (LCP, CLS, slowest interaction on a production build; the `etihasam-prod` launch config serves it on port 3100). Use Microsoft Edge (`CHANNEL=msedge`, the default) for the videos.
* **Content** — original etihasam.com copy (pillars, vision, mission, NYU journey, founders, showcases, videos, contact) lives in `original` in `src/content/site.ts`.
* **Motion utilities** — `data-reveal` / `data-reveal="image"` (observer in `src/components/RevealObserver.tsx`), `data-magnetic` on primary buttons (desktop pointers only), `hover-zoom`.
* **Screenshots** — `node scripts/dev/sections.mjs <label> <width> <height>` (the film at 0–100% and every home section; `FILM_ONLY=1` for just the film) and `node scripts/dev/screens.mjs <label>` (inner pages). `node scripts/dev/wheel-shots.mjs <outDir> <widths…>` and `node scripts/dev/wheel-checks.mjs` cover the Wheel of History (use `CHANNEL=msedge` for shots: Playwright's own Chromium cannot play the H.264 centre film).
* **The Wheel of History** — home chapter VI, `src/components/home/WheelOfHistory.tsx` (+ `WheelLightbox`), an ivory and gold medallion. Three rings of photographs (10 / 8 / 6) around a turning Maharana Pratap on Chetak; scrolling turns them (outer and inner clockwise, middle counter-clockwise), hover or keyboard focus pauses a ring, drag or a sideways swipe turns them, and a card opens a fullscreen story (`?wheel=<slug>`, Back closes it). "Explore the Legacy" zooms through the centre into the first story. Phones also get a swipeable strip of the same 24 stories. Reduced motion: still rings, a still centre, no zoom.
  * **Content and credits** — titles, stories, alt text and credits in `src/content/wheel.ts`; the public credits page is `/image-credits`; sources, licences and modifications are listed in `docs/wheel-of-history-credits.md` (regenerate with `node scripts/dev/write-wheel-credits.mts`).
  * **Images** — untouched originals in `assets/wheel-of-history/originals/` (git-ignored, 80 MB); `node scripts/dev/build-wheel-images.mjs` (Sharp) writes `public/images/wheel-of-history/<slug>.webp` (fullscreen, 2400 px), `md/` (1280 px) and `thumb/` (ring panels, WebP + AVIF). To replace an image, drop the new original in that folder, point its entry in the script at it, re-run, and update its credit in `wheel.ts`.
  * **Centre film** — `public/images/wheel-of-history/centre/maharana-chetak-720.mp4` / `-480.mp4` + poster, cut from the client's 360° turntable.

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
| Approved copy (hero, brand idea, flagship story, our story, journal) | `src/content/site.ts` |
| Logo | `public/brand/etihasam-logo-original.png` (supplied file, shown on an ivory plaque). Add a transparent PNG/SVG variant here if one exists |
| Photographs | `public/images/placeholders/*.jpg`, plus `sm/` (480 px) and `md/` (1024 px) copies. Replace each file with a real photo of the same name and crop, or put new files in `public/images/` and update the path in `src/content/site.ts`, `src/lib/gallery.ts` or the offering's image in the staff area. Wheel of History images: see above. See `docs/ASSET-MANIFEST.md` |
| Share image | `public/og-default.jpg` (1200×630) |
| Experiences, prices, eligibility | Staff area → Offerings (database) |
| Venues, arrival instructions, reminder lead time | Staff area → Venues |
| Schedule and capacity | Staff area → Slots & blackouts |
| Contact details and social links | `CONTACT_*`, `SOCIAL_*` in `.env` |
| Privacy policy, terms | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` (currently marked as drafts awaiting legal text) |

Journal entries and draft statistics have `draft: true` in `src/content/site.ts` and are not shown until switched off.

## 7. Production checklist

* `NODE_ENV=production`, `DEMO_CONTENT=false`, real `SITE_URL`.
* Unique `APP_SECRET` (32+ random characters), `CRON_SECRET` and a strong `STAFF_PASSWORD`.
* Live SMS provider configured and DLT templates approved.
* Scheduler running (section 5).
* Real slots created for Club Mahindra Udaipur.
