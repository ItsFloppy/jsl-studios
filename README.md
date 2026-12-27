# JSL Studios — website

The JSL Studios site, built from
[the design project](https://claude.ai/design/p/8ac94c6f-5896-42b3-ba35-986f3650a647), as a
Next.js (App Router, TypeScript) app with an embedded Sanity Studio at **`/admin`**.

Films, production projects, the team and the network are edited in the Studio and appear on
the site within about a minute, with no rebuild. The rest of the copy (home page, story,
Justin's page, contact) lives in the page components. The architecture mirrors
`Perso/chantemiel-v2`; `CLAUDE.md` is the reference for working on the code.

## Running it

```
npm install
npm run dev
```

Before the first run, create `.env.local` (ignored by git) with:

```
NEXT_PUBLIC_SANITY_PROJECT_ID=q9eq1v3z
NEXT_PUBLIC_SANITY_DATASET=production
# Only for npm run seed: an Editor token from sanity.io/manage → API → Tokens
SANITY_API_TOKEN=
```

Open <http://localhost:3000/>; the Studio is at <http://localhost:3000/admin>. Node 22.12 or
newer is required (Sanity's minimum).

Without `NEXT_PUBLIC_SANITY_PROJECT_ID` the site still runs, entirely on the static content of
`lib/data.ts` (the site as it was before Sanity); `/admin` then says what is missing.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` then `npm start` | Production build, served locally. ISR (the 60 s refresh) only runs in this mode, not in `dev` |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run seed` | Dry run of the dataset seed; `npm run seed -- --yes` writes it (see below) |
| `npm run content:v2` | Dry run of the V2 content update; `npm run content:v2 -- --yes` applies it (see below) |
| `npm run content:v3` | Same for the V3 content update |
| `npm run content:v4` | Same for the V4 content update |
| `npm run content:v5` | Same for the V5 content update (home carousel into Sanity) |

## Editing content

Everything is under <https://the-site/admin>, after signing in with a Sanity account invited to
the project:

| Studio section | On the site |
| --- | --- |
| **Studios → Films** | `/studios`: one card per film, alternating left and right |
| **Productions → Projets / Catégories** | `/productions`: one section per category (Campaigns, Runway films, Commercials, Selected credits), one card per project |
| **Équipe → Groupes / Personnes** | `/about#team`: the groups (Board, Team, Consultants) and the people in them |
| **Network → Partenaires / Secteurs** | `/about#network`: the institutional partners' row, the mosaic and its filter buttons |

- **Publishing.** Changes go live when published (not while in draft), within about 60 s.
- **Order.** Lists follow their `Ordre` field, smallest first; leave gaps (10, 20, 30…) to slot
  things in. Members of a team group follow the order of the group's list (drag and drop).
- **People and roles.** A person is entered once (name, portrait, bio); the role belongs to
  the group membership, because the same person can have a different role in each group.
  A new person can be created straight from a group's member list. A group marked *Liste
  compacte* (the board) shows names only: its first member with their role, then a grid
  of names, with no portrait or bio.
- **Films.** Each fact shows only when filled in: rating, release year (or, without one,
  the status, e.g. "In post-production"), director, director of photography, cast (4 to 6
  names: the rest is on IMDb). Buttons: IMDb, trailer, Watch the movie.
- **Projects.** A card reads brand, title, then the season ("New York FW SS27") or, without
  one, its category's label. A category with no project is hidden (Selected credits, for now).
- **Partners.** The tile size comes from *Relation* (client is largest) plus *Notoriété*
  (1–5). A light logo drawn for dark backgrounds needs *Inverser les couleurs du logo*. With
  no logo, the tile shows the name in type. A sector marked *Mettre en avant* (Institutional
  partners) is not a filter: its partners show as a row of equal tiles above the mosaic.
- **Images.** Set the hotspot (focal point) on stills, thumbnails and portraits: the site crops
  them to 16:9 or 4:5 around it; use the crop to cut a still's black bars. An empty optional
  field (year, cast, IMDb, trailer or Watch the movie link, video link) leaves its line or button
  out.
- **Film stills.** Several at once: *Ajouter plusieurs images*, or drop the files on the list
  (they go to the end, in order). An empty alt text reads « <title> — still » on the site; the
  field shows it greyed.

Editors are invited from sanity.io/manage (the free plan has 20 seats).

### Seeding a fresh dataset

`scripts/seed.ts` pushes the content of `lib/data.ts` into the dataset and uploads its images
from `public/`. It needs an Editor token in `.env.local` (`SANITY_API_TOKEN`). Documents get
stable IDs (`film-back-to-the-present`, `person-gordon-caplan`…) and are created with
`createIfNotExists`, so running it again never overwrites what was edited in the Studio.

### V2 content update

`scripts/content-v2.ts` brings the existing dataset in line with `lib/data.ts` after the V2
review: film facts, the new production categories (the two old ones are deleted once
empty), the new people and each group's members and roles, the compact board, the shorter
sector names and the institutional partners. It never touches portraits, bios, logos or
the mosaic's partners. **Deploy the code first**, then run `npm run content:v2` (dry run) and
`npm run content:v2 -- --yes`. It warns about unpublished drafts of the documents it
changes: discard those in the Studio first, or publishing them would put the old values
back. Already applied: it now refuses to write again.

### V3 content update

`scripts/content-v3.ts` carries the V3 review into the dataset: the Planet of the Astronauts
and The Greatest Race casts, the film links set in `lib/data.ts`, four bios (Hugo Bonnain,
John Dima, Emma Kremer, Marvin Jay Levy), the Diane Jaffee and Marvin Jay Levy portraits
(only where no portrait is set yet) and the team roles. No field changes shape, so it can run
before or after the deploy. Already applied: it now refuses to write again.

### V4 content update

`scripts/content-v4.ts` sets how many videos each Productions row shows (only where the
Studio has no value) and the team order. Deploy the code first, then `npm run content:v4`
(dry run) and `npm run content:v4 -- --yes`.

### V5 content update

The home carousel moves into Sanity (type `homeFrame`, "Accueil → Carrousel" in the Studio:
an image and a title, used as its alt text).
`scripts/content-v5.ts` creates one document per image of `lib/data.ts` and uploads the images;
it does nothing if any frame is already in the dataset. Until then the home page keeps showing
the frames of `lib/data.ts`. Deploy the code first, then `npm run content:v5` (dry run) and
`npm run content:v5 -- --yes`.

## Layout

| Path | What it is |
| --- | --- |
| `app/(site)/page.tsx` → `/` | Home: split hero, "who we are", frame ring (Sanity), newsletter, contact |
| `app/(site)/studios/page.tsx` → `/studios` | Feature films (Sanity) |
| `app/(site)/productions/page.tsx` → `/productions` | Production projects by category (Sanity) |
| `app/(site)/about/page.tsx` → `/about` | Four tabs: story, team (Sanity), network (Sanity), contact |
| `app/(site)/justin-souriau-levine/page.tsx` | Founder profile |
| `app/(site)/site.css` | All site styling, including the `@font-face` rules |
| `app/admin/[[...tool]]/` | The embedded Studio |
| `app/api/newsletter/route.ts` | Newsletter sign-ups, passed on to Mailchimp from the server |
| `app/favicon.ico`, `icon.png`, `apple-icon.png` | Favicons, made from `brand/jsl-logo.png` (the 2000 px master, not served) |
| `components/` | Header, footer, page shell, cards, team group, network filter and partner row, `Behaviors` |
| `lib/sanity.queries.ts` | `getFilms()`, `getProductionCategories()`, `getTeamGroups()`, `getNetwork()` |
| `lib/data.ts`, `lib/types.ts` | Static fallback content, and the shapes pages render |
| `lib/behaviors/` | The page scripts (hero, reveal, cycling stills, tabs, team carousels, mosaic) |
| `sanity/` | Studio schema, structure and navbar; `sanity.config.ts` at the root |
| `scripts/seed.ts`, `content-v2.ts` … `content-v5.ts` | Dataset seed and content updates (`shared.ts`: their client, image uploads and document IDs) |
| `public/` | Fonts, images (crops, team portraits, partner logos, the header and footer logo) |
| `next.config.ts` | Security headers, cache headers, redirects from the old `.html` URLs, image sources |
| `netlify/edge-functions/` | Rate limit of the newsletter route |
| `.github/` | CI (lint, typecheck, build, dependency audit), CodeQL and Dependabot |
| `docs/leaving-squarespace.md` | Moving the domains and Google Workspace off Squarespace (in French) |

## How it works

- **Data.** Each `getX()` returns Sanity's published content, normalised to `lib/types.ts`, so
  a bad document can never take a page down (a render that throws would freeze it in ISR). It
  falls back to `lib/data.ts` when Sanity is not configured or returns nothing. When Sanity
  cannot be reached, a build falls back too, but a regeneration on the live site fails on
  purpose: ISR keeps serving the last good page and tries again a minute later.
- **Freshness.** `/studios`, `/productions` and `/about` set `revalidate = 60`: a page is
  regenerated at most once a minute, on the next visit after the minute has passed. No
  webhook, no rebuild, no deploy credit spent on a publish.
- **Images.** Sanity images are requested with the editor's crop and hotspot applied, then
  served through `/_next/image` (Netlify Image CDN on Netlify): visitors never contact
  `cdn.sanity.io`, and get AVIF or WebP at the size they need. Only this project's dataset is
  accepted as a source (`remotePatterns` in `next.config.ts`).
- **Page scripts.** The behaviours ported from the design manipulate the DOM directly, so
  `components/Behaviors.tsx` starts them only once React has hydrated the page: a change made
  before hydration would be seen by React as a mismatch and undone.
- **Full page loads.** Internal links are plain `<a>`, not `next/link`, as on the static site:
  the page scripts bind once per document, and background prefetching would spend Netlify
  requests for nothing.

## How the design maps onto the build

The design's `state.page` switch became separate pages, and `state.tab` on the About screen
became `#story` / `#team` / `#network` / `#contact` hash routing, so every view has its own URL
and the browser's back button steps back through the tabs.

Behaviour ported from the design's component class:

- **Split hero** (`lib/behaviors/site.ts`): hovering biases the clip-path 64/36; clicking wipes
  the chosen half to full width and then navigates. The Studio and Production nav links drive
  the same wipe; a Ctrl/Cmd/Shift/middle click on them is left to the browser. Coming back with
  the Back button can restore the page from the back/forward cache mid-wipe, so a `pageshow`
  handler puts the hero back to rest.
- **Scroll reveal**: `IntersectionObserver` with the design's `rootMargin`/threshold, its
  per-element `data-delay`, the 4-second safety timeout, and the `prefers-reduced-motion`
  bail-out. Elements inside a hidden About tab wait for their tab to open.
- **Feature cards**: a film with several stills cross-fades through them on its own while its
  card is on screen (the two-image opacity swap of the design), pausing off screen and in a
  hidden browser tab; each fade starts once the next still is decoded. Reduced motion keeps
  the first still.
- **Frame ring**: the home carousel lays its frames on the inside of a cylinder (far and
  small in front, near and turned at the edges), sized from the screen's width, repeating the
  frames when there are too few to close the ring. The frame coming in front widens step by
  step from upright (4:5, cut down to its focal point) to 16:9. The ring turns slowly by
  itself, slower under the pointer, can be dragged (mouse or finger) and coasts on release. It
  stops off screen and in a hidden tab, and only turns by hand under `prefers-reduced-motion`.
- **Productions carousels**: a row shows `--n` large cards and, when it holds more, one small
  faded card on each side (the previous and the next), with the arrows over them. The arrows,
  a click on a small card, a swipe or the arrow keys move it by a screenful, in a loop (enough
  copies of the cards for those wrapping round to do it out of sight). A row that fits is a
  plain row, with no arrows.
- **Team** (`lib/behaviors/team.ts`): Justin's section with its pile of cards, the board as a
  grid of names, then one carousel per group. Every card is rendered with its portrait and bio
  (`components/TeamGroup.tsx`); the script only places them. The arrows or a click on a faded
  neighbour move the row, in a loop; a click on a card widens it over the row,
  its photo going out of focus behind the bio. A click anywhere, Escape or Enter closes it, and
  the row is then as it was: opening a card never moves it. Whoever has their own section above
  (Justin) is left out of the carousels.
- **Network mosaic**: the scoring (relationship + visibility → tile size), the seeded shuffle,
  the explicit dense-pack simulation with its two hole-patching passes, and the FLIP animation on
  filter change, as in the design. With the content seeded before V2, the layout was
  identical, tile for tile, to the static site's for all eight filters (V2 moved Dutchess
  Management out to the institutional partners' row). A partner without a site is a plain tile,
  not a link. The column count comes from `--cols` in `site.css`: 6, then 4 on a tablet and 3 on
  a phone, where the tiles are repacked (the widest narrowed to leave a column free).

Accessibility additions: the About tabs follow the ARIA tabs pattern (`role="tablist"`,
`aria-selected`, panels labelled by their tab, only the selected tab in the Tab order, arrow
keys/Home/End to move between tabs), the network filters use `aria-pressed`, team cards are
buttons (Enter opens and closes them), and the split hero is reachable by keyboard (left and
right arrows pick a side, Enter or Space opens it).

Search engines get a canonical URL on every page and `/sitemap.xml` (listed in `/robots.txt`),
both built on the site's main address (`lib/site.ts`: Netlify's `URL` at build time), so the
`*.netlify.app` copies are not indexed as duplicates. Unknown URLs get the site's own 404 page
(`app/not-found.tsx`).

Until the site has its own domain, its main address is `<site>.netlify.app` and every page asks
not to be indexed (`IS_PROVISIONAL` in `lib/site.ts` for the meta tag, `next.config.ts` for the
`X-Robots-Tag` header). The first build after the domain is made primary on Netlify drops both,
and redirects the Netlify address to the domain (301; deploy previews are left alone).

Links shared on social networks show `app/(site)/opengraph-image.jpg` (1200 × 630) and its
`opengraph-image.alt.txt`: replace the file under the same name to change it.

## Deploying (Netlify)

`netlify.toml` builds with `npm run build` and the Next.js runtime (`@netlify/plugin-nextjs`).
Set on Netlify:

- `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`. Never `SANITY_API_TOKEN`:
  the site only reads public content. **Do not tick "Contains secret values"** on these two:
  their values are public by design (`NEXT_PUBLIC_` values are written into the pages' code,
  and the project ID is in every image URL), and Netlify's secret scanning would then fail
  the build on every occurrence, `production` included. A variable flagged as secret cannot be
  unflagged: delete it and create it again.
- `MAILCHIMP_API_KEY` and `MAILCHIMP_AUDIENCE_ID` for the newsletter (Mailchimp → Profile →
  Extras → API keys; Audience → Settings → Audience name and defaults → Audience ID). Server
  only: these two can, and the key should, be flagged as secret. Unset, the form answers that
  sign-up is unavailable. Sign-ups are double opt-in: Mailchimp emails a confirmation link.

In sanity.io/manage → API → CORS origins, add the site's origins **with credentials allowed**
(`http://localhost:3000`, the Netlify URL, the final domain): the embedded Studio calls Sanity
from the site's own origin.

The site runs on a Netlify account of its own, on the credit-based free plan (300 credits a
month, shared by every site on an account; once spent, the account's sites are paused until
the next month). Publishing in the Studio costs nothing; each production deploy costs 15
credits, so group merges into `main`; the rest goes on bandwidth (20 credits per GB) and
requests. Netlify warns as usage passes thresholds.

## Security headers

Set in `next.config.ts` for every route: Content-Security-Policy, HSTS, `nosniff`, a referrer
policy, a permissions policy, framing denied, and the cross-origin opener/resource policies.

- **Site pages:** everything from the site's own origin. Next requires two concessions over the
  static site: `script-src 'unsafe-inline'` (its pages ship inline script payloads, and a nonce is
  impossible on static and ISR pages) and `style-src 'unsafe-inline'` (next/image sets an inline
  style). `'unsafe-eval'` is added in development only, for React's error overlay.
- **`/admin`:** a separate, looser policy, since the Studio talks to Sanity directly (API and
  websockets on `*.sanity.io`, its UI font, user avatars from anywhere).
- **Third parties.** None on the site. Fonts are self-hosted, so no visitor data goes to Google
  Fonts and no consent banner is needed for them.
- **Content from Sanity.** The Studio validates links, but a write through the API skips that
  validation, and the network mosaic sets its links by script, out of React's reach. So
  `lib/sanity.queries.ts` keeps only `http(s)` links and drops SVG images (Sanity serves an SVG
  as uploaded, scripts included). This matters because the Studio shares the site's origin and
  keeps its login in the browser: script running on any page could take it.
- **Newsletter.** `/api/newsletter` only takes small JSON requests from the site's own pages,
  and logs no address. On Netlify, `netlify/edge-functions/newsletter-rate-limit.ts` limits it
  to 5 sign-ups a minute per visitor (the free plan allows two such rules per project).
- **Dependencies.** CI fails on a high or critical advisory, at each push and every Monday;
  Dependabot opens the updates; CodeQL scans the code. Next.js embeds its own copy of React
  Server Components, which `npm audit` cannot see: follow <https://nextjs.org/blog> too. The
  `overrides` of `package.json` patch what Sanity's CLI still pins to vulnerable versions:
  remove each once Sanity has caught up.
- **Image optimizer.** On Netlify, `/_next/image` is the Image CDN, which accepts any width and
  quality. Its sources are limited to this project's dataset, so it cannot be used to serve
  other Sanity projects' images from this domain, at this account's expense.
- **Caching.** Pages follow ISR. Next's own CSS and JS have hashed names and are cached
  forever. `/fonts` is cached for a year; `/assets` for a week, since those names carry no
  content hash: give a replaced file a new name if it must show up sooner.

## Images

Images managed in the Studio are resized and re-encoded for each visitor by the image CDN, but
Sanity stores the file **as uploaded**, at a public URL. **Strip metadata before uploading**: a
phone photo can carry the exact place it was taken. Re-saving with Pillow does it, for example:

```
python -c "from PIL import Image, ImageOps; im = ImageOps.exif_transpose(Image.open('in.jpg')).convert('RGB'); im.thumbnail((1920, 1920)); im.save('out.webp', quality=95, method=6)"
```

Upload the best file there is: the site encodes what it is given at quality 90
(`IMAGE_QUALITY` in `lib/sanity.image.ts`), so a file already compressed hard, or smaller than
it is displayed, stays soft whatever the site does. Sizes: team portraits at least 840 × 1050
(4:5), stills and thumbnails at least 1920 px wide (16:9), partner logos about 1200 × 560 PNG
with transparency.

The photos of Studios and About are in `public/assets/photos/` (WebP, 2400 px wide) and go through
`<Image>`. If the build serves one at its full weight, look for "is an animated image" in the
server log: Next takes any file whose data happens to hold the letters `ANIM` for an animation
and leaves it alone. Re-encoding it is enough.

The images in `public/assets/` (home reel, story, hero backgrounds) are the static site's,
already resized and stripped of metadata (43.6 MB down to 3.5 MB). The team, film, production
and logo files among them are also the seed's source.

## Dependencies

Dependabot opens grouped update PRs every week (Sanity packages together, Next and React
together), and CI checks each one.

`npm audit` reports vulnerabilities in `@sanity/cli` (js-yaml, smol-toml, braces…) and
`eslint-config-next`. They are in development tooling, which parses local files; none of it is
in what the site serves. **Do not run `npm audit fix --force`**: its "fix" downgrades `sanity`
to v5. They go away with upstream updates. To see what ships, use `npm audit --omit=dev`.

## Content still to supply or fix

In the Studio, once seeded:

- **Missing portraits:** Marvin Jay Levy, Perry Katz, Martin Weisberg, Marc Jacobson (the
  board shows names only, with no portrait on hover, and needs none).
- **Missing bios:** John Dima, Emma Kremer, Marvin Jay Levy, Perry Katz, Martin Weisberg,
  Marc Jacobson.
- **Name spellings to confirm:** "Louise Vilepellet" (her bio says Villepelet), "Theodore
  Verzat" (his bio says Théodore), "Robert G. Mckay" in the Back to the Present! cast.
- **Films:** the Planet of the Astronauts rating; the Planet of the Astronauts and The
  Greatest Race casts (4 to 6 names, Justin third); the trailer links.
- **Images:** 12 to 20 Back to the Present! stills, cropped free of black bars; Planet of the
  Astronauts and The Greatest Race stills.
- **Institutional partners:** logos and sites for Ausilia, SFF Law, Cummings & Lockwood and
  Scarpati Law.
- **Video links:** the three GFC projects and PUBLIC SERV-CE have none (their cards do not
  click through); the Selected credits category waits for its projects.

In the code:

- the footer's "Follow" column was removed while its links went to IMDb's, Instagram's,
  LinkedIn's and YouTube's home pages: add it back with JSL's own profile URLs;
- "Legal mentions · Privacy" in the footer is plain text: the legal notice and privacy policy
  pages still need writing, all the more now that the newsletter collects email addresses.
