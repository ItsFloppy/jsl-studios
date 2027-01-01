# CLAUDE.md — JSL Studios

Source of truth for working on this repo. Read it before changing code. The architecture
deliberately mirrors `C:\Users\marti\Dev\Perso\chantemiel-v2` (Next.js + embedded Sanity
Studio + ISR + static fallback): when in doubt about a pattern, check how chantemiel does it
and copy it, unless a constraint below says otherwise.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript strict. No Tailwind: one stylesheet,
  `app/(site)/site.css`, carried over from the static site.
- Sanity 7 with the Studio embedded at `/admin` (`next-sanity`), dataset `production` (public,
  free plan).
- Netlify with `@netlify/plugin-nextjs`, on a dedicated account (credit-based free plan).
- Node ≥ 22.12 (`.node-version`).

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Dev server, http://localhost:3000 (Studio at /admin) |
| `npm run build` / `npm start` | Production build / serve it. ISR only runs here, not in dev |
| `npm run lint`, `npm run typecheck` | Must pass before committing |
| `npm run seed` | Dry run of `scripts/seed.ts`; `-- --yes` writes |
| `npm run content:v2` | Dry run of `scripts/content-v2.ts` (V2 content, already applied: refuses to write again) |
| `npm run content:v3` | Same for `scripts/content-v3.ts` (V3 content, already applied) |
| `npm run content:v4` | Dry run of `scripts/content-v4.ts` (cards per row on /productions, team order); `-- --yes` writes, after the deploy |
| `npm run content:v5` | Dry run of `scripts/content-v5.ts` (home carousel → `homeFrame` documents); `-- --yes` writes, after the deploy |

## Environment

| Variable | Where | Use |
| --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `.env.local`, Netlify | Unset → the whole site renders `lib/data.ts` |
| `NEXT_PUBLIC_SANITY_DATASET` | `.env.local`, Netlify | `production` |
| `SANITY_API_TOKEN` | `.env.local` only | Editor token for `scripts/` (seed, content update). Never `NEXT_PUBLIC_`, never on Netlify |
| `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID` | `.env.local`, Netlify (secret) | Newsletter (`app/api/newsletter/route.ts`). Never `NEXT_PUBLIC_` |

## Routes

| Route | Source | Rendering |
| --- | --- | --- |
| `/` | `getHomeFrames()` (carousel), static copy | ISR 60 s |
| `/studios` | `getFilms()` | ISR 60 s |
| `/productions` | `getProductionCategories()` | ISR 60 s |
| `/about` | `getTeamGroups()`, `getNetwork()` | ISR 60 s |
| `/justin-souriau-levine` | static copy | static |
| `/admin/[[...tool]]` | Studio | static shell (`force-static`) |
| `/api/newsletter` | Mailchimp (server side) | POST only, dynamic |

`/x.html` URLs of the old static site redirect (308) to `/x`, and the former `/production` and
`/production.html` to `/productions` (`redirects()` in `next.config.ts`). The Studio's former
`/studio` redirects (307) to `/admin`.

## Sanity

- Types: `homeFrame` (home carousel), `film`, `productionCategory`, `productionProject`, `person`, `teamGroup` (members are
  `teamMember` objects: person reference + role; `compact` shows names only, for the board),
  `networkSector` (`highlight` puts its partners in a row above the mosaic, out of the
  filters), `partner`. Every ordered type
  has an `ordre` number field (`sanity/schemaTypes/fields.ts`); queries sort by
  `ordre asc, _createdAt asc`.
- Studio labels and descriptions are in French (the editors are French); content and field
  names are in English, like the site.
- **Checklist for a new document type:** `sanity/schemaTypes/<type>.ts` → `sanity/schemaTypes/index.ts`
  → `sanity/structure/index.ts` (or it shows nowhere in the Studio) → `lib/types.ts` →
  `lib/sanity.queries.ts` (query + normalise + static fallback) → `lib/data.ts` →
  `scripts/seed.ts` (document IDs come from `ids` in `scripts/shared.ts`).
