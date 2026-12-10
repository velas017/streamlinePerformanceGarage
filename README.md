# Streamline Performance Garage — Website

Marketing and lead-generation site for Streamline Performance Garage, LLC, a Japanese
automotive specialist (Subaru, Honda, Nissan, Toyota) at 5243 Morehead Rd, Concord, NC
28027, serving the Charlotte metro. Built with Next.js 16.4 (App Router), React 19,
TypeScript, Tailwind CSS v4, and Vitest.

Read `CLAUDE.md` before contributing: it defines the architecture, DRY rules,
WCAG 2.2 AA requirements, responsive rules, SEO strategy, and the definition of done.

## Getting started

```bash
cp .env.example .env.local   # then set NEXT_PUBLIC_SITE_URL (and RESEND_API_KEY for prod)
npm install
npm run dev                  # http://localhost:3000
```

## Scripts

| Script              | What it does                                           |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Dev server                                             |
| `npm run build`     | Production build (public pages static, admin dynamic)  |
| `npm run start`     | Serve the production build                             |
| `npm run lint`      | ESLint incl. jsx-a11y strict                           |
| `npm run typecheck` | `next typegen` + `tsc` (validates every internal href) |
| `npm run test`      | Vitest: unit, axe a11y, SEO content rules, sitemap     |
| `npm run format`    | Prettier                                               |
| `npm run check`     | lint → typecheck → test → build                        |

## Hosting and domain

Live at **https://streamlineperformancellc.com** since 2026-10-29, hosted on
Vercel (project `streamline-performance-garage`). `main` deploys to production
and every branch gets a preview that only people signed in to the Vercel team
can open. The domain is registered at
GoDaddy and keeps GoDaddy's nameservers; these records in GoDaddy DNS point it
at Vercel and Resend:

| Type  | Name                | Value                                 | For                         |
| ----- | ------------------- | ------------------------------------- | --------------------------- |
| A     | `@`                 | `216.198.79.1`                        | Website (Vercel)            |
| A     | `@`                 | `64.29.17.1`                          | Website (Vercel)            |
| CNAME | `www`               | `5ad990b708bc3dad.vercel-dns-017.com` | Website; 308s to the apex   |
| TXT   | `resend._domainkey` | DKIM key shown in Resend              | Booking-form email (Resend) |
| CNAME | `send`              | `send.forge.rmta.net`                 | Booking-form email (Resend) |
| CNAME | `rsend`             | `rsend.forge.rmta.net`                | Booking-form email (Resend) |

- Vercel issues the HTTPS certificate itself. If it stalls after a DNS change,
  run `vercel certs issue streamlineperformancellc.com www.streamlineperformancellc.com`.
- `NEXT_PUBLIC_SITE_URL` on Production is `https://streamlineperformancellc.com`
  and drives canonical URLs, Open Graph and the sitemap. It is inlined at build
  time, so changing it needs a redeploy.
- The domain has no mailbox. The shop's inbox is Gmail (`siteConfig.email`), and
  booking requests are sent from the domain through Resend (see "Booking form").
- Every environment variable is validated in `src/lib/env.ts` and listed in
  `.env.example`. `vercel env pull` overwrites `.env.local`, so merge values in
  by hand instead.

## Image optimization usage

Vercel prepares every `next/image` photo in the sizes visitors ask for and
counts that work: one **transformation** and one **cache write** each time it
prepares a size it does not already hold. The Hobby plan includes 5,000
transformations a month; past the allowance, new sizes fail (HTTP 402) and the
photo's place stays empty until the month turns over. Three settings keep the
count low:

- Instagram posts are fetched once a day, not hourly (`INSTAGRAM_REVALIDATE_SECONDS`
  in `src/lib/instagram.ts`). Instagram gives the same photo a new address on
  every call, and a new address is a new image to Vercel, so each fetch makes
  Vercel prepare all eight photos again. This was most of the usage.
- `minimumCacheTTL` in `next.config.ts` keeps a prepared image for 31 days.
- `deviceSizes` in `next.config.ts` offers four widths instead of eight.

The numbers are on Vercel under Usage, "Image Optimization". Photos in
`public/images` are prepared once per size and kept until the file changes.

## Where things stand (2026-11-30)

A full review of the site on 2026-11-30 produced a list of approved changes,
built one step at a time, each as its own pull request:

