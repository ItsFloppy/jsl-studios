import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'

/**
 * Newsletter sign-ups from the sign-up form (components/Newsletter.tsx, newsletterBind() in lib/behaviors/site.ts),
 * passed on to Mailchimp from the server: the visitor's browser only ever talks to this
 * site, and the site CSP stays first party.
 *
 * Double opt-in: a new address goes in as "pending" and Mailchimp emails it a confirmation
 * link, which is the record of consent. PUT on the member's hash rather than POST, so
 * signing up twice is not an error.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status })
}

// An email address and an empty trap field fit in far less.
const MAX_BODY = 2048

/** The JSON object sent, or null: not an object, not JSON, or over MAX_BODY (reading stops there). */
async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.body) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      size += part.value.byteLength
      if (size > MAX_BODY) {
        void reader.cancel().catch(() => {})
        return null
      }
      chunks.push(part.value)
    }
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export async function POST(request: Request) {
  // Only this site's own form: a page elsewhere cannot send JSON here without a CORS preflight,
  // which is never granted, and current browsers also say where a request comes from.
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (type !== 'application/json') return fail('Unsupported request.', 415)
  const from = request.headers.get('sec-fetch-site')
  if (from && from !== 'same-origin') return fail('Unsupported request.', 403)

  const body = await readBody(request)
  if (!body) return fail('Unsupported request.', 400)

  // Trap field, invisible to a person: a bot that fills it is told it worked rather than
  // that it was caught.
  if (body.website) return NextResponse.json({ ok: true })

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  if (email.length > 254 || !EMAIL_RE.test(email)) return fail('This email address does not look valid.', 400)

  const key = process.env.MAILCHIMP_API_KEY ?? ''
  const audience = process.env.MAILCHIMP_AUDIENCE_ID ?? ''
  // The key ends with its data centre ("…-us21"), which is also the API's host name.
  const dc = key.split('-').pop() ?? ''
  if (!key || !audience || !/^[a-z]+\d+$/.test(dc)) {
    console.error('newsletter: MAILCHIMP_API_KEY or MAILCHIMP_AUDIENCE_ID is missing or malformed')
    return fail('Sign-up is unavailable right now. Please try again later.', 503)
  }

  const hash = createHash('md5').update(email.toLowerCase()).digest('hex')
  let res: Response
  try {
    res = await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${encodeURIComponent(audience)}/members/${hash}`, {
      method: 'PUT',
      headers: {
        Authorization: `Basic ${Buffer.from(`jsl:${key}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email_address: email, status_if_new: 'pending' }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch (err) {
    console.error('newsletter: Mailchimp unreachable', err instanceof Error ? err.name : 'unknown error')
    return fail('Sign-up is unavailable right now. Please try again later.', 502)
  }
  if (res.ok) return NextResponse.json({ ok: true })

  const detail = (await res.json().catch(() => null)) as { title?: string } | null
  // Not Mailchimp's `detail`: it can quote the address, and personal data stays out of the logs.
  console.error('newsletter: Mailchimp', res.status, detail?.title)
  // 400: Mailchimp refuses this address (it looks fake, or its owner unsubscribed or had it
  // deleted, and only they can sign up again from Mailchimp's own form).
  if (res.status === 400) return fail('This address cannot be signed up. Please try another one.', 400)
  return fail('Sign-up is unavailable right now. Please try again later.', 502)
}
