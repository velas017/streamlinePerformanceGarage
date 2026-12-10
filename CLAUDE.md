@AGENTS.md

# Streamline Performance Garage — Project Guide

Marketing + lead-generation website for **Streamline Performance Garage, LLC**, an
independent **Japanese automotive specialist** (Subaru, Nissan, Honda first) at
5243 Morehead Rd, **Concord, NC 28027**, serving the **Charlotte** metro. (The shop
moved from 5978 Grand National Ln SW; the site changed on 2026-11-30 and older
place records may still show that address.)
There is ONE physical shop; Charlotte and other cities are _service areas_ with
their own landing pages, never fake second locations. (The repo folder is spelled
`StreamlinePerfromance`; never copy that typo into user-facing text. The site is
live at **https://streamlineperformancellc.com** since 2026-10-29: GoDaddy DNS,
hosted on Vercel; README → "Hosting and domain". The brand's old domain
streamlineperformancegarage.com is not the shop's and redirects elsewhere.)

Brand palette: **black, white and silver** only.

Every rule below is a hard requirement unless the user explicitly overrides it.

---

## 1. Stack

| Concern     | Choice                                                            |
| ----------- | ----------------------------------------------------------------- |
| Framework   | Next.js (App Router, React Server Components by default)          |
| Language    | TypeScript, `strict: true`, no `any`, no non-null `!` assertions  |
| Styling     | Tailwind CSS + design tokens in `globals.css`; `cva` for variants |
| Validation  | `zod` for every external input (forms, env, URL params, JSON)     |
| Lint/format | ESLint (`next/core-web-vitals`, `jsx-a11y`) + Prettier            |
| Tests       | Vitest + Testing Library + axe-core (`src/test/a11y.ts` helper)   |
| Package mgr | npm (`package-lock.json` is the lockfile of record)               |

## 2. Commands

```bash
npm run dev          # local dev server (http://localhost:3000)
npm run build        # production build — must pass before any PR/merge
npm run start        # serve the production build
npm run lint         # ESLint (includes jsx-a11y rules)
npm run typecheck    # tsc --noEmit
npm run test         # Vitest (unit + a11y)
npm run check        # lint + typecheck + test + build, in that order
```

## 3. Folder architecture

```
src/
  app/                      # Routes ONLY. Thin files: metadata + composition.
    layout.tsx              # Root layout: document shell only (fonts, tokens, default metadata)
    not-found.tsx           # 404 for the public site (wraps itself in SiteShell)
    opengraph-image.tsx sitemap.ts robots.ts manifest.ts
    (site)/                 # The public site. Route group: adds no URL segment.
      layout.tsx            # SiteShell: skip link, Header, <main>, Footer, JSON-LD org
      page.tsx              # Home
      services/page.tsx     # Services index
      services/[slug]/page.tsx # One page per service (generateStaticParams); hidden, §8
      locations/[slug]/page.tsx # Physical shop page(s) with NAP + AutoRepair schema; unlinked, §8
      service-areas/[slug]/page.tsx # City landing pages (no address/schema): charlotte; unlinked
      about/page.tsx
      gallery/page.tsx      # Board-style photo wall + viewer (content/gallery.json)
      contact/page.tsx
      contact/actions.ts    # Server action: validate, rate-limit, deliverLead()
      privacy/page.tsx error.tsx
    admin/                  # Private admin area, served on admin.<site host> only (§8, proxy.ts)
      layout.tsx            # AdminShell + noindex
      actions.ts            # Every admin server action
      page.tsx sign-in/ sign-in/verify/ forgot-password/ set-password/ account/
      [...rest]/page.tsx    # Any other address on the admin host -> admin 404
    api/cron/refresh-instagram-token/route.ts # Weekly Vercel Cron job (vercel.json)
  proxy.ts                  # Admin hostname routing: /admin exists on admin.<site host> only
  components/
    ui/                     # Primitives: Button, Container, Section, Heading, Card, FormStatus…
    layout/                 # Header, Footer, MobileNav, SkipLink, SiteShell
    admin/                  # Admin area only: AdminShell, AdminPage, AdminForm, AdminNav
    sections/               # Page sections composed from ui/: Hero, ServicesGrid, InstagramFeed…
    seo/                    # JsonLd component (typed via schema-dts)
  content/                  # Static content as typed data (services, locations, faqs…)
                            # gallery.json is appended by scripts/import-gallery.mjs
                            # visibility.ts: switches for parts hidden at the client's request
                            # admin.ts: the admin area's forms, navigation and wording
  lib/
    site-config.ts          # SINGLE SOURCE OF TRUTH for business NAP, hours, socials
    routes.ts               # AppHref type + href helpers; validated by typedRoutes
    seo.ts                  # buildMetadata(), JSON-LD builders (AutoRepair, Service…)
    og.tsx                  # Shared ImageResponse renderer for opengraph-image.tsx files
    env.ts                  # zod-validated process.env — import this, never process.env
    leads.ts                # Contact-form schema, labels, reply promise + deliverLead()
    email.ts                # sendEmail(): the one Resend call (booking form + admin emails)
    admin/                  # Admin sign-in: auth.ts (rules), store.ts (Redis), crypto.ts,
                            # session.ts (cookies), request.ts (host check), config.ts, emails.ts
    instagram.ts            # Instagram media fetch (ISR) + mock/off modes
    instagram-token.ts      # Rotating Instagram token: Redis copy first, env fallback, refresh
    google-reviews.ts       # Business Profile reviews (owner or manager OAuth) + live/mock/off modes
    kv.ts                   # Upstash Redis over REST with plain fetch (no SDK; keeps pages static);
                            # kvFresh() is uncached and for request-time code only
    cron.ts                 # CRON_SECRET check for Vercel Cron routes
    rate-limit.ts           # In-memory limiter for the contact action
    utils.ts                # cn(), formatters, pure helpers
  styles/globals.css        # Tailwind v4 @theme tokens + base layer
  test/                     # Vitest setup, expectNoA11yViolations(), fake-kv.ts (in-memory Redis)
public/                     # Static assets (images under public/images/<area>/)
assets/source/              # RAW originals from the business (gitignored). Never serve
                            # from here; optimize into public/images/ with SEO filenames.
```

Rules:

- `app/` files compose sections and export metadata. They contain no business logic
  and no repeated markup.
- A component goes in `ui/` if it's generic, `sections/` if it's page-specific
  composition, `layout/` if it's chrome. Never mix.
- Content lives in `content/` as typed arrays/objects, never inline in JSX. Pages
  render by mapping over content. Adding a service = adding one object.

## 4. Engineering rules

### DRY — Don't Repeat Yourself

- **One source of truth.** Business name, addresses, phone numbers, hours, email,
  social links, service areas, brand colors: `src/lib/site-config.ts`. Anything that
  renders these imports from there. Hard-coding a phone number or address anywhere
  else is a bug.
- **Extract on the second use.** If markup, a Tailwind class string, or a helper
  appears twice, turn it into a component/variant/function before continuing.
- **Variants over copies.** Use `cva` (class-variance-authority) for Button, Badge,
  Heading, Section variants. Never duplicate a component to change a color.
- **Data-driven rendering.** Lists (services, locations, FAQs, reviews, nav)
  are arrays in `content/` mapped in JSX. No hand-written repeated `<li>` blocks.
- **Shared metadata builder.** Every page calls `buildMetadata({...})` from
  `lib/seo.ts`. Never hand-write the full `Metadata` object per page.
- **Shared schema builders.** JSON-LD comes from typed builders in `lib/seo.ts`.
  Never inline `<script type="application/ld+json">` objects in pages.
- **Types derive from data.** `type ServiceSlug = (typeof services)[number]["slug"]`
  — don't maintain parallel unions by hand.

### Robustness

- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
  `noFallthroughCasesInSwitch`. Fix types, don't cast around them.
  (`exactOptionalPropertyTypes` is intentionally off: React props treat
  `undefined` and "omitted" identically, and the flag fights that idiom.)
- Validate every boundary with zod: contact form (server action), env vars
  (`lib/env.ts`, fail fast at boot), dynamic route params (`notFound()` on miss).
- Server Components by default. Add `"use client"` only to the smallest leaf that
  needs state/effects/browser APIs (MobileNav toggle, form field state).
- No data fetching in `useEffect`. Fetch on the server; pass props down.
- Every route segment that can fail has `error.tsx`; dynamic segments call
  `notFound()` for unknown slugs; `not-found.tsx` is styled and navigable.
- Exhaustive `switch` with `never` checks; prefer `satisfies` over `as`.
- Server actions: validate input, rate-limit by IP, honeypot field, return typed
  `{ ok: true } | { ok: false; errors }`, never throw raw errors to the client.
- Never log or expose secrets. Public env vars must start with `NEXT_PUBLIC_`.
- Images: always `next/image` with explicit `width/height` or `fill` + `sizes`.
  Priority only on the LCP image (hero). Never a bare `<img>`.
- Fonts: `next/font` only (self-hosted, `display: swap`). No `<link>` font tags.
- Links: `next/link` for internal, `<a rel="noopener noreferrer" target="_blank">`
  only for external, and only when opening a new tab is justified (maps, socials).

## 5. Accessibility — WCAG 2.2 AA (non-negotiable)

- **Landmarks:** exactly one `<main>`, `<header>`, `<footer>`; `<nav aria-label>`
  for every nav (primary, mobile menu and breadcrumbs; the footer has no link
  columns since 2026-10-21). Use `<section>` with an
  `aria-labelledby` pointing at its heading.
- **Headings:** exactly one `<h1>` per page; no skipped levels; headings describe
  content, not style. `Heading` component takes `as` and `size` independently.
- **Skip link:** first focusable element, visible on focus, targets `#main`.
- **Keyboard:** everything operable by keyboard. Visible focus ring on all
  interactive elements (`focus-visible:` ring, ≥3:1 contrast against adjacent
  colors). Mobile menu: focus trapped when open, `Escape` closes, focus returns to
  the trigger, `aria-expanded` + `aria-controls` on the trigger. Every link in
  it closes it (`onClick`), because a link to the current page changes no route.
- **Contrast:** text ≥ 4.5:1, large text (≥24px or ≥19px bold) ≥ 3:1, UI
  components & focus indicators ≥ 3:1. Verify token pairs; don't guess. Form
  field outlines use `border-border-field` (3.7:1 on the field, client decision
  2026-11-30), never `border-border-strong` (2.1:1); placeholder text is full
  `text-muted`, never a faded one. Lighthouse and axe test neither.
- **Target size:** interactive targets ≥ 44×44 CSS px (exceeds 2.5.8 minimum).
- **Images:** descriptive `alt` (include make/model when a car is shown);
  `alt=""` for decorative; never "image of" / "photo of".
- **Forms:** every input has a visible `<label>`; required fields marked in text,
  not color alone; errors rendered in text, linked via `aria-describedby`,
  `aria-invalid="true"` on the field, focus moves to first error on submit;
  success message in an `aria-live="polite"` region. `autocomplete` attributes set.
  After an error every field keeps what was entered. `SelectField` is keyed on
  its `defaultValue` for this: React applies a select's default only on mount.
- **Motion:** respect `prefers-reduced-motion` — wrap non-essential animation in
  `motion-safe:`. No autoplay video with sound; no content that flashes.
- **Color is never the only signal.** Pair with text/icon/underline.
- **Links vs buttons:** links navigate, buttons act. Link text is meaningful out of
  context (no bare "Learn more" — use "Learn more about ECU tuning" or `aria-label`).
- **Current page:** `aria-current="page"` on the active nav link.
- **Language & zoom:** `<html lang="en">`; never set `user-scalable=no` or
  `maximum-scale`.
- **Enforcement:** `eslint-plugin-jsx-a11y` (strict config) must pass; every section
  component gets a Vitest + `axe` test asserting zero violations; run a Chrome
  DevTools Lighthouse accessibility audit (target 100) before calling a page done.

## 6. Mobile-responsive design

- **Mobile-first.** Base styles are for 320px; layer `sm: md: lg: xl:` upward.
  Never write desktop-first then "fix" mobile.
- **Test widths:** 320, 375, 390, 768, 1024, 1280, 1440. No horizontal scroll at any
  width. Use Chrome DevTools MCP device emulation to verify.
- **Fluid type & space:** headline sizes use `clamp()` tokens; section padding
  scales per breakpoint via the `Section` component, not per page.
- **Layout:** CSS grid/flex; `Container` component owns max-width + gutters. Use
  container queries (`@container`) for components reused in different widths.
- **Touch:** no hover-only interactions; anything revealed on hover is also
  reachable by tap/focus. Sticky "Call now" / "Book" CTA on mobile is acceptable
  but must not cover content or the skip link.
- **Long button labels:** `Button` keeps its label on one line. A label that
  cannot fit 320px gets the `wrap` prop (the Google Maps button), not a
  shorter label per breakpoint.
- **Images:** correct `sizes` attribute per layout so mobile doesn't download
  desktop assets. Hero uses `min-h-[100dvh]`-style units, never `100vh`.
- **Navigation:** hamburger under `lg`; inline nav at `lg+`. Same content list from
  `content/navigation.ts` drives both.
- **Tables** (pricing/spec) scroll horizontally inside their own container or
  collapse to stacked cards on small screens.

## 7. SEO (local + technical)

### Business context for content & keywords

- **Location:** one shop in Concord, NC (next to Charlotte Motor Speedway, minutes
  from I-85; client-approved wording 2026-11-30).
  Service area: Charlotte, Kannapolis, Harrisburg, Huntersville, Mooresville,
  Cornelius, Matthews, Mint Hill and the Cabarrus / Mecklenburg County area.
  `siteConfig.locations` holds physical shops; `content/service-areas.ts` holds
  cities that get a landing page. Never invent an address for a service area.
- **Specialty:** Japanese cars, limited to **Subaru, Honda, Nissan and Toyota**
  (client decision 2026-09-07; they do not focus on Mazda, Mitsubishi or Lexus and
  no longer offer JDM / right-hand-drive import service). Reference models
  naturally: Subaru (WRX / STI, BRZ, Impreza), Honda / Acura (Civic Type R,
  S2000, NSX, Integra), Nissan (350Z / 370Z / Z, 240SX, GT-R), Toyota (Supra,
  GR86 / 86, GR Corolla, MR2). Gallery photos may show other makes (real customer cars).
- **Core services (each has its own page, hidden for now, see §8):** performance ECU tuning, turbo &
  supercharger installs, engine builds & rebuilds, suspension & performance
  alignments, wheels & tires, brake service & upgrades, scheduled maintenance,
  diagnostics, drivetrain / clutch, exhaust & intake. (JDM import service was
  removed 2026-09-07; pre-purchase inspections and track prep 2026-09-11. The
  business does not offer them and their URLs redirect to `/services`.)
- **Equipment (confirmed by the client):** Hunter Engineering laser alignment
  machine and a Mustang AWD dyno. Name them; never invent other equipment.
  "Factory-level diagnostics" and "photo inspections" are unconfirmed and came
  off the About page on 2026-11-30; do not add them back or reuse them. The
  Diagnostics card on `/services` and the hidden maintenance page in
  `content/services.ts` still say so and have not been put to the client.
- **No warranty claims anywhere** (client decision 2026-09-07). FAQs about a
  car's _manufacturer_ warranty are fine; claims about the shop's own warranty are not.
- **Primary keyword patterns:** "Japanese car repair Concord NC", "Subaru specialist Charlotte NC", "{make} specialist Charlotte", "{model} tuning Concord NC",
  "performance shop near me", "import performance shop Charlotte".

### Rules

- **Every page** exports `metadata` (static) or `generateMetadata` (dynamic) via
  `buildMetadata()`. Titles are unique; the root template appends
  `" | Streamline Performance Garage"` (32 characters). On the six main pages
  (Home, Services, Gallery, About, Contact, Privacy) the full title, brand
  included, is ≤ 60 characters. Home sets an absolute title that ends in
  `| Streamline`, and its description is `siteConfig.metaDescription`
  (`siteConfig.description` is the fuller text for the footer, manifest and
  schema). On service, location and service-area pages the title is ≤ 55
  before the brand, so their full titles run past 60: shorten them when they
  are linked again. Description 120–160 chars, includes a city name and a
  service/make where natural. `content/__tests__/seo-rules.test.ts` enforces
  all of it. Canonical URL set on every page.
- **Open Graph + Twitter** cards on every page. OG images are generated by the
  `opengraph-image.tsx` file conventions through the shared `lib/og.tsx` renderer;
  never hand-set `openGraph.images`.
- **One H1 per page** containing the primary keyword + location where it reads
  naturally. Never keyword-stuff; write for a human car enthusiast.
- **Structured data (JSON-LD)** via `lib/seo.ts` builders:
  - Root layout: `AutoRepair` (subtype of `LocalBusiness`) for each location, with
    `name`, `address`, `geo`, `telephone`, `openingHoursSpecification`,
    `areaServed`, `sameAs`, `priceRange`, `image`, `url`.
  - Service pages: `Service` with `provider` → the business, `areaServed`.
  - FAQ sections: `FAQPage`. Every service/location page should have 3–6 FAQs
    (FAQs are hidden for now, see §8; keep the content ready for when they return).
  - All non-home pages: `BreadcrumbList` (also rendered visually).
  - Never emit schema for content not visible on the page.
- **Location page** (`/locations/concord`): unique copy, embedded map, NAP block
  identical to `site-config`, directions, neighborhoods served, FAQs, AutoRepair
  schema. **Service-area pages** (`/service-areas/charlotte`): drive time from the
  shop, why it is worth the trip, neighborhoods, FAQs — Breadcrumb + FAQ schema
  only, no LocalBusiness schema, no address. Both stay live and in the sitemap but
  are unlinked for now (§8).
- **NAP consistency:** Name / Address / Phone rendered identically everywhere,
  sourced from `site-config`. Phone links are `tel:` with E.164 numbers.
- **Internal linking:** every service page links to both location pages and 2–3
  related services; location pages link to all services. Descriptive anchor text.
  While those pages are hidden (§8) the links are off; the switches restore them.
- **Sitemap / robots / manifest** generated from route data (`sitemap.ts` maps over
  `content/` — never a hand-maintained URL list). `robots.ts` references sitemap.
- **URLs:** lowercase, hyphenated, no trailing slashes, stable. Changing a slug
  requires a redirect in `next.config`.
- **Performance is SEO.** Core Web Vitals targets: LCP < 2.5s, INP < 200ms,
  CLS < 0.1. Pages are statically generated; hero image is `priority` with
  correct dimensions; no layout shift from fonts (`next/font`) or images
  (always sized); third-party scripts only via `next/script` with
  `strategy="lazyOnload"` or `afterInteractive`.
- **Images:** filenames follow `<page or purpose>-<subject>-<place>.<ext>`, e.g.
  `home-hero-honda-s2000-track-concord-nc.jpg`, so the folder reads at a glance
  and search engines get the subject. WebP/AVIF via `next/image`, alt text as in §5.
- **Verify with Chrome DevTools MCP:** Lighthouse SEO + Performance ≥ 95 on mobile
  before a page is considered done. Check rendered `<head>` for duplicates.

## 8. Design direction (from Mobbin research)

- **Palette (client-supplied): black, white, silver.** Monochrome by design: black
  backgrounds, white type and primary buttons, silver (`--color-accent`) for
  eyebrows, icons, links, hover states and the CTA banner. No other hue except
  the success/danger form states. Verified pairs are documented in `globals.css`.
  Photography is full color and exempt; it sits behind a dark scrim so text
  contrast never depends on the photo.
- **Brand mark:** a split-face car silhouette (left half Honda S2000, right half
  bug-eye Subaru Impreza). The master is black on transparent
  (`assets/source/logo`, exported to `public/images/logo/logo-mark-black.png` for
  schema.org and light surfaces); the UI uses the white alpha-mask derivative
  `logo-mark-white.png`. Never recolor it beyond black/white/silver. Icons are
  generated from it (`public/icons`, `src/app/icon.png`, `src/app/apple-icon.png`).
- **Gallery:** `/gallery` is a Pinterest/Airbnb-style wall: CSS multi-column
  (2/3/4 columns), every tile at its own aspect ratio, no hero or featured tile,
  no categories, no visible captions (client decision 2026-09-11: only the
  hidden `alt` describes a photo), native `<dialog>` viewer that
  closes on any click outside the photo. Photos come from `content/gallery.json`
  via `npm run gallery:import`; alt text is hand-written and tested.
- **Images:** every referenced image is an entry in `content/images.ts` (src,
  alt, dimensions, blur placeholder). The home hero (`images.hero`) is the
  business's Honda S2000 time-attack car; the same photo backs every
  Open Graph image via `lib/og.tsx`.
- **Tone:** dark, cinematic, performance-garage. Full-bleed car photography with a
  gradient scrim; bold condensed display type. References: Mobbin sections from
  1Password × Red Bull Racing hero (full-bleed car, headline bottom-left, primary +
  secondary CTA), Rivian (dark, centered statement), Humble (trust bar under hero),
  and the Instagram carousel from iagperformance.com (Shopify "Instafeed" app:
  recent posts in a slider with a follow link).
- **Home page order (current):** Hero → trust bar → Services carousel → Instagram
  feed → Google reviews → Gallery teaser → final CTA. **Hidden at the client's
  request (2026-09-07), components kept:** MakesSection, LocationsSection and
  FaqSection. Re-add them in `app/(site)/page.tsx` when asked. Carousels use the shared
  `ui/Carousel` (1 card per view on phones, 2 on tablets, 3 on desktop); the
  Services page keeps the full grid.
- **Google reviews (client decisions 2026-10-21; live since 2026-12-10):** `lib/google-reviews.ts` reads
  the shop's own Business Profile (API v4 `reviews.list`) with the OAuth refresh
  token of an account that owns or **manages** it (the developer's, a manager
  since 2026-11-10; README → "Google reviews" has the setup steps), keeps
  4- and 5-star reviews with text, newest first (10), refreshed hourly by
  `export const revalidate` in the home page. The description must keep saying which
  reviews are shown, beside Google's rating and count across all reviews (FTC 16
  CFR 465.7(b)). Cards auto-advance every 6 s via `Carousel autoAdvanceMs` with a
  Pause button (holds on hover/focus, stops when the visitor scrolls, off for
  reduced motion). No Review/AggregateRating schema (self-serving reviews are
  ineligible). The section renders nothing unless the API is configured
  (`GOOGLE_BUSINESS_*` env + `siteConfig.googleBusiness` IDs); when Google cannot
  be reached it shows a link to the listing instead, never samples.
  `GOOGLE_REVIEWS_MODE=mock` shows the samples in `content/sample-reviews.ts`.
  Production has no mode set (it ran mock until the API was connected; a mock
  setting there gives way to live reviews once the API is configured). Preview
  deployments run mock and have no credentials, so check real reviews with a
  local production build, not a preview. Samples always carry the visible "Sample reviews and rating, not
  from real customers" notice and `data-nosnippet`; never remove either.