| Step              | What                                                                                                                                                                | Status                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1. Address        | The shop moved to 5243 Morehead Rd; "Next to Charlotte Motor Speedway, minutes from I-85"                                                                           | Live (#8)              |
| 2. Upgrade        | Next.js 16.4.6, React 19.3.1 and the in-range minor updates; `npm audit` reports nothing                                                                            | Live (#9)              |
| 3. Google reviews | Real reviews in place of the labelled samples, with a "Leave a review" button                                                                                       | Live (#12, 2026-12-10) |
| 4. Visitor fixes  | Service choice kept after a form error, phone menu, Maps button at 320px, field outlines, privacy wording, search titles and descriptions, etc.                     | Live (#10)             |
| 5. Rate limiting  | Two approved hardening changes: the admin sign-in counter and a shared counter for the booking form                                                                 | Not started            |
| 6. Housekeeping   | Small fixes: footer year, the Instagram handle at 320px (follow card and the label above the feed), sitemap dates, the breadcrumb Home link, this file, `CLAUDE.md` | Live (#14)             |

Each step is a branch from `main` and one pull request; merging to `main`
deploys to production.

Dependencies, as of step 2: `next`, `react`, `react-dom` and
`eslint-config-next` are pinned to exact versions. The next major versions of
ESLint (10), TypeScript (7), Vitest (5), jsdom (31), jest-dom (8) and
`@types/node` (26) were left alone on purpose; each needs its own look.

## Still open

Marked `TODO(owner)` in code:

- `src/lib/site-config.ts`: confirm the map pin for 5243 Morehead Rd (the
  coordinates came from a geocoder, which also knows a 5243 Morehead Road in
  Harrisburg, 28075) and set `foundingYear`.
- `src/content/locations.ts`: turn-by-turn directions for the Morehead Rd shop.
- `src/app/(site)/about/page.tsx`: the real founding story and team. "Factory-level
  diagnostics" and "photo inspections" were taken off the page on 2026-11-30
  until the shop confirms them. The Diagnostics card on `/services` and the
  hidden maintenance page (`src/content/services.ts`) still use that wording.

Outside the code:

- The shop's address on Google Business Profile, Apple Maps, Facebook,
  Instagram, Bing and Yelp: the owner updates these. Changing the address on
  the Business Profile can trigger a new verification.
- Vercel plan: the project is on Hobby, whose terms do not allow commercial
  sites. Moving to Pro is decided and still to be done.
- This repository is public; it is to be made private.
- The three unlinked pages (`/locations`, `/locations/concord`,
  `/service-areas/charlotte`) have titles of 67 to 75 characters with the brand
  appended, over the 60 that the main pages are held to.
- streamlineperformancegarage.com (registered elsewhere, not the shop's) still
  redirects to an unrelated site.
- Optional: verify the domain in Google Search Console and submit
  `/sitemap.xml`; add a DMARC record (TXT `_dmarc`, `v=DMARC1; p=none;`).

## Gallery

`/gallery` is a board-style photo wall (CSS multi-column, every photo at its own
aspect ratio) with a native-dialog viewer. To add photos:

1. Drop originals into `assets/source/gallery/` with descriptive filenames
   (`wrx-sti-engine-removal.jpg`); the filename becomes the photo id. The
   importer reads JPG, PNG and WebP only; convert iPhone HEIC files first
   (`sips -s format jpeg -s formatOptions 95 IMG.HEIC --out name.jpg`).
2. Run `npm run gallery:import`. It writes optimized, EXIF-stripped copies to
   `public/images/gallery/` and appends entries to `src/content/gallery.json`.
3. Fill in `alt` for the new entries (descriptive, names the car). Tests fail
   on blank ones. Tiles carry no visible caption; the alt is what screen
   readers, Google Images and the ImageGallery schema use.
4. Reorder entries in the JSON if needed; that order is the display order.

## Instagram feed

The home page carousel mirrors the "Instafeed" slider on iagperformance.com but is
built in: `src/lib/instagram.ts` fetches recent posts from the Instagram API
server-side, caches them for a day, validates the response, and renders
`InstagramFeed`. A new post can take up to a day to appear. Do not shorten this:
Instagram returns a different address for the same photo on every call, and
Vercel's image optimizer counts each new address as a new image (see
"Image optimization usage"). Without a token it shows a follow card instead of fake posts.

Modes (`INSTAGRAM_FEED_MODE`): `live` (default when a token is set), `mock`
(local placeholder tiles, on in `.env.local` for design review), `off`.

To connect the real account (@streamline_performance_garage):

1. Make sure the Instagram account is a **Business or Creator** account.
2. In [Meta for Developers](https://developers.facebook.com/) create an app and add
   the **Instagram API with Instagram Login** product.
3. Add the account as an Instagram tester / log in, and generate a **long-lived
   access token** (valid 60 days).
4. Put it in `INSTAGRAM_ACCESS_TOKEN` (server-only) and deploy.

**The token refreshes itself.** Tokens die after 60 days unless refreshed, so a
Vercel Cron Job (`vercel.json`, Mondays 09:00 UTC) calls
`/api/cron/refresh-instagram-token`. The route only answers Vercel's
`Authorization: Bearer $CRON_SECRET` header. It refreshes the token with Meta and
stores it, its expiry and the run's outcome in Upstash Redis
(`instagram:token`, `instagram:token:last-run`; Upstash added from the Vercel
Marketplace sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`). The feed reads that
copy first and falls back to `INSTAGRAM_ACCESS_TOKEN`, so the first run
bootstraps itself.

- If a run fails, `instagram:token:last-run` says why (Vercel's Hobby plan keeps
  runtime logs for only an hour). `npm run instagram:refresh` does the same
  refresh by hand and updates both Redis and `.env.local`.
- If the owner changes their Instagram password or removes the app, Meta kills
  the token: generate a new one (steps above), put it in Vercel's
  `INSTAGRAM_ACCESS_TOKEN` and run the script. Until then the feed shows the
  follow card; it never breaks the page.

## Google reviews

The home page shows the shop's newest 4- and 5-star Google reviews with text, in
an auto-advancing carousel with a Pause button. `src/lib/google-reviews.ts` reads
them from the shop's own Business Profile (API v4 `reviews.list`) with the OAuth
refresh token of an account that owns or manages it, refreshed with the home
page's hourly ISR (`export const revalidate` in the page). The section
says which reviews it shows and gives Google's rating and count across all
reviews, as the FTC review rule (16 CFR 465.7(b)) requires when filtering.

Modes (`GOOGLE_REVIEWS_MODE`): `live` (default once configured), `mock`
(the labelled samples in `src/content/sample-reviews.ts`), `off`. Without a mode
and without the API the section renders nothing.

Production shows the shop's real reviews since 2026-12-10 and has no
`GOOGLE_REVIEWS_MODE`. Before that it ran `mock` (client decision 2026-10-27,
kept at launch on 2026-10-29) so the shop could see the carousel. On production
a `mock` setting gives way to live reviews by itself once the API is configured.

Preview deployments still run `mock` and have no Google credentials, so a pull
request's preview shows the labelled samples. To see real reviews before a
change goes live, run a production build on a computer whose `.env.local` has
the three `GOOGLE_BUSINESS_*` values: `npm run build && npm run start`. The
samples say they are not real reviews and carry `data-nosnippet` so search
results never quote them.

**Where this stands (2026-12-10):** live (#12). The three `GOOGLE_BUSINESS_*`
values are on Vercel Production and `siteConfig.googleBusiness` holds the
listing's IDs and links. On that day the listing read 5.0 from 110 reviews.

If Google cannot be reached, or sends something unexpected, the section shows a
link to the listing instead of reviews and the reason is logged
(`[google-reviews]`). One review with an unexpected shape is skipped without
affecting the others, and both requests give up after 10 seconds.

How it got here, for whoever has to do it again:

- The shop added the developer's Google account as a **manager** of the Business
  Profile. That account submitted the form and did the sign-in in step 5. A
  manager is enough; it does not have to be the owner.
- A first application on 2026-11-10 was rejected within minutes ("doesn't meet
  our criteria") because of two form answers: the website was mistyped and
  "already have an allow-listed project" was answered Yes. The answers in step 2
  are the ones that got it approved (2026-11-30).
- Had the second application been rejected, the likely reason was the
  applicant's email: Google's
  [FAQ](https://developers.google.com/my-business/content/faq) asks for "a
  valid business email address that is tied to your business domain", and the
  domain has no mailbox. The other route would have been the Places API with a
  plain API key, which needs no approval but returns at most five reviews in
  Google's order, needs a billing account, and has terms against storing
  reviews that do not fit a static page. Neither was needed.
- The Cloud project turned out to belong to a different Google account than the
  one that submitted the form. Google shows the reviews API only to the account
  it approved, which cost most of a day: see step 6.
- The shop moved to 5243 Morehead Rd on 2026-11-30. Changing the address on the
  Business Profile can trigger a new verification (step 1), so check that the
  profile still reads Verified before signing in again.

To connect it again, or on another project (Google approves API access by hand,
so start early):

1. The Business Profile must be verified for 60+ days and list the shop's own
   domain, `https://streamlineperformancellc.com`, as its website. Google shows
   no "verified since" date: check that the profile's status reads Verified and
   find an owner reply to a review that is more than 60 days old (confirmed
   2026-11-10). Fill in whatever the profile's "Complete info" prompt asks for,
   but leave the name, address and primary category alone: changing those can
   trigger a new verification.
2. Signed in as a Google account that owns or manages the profile, create a
   Google Cloud project (no organization and no billing account needed) and copy
   its **Project Number** from the dashboard. Submit the
   [GBP API contact form](https://support.google.com/business/contact/api_default)
   from that account with these answers:
   - Request: "Application for Basic API Access"
   - Website: `https://streamlineperformancellc.com`, exactly as on the profile
   - Verified for 60 days: Yes
   - Already have an allow-listed Cloud project: **No** (allow-listing is what
     the form asks for)
   - If it shows a list of profiles, pick the verified shop listing
3. Wait for Google's email to the applicant. Approval also shows in the Cloud
   project: the Business Profile API quota goes from 0 to 300 requests per
   minute (IAM & Admin → Quotas & System Limits).
4. In the same project, open Google Auth Platform, set the audience to External
   and click **Publish app** so the status is "In production" (Testing-mode
   refresh tokens expire after 7 days). Publish stays unavailable until the
   Branding page has a home page link, a privacy policy link, a terms of service
   link and an authorized domain, none of which the form marks as required; the
   site's own address and `/privacy` do. Leave the logo empty: uploading one
   starts Google's verification review, which a private app does not need.
   Create a client of type **Desktop app** and put its ID and secret in
   `.env.local` as `GOOGLE_BUSINESS_CLIENT_ID` and
   `GOOGLE_BUSINESS_CLIENT_SECRET`. Copy the secret when the client is created.
5. Run `npm run google:auth` and sign in with the account from step 2 (scope
   `business.manage`; Google warns the app is unverified, which is expected for
   a private app). The script saves `GOOGLE_BUSINESS_REFRESH_TOKEN` to
   `.env.local`.
6. After approval, enable the Google My Business API, the My Business Account
   Management API and the My Business Business Information API, then run
   `npm run google:auth -- --locations`. It prints the account and location IDs
   and the listing's Maps and write-a-review links.

   The Google My Business API (`mybusiness.googleapis.com`, the one that serves
   reviews) is hidden unless the console is signed in as the account Google
   approved, the one that submitted the form. From any other account it is
   missing from the API Library, its page says "Failed to load", and
   `gcloud services enable mybusiness.googleapis.com` answers PERMISSION_DENIED
   (`servicemanagement.services.bind`), even on an approved project with the
   300 quota. If the project belongs to another account, give the approved
   account the Editor role (IAM & Admin → IAM → Grant access), switch to it in
   the console and enable the API from the Library. With two accounts signed
   in, console links open under the first one: check the profile picture, or
   add `?authuser=1` to the address.

7. Put those four values in `siteConfig.googleBusiness` and check the real
   reviews with a local production build (`npm run build && npm run start`): a
   preview deployment shows the samples. Copy the three `GOOGLE_BUSINESS_*`
   values into Vercel (Production, as secrets) before the change is merged,
   deploy, and check that the carousel shows real reviews and still says which
   reviews it shows. Then remove `GOOGLE_REVIEWS_MODE` from Production.

The refresh token belongs to the account that signed in. It keeps working as
long as it is used at least every six months and that account keeps its access
to the Business Profile; if the shop removes the manager, the section falls back
to a link to the reviews on Google until someone signs in again.

## Booking form

The contact form emails each request to `siteConfig.email` through Resend
(Vercel Marketplace, which sets `RESEND_API_KEY`). `src/lib/leads.ts` sends plain
text from `siteConfig.leadSenderEmail` with Reply going to the customer, using
the same labels the form shows. The form asks which shop only when
`siteConfig.locations` has more than one. Anything but the live site prefixes the subject
with `[Test]`.

The site promises a reply "within one business day" (client decision
2026-11-30) in three places: the banner at the foot of every page, the Contact
page and the line beside the form's button. All three read `leadReplyWindow` in
`src/lib/leads.ts`. After an error the form gives back everything the visitor
entered, the Service choice included, and moves focus to the first field at
fault.

Resend only sends from a verified domain: `streamlineperformancellc.com` is
added in Resend (us-east-1) and its records live in GoDaddy DNS on the
`resend._domainkey`, `send` and `rsend` names, apart from the website's
records. Each send carries an idempotency key derived from the email, so a
resubmitted request arrives once. If the key is
missing or a send fails, the form tells the visitor to call instead; it never
drops a request silently. Locally, without a key, the lead is only logged.

## Admin area

A private area for the shop, at **https://admin.streamlineperformancellc.com**
(`admin.` + the site's host; `http://admin.localhost:3000` in development). It
has its own header and no link from the public site. Phase 1 is sign-in and the
account page; photo uploads and key management come next.

How it is kept private:

- `src/proxy.ts` serves the `/admin` pages on the admin hostname only. On the
  public domain, and on every Vercel preview address, `/admin` is the normal 404. The admin host shows nothing else, is marked noindex and is never cached.
- Who may sign in is the `ADMIN_EMAILS` variable and nothing else. There is no
  sign-up page.
- Sign-in is a password, then a 6-digit code emailed through Resend (10
  minutes, single use, 5 tries). Five wrong passwords pause sign-in for 15
  minutes for that visitor. A session lasts 30 days on a device.
- Backup codes (8, single use, created on the account page) finish a sign-in
  when the email does not arrive.
- "First time here, or forgot your password?" emails a one-hour, single-use
  link to choose a password. Choosing one signs every device out.
- Passwords are stored as scrypt hashes. Sessions, codes and links are stored
  in Upstash Redis (`admin:*`) as hashes keyed with `ADMIN_SECRET`, never
  as-is. The session cookie is HttpOnly, Secure, SameSite=Lax and pinned to the
  admin hostname (`__Host-`), so the public site never receives it.
- Every page and every server action checks the hostname and the session
  itself (`lib/admin/request.ts`, `lib/admin/session.ts`); the rules live in
  `lib/admin/auth.ts` and are tested end to end against an in-memory Redis
  (`src/test/fake-kv.ts`).
- The account page lists recent sign-ins and password changes.

The shop's inbox is the root of trust: whoever can read an admin's email can
choose a new password and receive the codes. Keep Google's own 2-Step
Verification on for that Gmail account.

It is live. How it was put live, for a rebuild or a second environment:

1. Vercel → the project → Settings → Domains → add
   `admin.streamlineperformancellc.com` (Production).
2. GoDaddy DNS: add a `CNAME` record named `admin` with the value Vercel shows
   for that domain. Vercel issues the certificate itself.
3. Vercel → Settings → Environment Variables (Production):
   `ADMIN_EMAILS` (comma-separated, for example the shop's Gmail address) and
   `ADMIN_SECRET` (`openssl rand -base64 48`). `KV_REST_API_*` and
   `RESEND_API_KEY` are already there and are required too. Redeploy.
4. Each admin opens the admin address, follows "First time here, or forgot
   your password?", chooses a password from the emailed link, signs in, and
   creates backup codes on the account page.

Day to day:

- Add or remove a person: edit `ADMIN_EMAILS` and redeploy. A removed email is
  locked out at once, signed-in devices included.
- Changing `ADMIN_SECRET` signs everyone out and cancels their backup codes;
  passwords keep working.
- Locally, put `ADMIN_EMAILS`, `ADMIN_SECRET` and the `KV_REST_API_*` pair in
  `.env.local` and open `http://admin.localhost:3000`. Without
  `RESEND_API_KEY` the emails are printed in the terminal instead.

## MCP servers

- **Mobbin** (global config) — design references.
- **Chrome DevTools** (`.mcp.json`) — Lighthouse, device emulation, DOM/head checks.
  Approve it when Claude Code prompts on the next session start.
