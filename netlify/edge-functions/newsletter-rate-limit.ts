/**
 * Rate limit on newsletter sign-ups: every new address makes Mailchimp send an email, so an
 * open endpoint could be used to flood strangers' inboxes from JSL's account. A Next.js route
 * cannot declare a Netlify rate limit, an edge function can; this one does nothing else and
 * lets the request through to app/api/newsletter/route.ts. Over the limit, Netlify answers
 * 429 itself. Netlify only: no effect under `npm run dev` or `npm start`.
 */
export default async function newsletterRateLimit(): Promise<undefined> {
  return undefined
}

export const config = {
  path: '/api/newsletter',
  method: 'POST',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
