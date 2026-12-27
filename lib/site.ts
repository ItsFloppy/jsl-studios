/**
 * The site's main address, for canonical URLs and the sitemap. next.config.ts sets it at build
 * time from Netlify's `URL` (the custom domain once there is one), so deploy previews and
 * *.netlify.app copies point search engines at the real site. Localhost outside Netlify.
 */
export const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000'

/**
 * Until the site has its own domain, its main address is Netlify's: search engines are then
 * asked to leave it alone. Nothing to undo on opening day: once the domain is the site's main
 * one on Netlify, the next build has it as SITE_URL (next.config.ts does the same for the
 * X-Robots-Tag header, and starts redirecting the Netlify address).
 */
export const IS_PROVISIONAL = new URL(SITE_URL).hostname.endsWith('.netlify.app')
