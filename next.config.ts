import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

// The site's policy, carried over from the static site's _headers with two concessions
// Next forces: its pages ship inline <script> payloads (no nonce is possible on
// static/ISR pages), and next/image sets an inline style. Everything else stays first
// party: images go through /_next/image, so visitors never reach cdn.sanity.io.
// 'unsafe-eval' is development only: React uses eval for its dev error overlay.
const SITE_CSP = [
  "default-src 'none'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

// The embedded Studio is an editor-only app that talks to Sanity directly (API, live
// listeners over websockets, asset previews, its UI font, user avatars hosted anywhere),
// so it gets its own, looser policy.
const STUDIO_CSP = [
  "default-src 'none'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https://cdn.sanity.io",
  // The Studio's UI font (Inter) comes from design-system-static.sanity.io.
  "font-src 'self' data: https://*.sanity.io",
  // sanity-cdn.com: Sanity's module CDN, which the Studio asks for its latest version (the
  // "new version available" notice); blocked, it logs "Failed to fetch version for package".
  "connect-src 'self' https://*.sanity.io wss://*.sanity.io https://sanity-cdn.com https://*.sanity-cdn.com",
  "frame-src 'self' https://*.sanity.io",
  "worker-src 'self' blob:",
  "form-action 'self' https://*.sanity.io",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join('; ')

// Responses that are never pages. Opened directly, nothing in them may run: an SVG that got
// past the image optimizer would otherwise be a document on the Studio's own origin.
const INERT_CSP = "default-src 'none'; sandbox; frame-ancestors 'none'"

const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
]

// The pages the static site served as .html files; old links and bookmarks keep working.
const OLD_PAGES = ['studios', 'about', 'justin-souriau-levine']

// Only this project's images go through the image optimizer. On Netlify /_next/image is the
// Image CDN, which takes any width and quality: open to every Sanity project, it would serve
// anyone's images from this domain, and spend this account's credits doing it.
const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? ''
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
const SANITY_IMAGES = SANITY_PROJECT_ID
  ? [{ protocol: 'https' as const, hostname: 'cdn.sanity.io', pathname: `/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/**` }]
  : []

// The site's main address (lib/site.ts). Netlify sets URL during builds: its own *.netlify.app
// address until the site has a domain, then that domain.
const SITE_URL = process.env.URL ?? 'http://localhost:3000'
const ON_NETLIFY_ADDRESS = new URL(SITE_URL).hostname.endsWith('.netlify.app')
const HAS_DOMAIN = !!process.env.URL && !ON_NETLIFY_ADDRESS

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { SITE_URL },
  // A stray lockfile higher up the disk would otherwise be taken for the workspace root.
  turbopack: { root: __dirname },
  images: {
    remotePatterns: SANITY_IMAGES,
    localPatterns: [{ pathname: '/assets/**', search: '' }],
    // cdn.sanity.io answers directly; a redirect could only lead somewhere unlisted.
    maximumRedirects: 0,
    formats: ['image/avif', 'image/webp'],
    // IMAGE_QUALITY in lib/sanity.image.ts: the only quality allowed, so <Image> uses it by default.
    qualities: [90],
    // Next's own widths jump from 384 to 640: 576 fits the carousel cards and film stills,
    // drawn 500 to 565 pixels wide on phones and at 1440.
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 576],
  },
  async headers() {
    return [
      // Not before the opening: search engines wait for the real domain.
      ...(ON_NETLIFY_ADDRESS ? [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }] : []),
      // Rules are applied in order and a later one wins for the same header key, so the
      // Studio's policy below overrides the site's for /admin.
      { source: '/:path*', headers: [...SECURITY_HEADERS, { key: 'Content-Security-Policy', value: SITE_CSP }] },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: STUDIO_CSP },
          // Sanity's login may open a provider window; same-origin would cut it off.
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
      { source: '/_next/image', headers: [{ key: 'Content-Security-Policy', value: INERT_CSP }] },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: INERT_CSP },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      // Fonts never change under the same name. Images carry no content hash, so they
      // are cached for a week rather than forever: give a replaced image a new file name
      // if it must show up sooner.
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ]
  },
  async redirects() {
    return [
      // Once the site has its domain, its Netlify address leads there. Not the addresses of
      // deploy previews (<deploy>--<site>.netlify.app), which must stay reachable.
      ...(HAS_DOMAIN
        ? [{
            source: '/:path*',
            has: [{ type: 'host' as const, value: '(?!.*--)[a-z0-9-]+\\.netlify\\.app' }],
            destination: `${SITE_URL}/:path*`,
            statusCode: 301 as const,
          }]
        : []),
      { source: '/index.html', destination: '/', permanent: true },
      ...OLD_PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true })),
      // The Production page became /productions; its old addresses go straight there.
      { source: '/production.html', destination: '/productions', permanent: true },
      { source: '/production', destination: '/productions', permanent: true },
      // The Studio's former address, for the editors' bookmarks. Temporary (307): browsers cache a 308.
      { source: '/studio/:path*', destination: '/admin/:path*', permanent: false },
    ]
  },
}

export default nextConfig