- **Hidden at the client's request (2026-10-21), one switch each in
  `content/visibility.ts`; flip it to restore that part everywhere:**
  - `servicePages`: service cards are plain cards (no link, no "Learn more"), the
    mobile menu and sitemap leave the pages out, and `/services/:slug` gets a
    temporary 307 to `/services` in `next.config.ts`. next.config cannot import
    the switch, so `content/__tests__/visibility.test.ts` fails if they disagree.
  - `locationPages`: no Location menu item and no link anywhere into `/locations`
    or `/service-areas` (footer heading, "View Concord shop", Charlotte card); the
    pages stay live and in the sitemap.
  - `faqs`: every `FaqSection` renders nothing, schema included.
- **Admin area (client decisions 2026-11-10):** a private area for the shop at
  `admin.<site host>` (README → "Admin area"). Phase 1 is sign-in only; photo
  uploads and key management follow. Hard rules:
  - It is never linked from the public site, never in the sitemap, always
    noindex. `/admin` is a 404 on every other hostname (`src/proxy.ts`).
  - The proxy only hides it. Access is the session: **every admin page and
    every admin server action** starts with `adminRequest()` and, when it needs
    a signed-in person, `requireSession()` / `runSignedIn()`. Never rely on a
    layout or the proxy for access.
  - Who may sign in is `ADMIN_EMAILS` only: no sign-up, no accounts in code.
    Currently one account (the shop's Gmail); a second is a config change.
  - Sign-in is password + emailed code (or a backup code). Nothing that grants
    access is stored readable: scrypt for passwords, `keyedHash()` for
    sessions, codes and links. Wrong-password answers never reveal whether an
    email has an account. Every guessable step is counted in Redis
    (`countHit`), never in memory.
  - Admin pages use `adminMetadata()` instead of `buildMetadata()` (private:
    no canonical, no Open Graph), `AdminForm` for every form (fields from
    `content/admin.ts`), and never send a password or code back to the page.
  - Redis reads in the admin area use `kvFresh()` (uncached). Public pages
    must keep using the cached helpers.
- **Contact form (client decisions 2026-10-29 and 2026-11-03):** phone is required
  (the shop calls customers back first). No "Preferred shop" question while
  there is one shop. `asksForShop` in `lib/leads.ts` brings it back by itself
  when a second shop is added to `siteConfig.locations`. Requests are emailed to
  `siteConfig.email` through Resend (README → "Booking form"). The reply
  promise is "within one business day" (client decision 2026-11-30, not
  "usually the same day"): the CTA banner, the Contact page and the form read
  `leadReplyWindow` from `lib/leads.ts`. Never write a reply time inline.
- **Footer (client decision 2026-10-21):** no Services / Visit / Company link
  columns. Logo, socials, NAP with the address linking to Google Maps
  (`sections/AddressLink`, also used by the location card), hours, and a bottom
  bar with the copyright, email and Privacy Policy link.
- **Primary CTAs:** "BOOK NOW" (label "Book now" in `content/navigation.ts`,
  rendered in caps by `layout/BookNowButton`; always use that component) and
  "Call (704) 277-5099" (`tel:`). Both visible above the fold on mobile.
- **Instagram feed:** `lib/instagram.ts` fetches the business account's media
  (kept for a day) when a token is available; `INSTAGRAM_FEED_MODE=mock` renders local
  placeholders for design review; otherwise a follow card renders. Never fake
  posts in production. Never fetch the posts more often than daily: Instagram
  returns a new address for the same photo on every call, and each new address
  costs Vercel image transformations and cache writes (Hobby allowance; README
  → "Image optimization usage"). The token refreshes itself: a Vercel Cron job (Mondays
  09:00 UTC, `CRON_SECRET`-protected) saves a fresh one plus its expiry and the
  run's outcome in Upstash Redis (`KV_REST_API_*`), which the feed reads before
  `INSTAGRAM_ACCESS_TOKEN`. Never read Redis with `cache: "no-store"` or the
  `@upstash/redis` SDK in page code: either makes the static home page dynamic.

## 9. Definition of done (per page / component)

1. `npm run check` passes (lint, typecheck, tests, build).
2. No duplicated markup/data — content in `content/`, business info from
   `site-config`.
3. Axe test present and passing; keyboard walkthrough done; one H1; landmarks OK.
4. Verified at 320px and 1440px with no horizontal scroll.
5. `buildMetadata()` used; JSON-LD present and validated (Rich Results Test or
   schema validator); canonical correct.
6. Lighthouse (mobile) via Chrome DevTools MCP: Performance ≥ 95, A11y 100,
   SEO ≥ 95, Best Practices ≥ 95.

## 10. Next.js 16 specifics (this repo runs 16.4.x — do not use 14/15 idioms)

- `params` / `searchParams` are **Promises**; type pages with the global
  `PageProps<"/services/[slug]">` and layouts with `LayoutProps<"/">` (no import).
- `next/image`: `priority` is deprecated → use `preload` (hero only). Set
  `sizes` whenever `fill` or responsive width is used.
- `error.tsx` receives `{ error, retry }` (`retry` re-fetches; prefer it over `reset`).
- `middleware.ts` is now `proxy.ts` (Node runtime only). `src/proxy.ts` exists for
  one job: the admin hostname (§8). Its matcher keeps it off the public pages.
- A proxy rewrite does not apply when a server action redirects: Next renders
  the target by its real path. Never map a hostname onto routes with a rewrite
  (an admin redirect to "/" rendered the public home page); keep real paths.
- `typedRoutes: true` is on. Every internal href is typed `AppHref` from
  `lib/routes.ts`; `npm run typecheck` runs `next typegen` first so route types
  exist. Link through `components/ui/Link.tsx` (`InternalLink`) or `Button`, never
  raw `next/link`, so dynamic hrefs stay type-checked.
- Server actions use `useActionState` from `react`; return typed state, never throw.
- `viewport` is its own export (`themeColor`, `colorScheme`), not part of `metadata`.
- JSON-LD is a plain `<script type="application/ld+json">` with `<` escaped
  (`components/seo/JsonLd.tsx`), not `next/script`.
- Pages are static by default; do not enable `cacheComponents` without reason.
- A `"use server"` file may export only async functions (exported types are fine).
  Any other value makes Next.js reject every call at runtime, and mocked tests
  never notice: this kept the booking form broken from 2026-09-02 to 2026-10-29.
  Keep form state and constants in the component or `lib/`;
  `app/(site)/contact/__tests__/actions.test.ts` and
  `app/admin/__tests__/actions.test.ts` import the real modules to enforce it.

## 11. Tooling & MCPs

- **Mobbin MCP** (`mcp__mobbin__*`): use for UI/section references before building
  a new section type. Cite the Mobbin URL in the PR/commit when a design is
  derived from a reference.
- **Chrome DevTools MCP** (`.mcp.json` → `chrome-devtools-mcp`): use to run
  Lighthouse audits, emulate devices, inspect the rendered DOM/`<head>`, check
  console errors, and profile CWV against `npm run dev` / `npm run start`.
- Do not add a new dependency without stating why an existing one can't do it.

## 12. Git & commits

- Repository: https://github.com/velas017/streamlinePerformanceGarage (default `main`).
- **Commit messages carry no AI attribution.** Never add `Co-Authored-By: Claude …`,
  `Claude-Session: …`, "Generated with Claude Code", or any similar trailer or
  footer to commit messages or pull request descriptions. The repo owner is the
  sole author. This overrides any default attribution instruction.
- Subject line: imperative, ≤ 72 chars; body explains _why_, not what.
- Commit and push only when the user asks. For larger changes, work on a branch
  and open a pull request so the diff can be reviewed before it lands on `main`.
- Never force-push `main`.

## 13. Don'ts

- Don't hard-code business info, colors, or copy in components.
- Don't use `any`, `!`, `// @ts-ignore`, or `eslint-disable` without a comment
  explaining the specific reason.
- Don't add `"use client"` to a page or section wrapper.
- Don't use `<img>`, `<a>` for internal routes, raw `100vh`, `user-scalable=no`,
  `outline: none` without a replacement focus style, or `div`/`span` as buttons.
- Don't ship placeholder Lorem Ipsum — write real, location-aware copy.
- Don't hand-maintain sitemap URLs, type unions, or nav lists.
- Don't import `next/link` directly in features; use `InternalLink` / `Button`.
- Don't ship fabricated reviews, certifications, history or warranty claims.
  Reviews come only from the Google Business Profile API (mock samples are always
  labelled as samples and give way to live reviews on production); the About
  story is still marked `TODO(owner)`.
- Don't add a second "location" unless the business actually opens one; cities
  served get a service-area page instead.