- Every `getX()` falls back to `lib/data.ts` when Sanity is unset or empty. A failing fetch
  falls back too during a build and in dev, but on the live site it throws: ISR then keeps the
  last good page and retries a minute later, rather than putting the static content back
  online (`fetchOr()` in `lib/sanity.queries.ts`). So `lib/data.ts` must never hold
  placeholders a visitor could see.
- `getX()` also normalises whatever comes back: a field can always arrive null through GROQ,
  and a render that throws freezes the page in ISR (the old copy stays cached, every
  regeneration fails). Links are kept only if http(s) (`url()`), SVG images are dropped.
- **Deploy code before changing the shape of data in the dataset**, for the same reason.
- Icons come from per-icon subpaths: `import { UserIcon } from '@sanity/icons/User'`. The root
  entry of `@sanity/icons` v5 no longer exports them (it type-checks, as `never`, but breaks the
  build). Same trap in `@sanity/ui` v4 for what lives in a subpath: `useToast` comes from
  `@sanity/ui/toast`.
- The film stills field handles file drops itself (`sanity/components/FilmStills.tsx`): Sanity
  6.18's own drop of several files onto an array of images added nothing, or threw.

## Constraints

- **Page scripts run after hydration.** `lib/behaviors/site.ts` and `about.ts` (ported from the
  static site's JS), and `studios.ts` (the scroll story of `/studios`, started by `initSite()`)
  change the DOM directly. They are started by `components/Behaviors.tsx` in a
  `useEffect`, placed last in each page. Never let them run before hydration, and keep their
  `started` guards (React StrictMode runs effects twice in dev).
- **Data reaches the scripts through markup or props**, never through hard-coded tables: the
  team carousels are rendered whole (`components/TeamGroup.tsx`) and only posed by script
  (`lib/behaviors/team.ts`), the mosaic receives `NetworkTile[]` from `/about`.
- **Plain `<a>` for internal links**, not `next/link`: full page loads, as the scripts expect,
  and no background prefetch spending Netlify requests.
- **`data-page` lives on `.page-root`** (`components/PageShell.tsx`, `display: contents`), not on
  `<body>`: the root layout is shared with the Studio and cannot know the page.
- **Root layout stays bare.** `app/layout.tsx` is shared with the Studio; site CSS, header and
  footer belong to `app/(site)/`.
- **Visitors never contact a third party.** Sanity images go through `/_next/image` (built with
  `croppedUrl()` / `fullUrl()` from `lib/sanity.image.ts`; `optimisedSrc()` for images a script
  swaps in). Fonts are self-hosted (GDPR: no Google Fonts). Third-party services (Mailchimp) are
  called from a route handler, never from the page. Do not add a third-party origin to the
  site CSP without asking.
- **CSP** is in `next.config.ts`: one policy for the site, a looser one for `/admin`. No inline
  `style=` in server-rendered site markup beyond what next/image adds; scripts set styles through
  `element.style`.
- **Security.** `npm audit` stays at zero. Newsletter: keep the content type, origin and size
  checks, and the rate limit in `netlify/edge-functions/`; never log an address. GitHub Actions
  are pinned to a commit SHA, with the version in a comment (Dependabot updates both). The repo
  is public: nothing secret in it, ever.
- **Responsive.** Page gutter and sticky-bar heights come from `--gutter`, `--head-h` and
  `--tabs-h` in `site.css`: never hard-code 74px or 130px again. Full-screen heights use `svh`
  (after a `vh` fallback line). The home hero lays out from its own shape, through a container
  query (`container: hero`), not a media query. Check changes at 360, 390, 768 px and in
  landscape (844×390), not only on desktop.
- **Phone layout** (feedback of 2026-12-30): upright up to 600px, on its side 601 to 950px, all in
  the `Phones` chapter at the end of `site.css`. Nothing in it may reach a wider screen. Wordings
  that differ by screen are both in the markup (`.on-wide` / `.on-phone`). The phone's menu is
  `components/SiteMenu.tsx`; "Our vision" is a carousel up to 600px (`carouselBind()`).
- **Netlify credits** (300/month, the account pauses when they run out): no deploy per publish
  (ISR handles content), no prefetching, images through the image CDN at the size displayed.
