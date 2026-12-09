/**
 * What the dataset scripts (seed.ts, content-v2.ts … content-v5.ts) share: the write client, the --yes
 * switch, image uploads, and the helpers that derive document IDs. Both must build the same IDs from
 * lib/data.ts, or a later run would create duplicates instead of finding the documents.
 */
import { createReadStream, existsSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { createClient, type SanityDocumentStub } from '@sanity/client'
import { config } from 'dotenv'
import { HOME_FRAMES_STATIC } from '../lib/data'
import type { SiteImage } from '../lib/types'

config({ path: resolve(process.cwd(), '.env.local'), quiet: true })

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN

/** Without --yes a script only reports what it would do. */
export const write = process.argv.includes('--yes')

if (!projectId || !token) {
  console.error('NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN must be set in .env.local (see "Running it" in the README).')
  process.exit(1)
}

export const client = createClient({ projectId, dataset, token, apiVersion: '2025-02-19', useCdn: false })

/** "François Grunenwald" → "francois-grunenwald": the stable part of a document ID. */
export const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const ref = (_ref: string) => ({ _type: 'reference' as const, _ref })

/** Lists are spaced by 10 so editors can slot something in between without renumbering. */
export const ordre = (i: number) => (i + 1) * 10

// The IDs of each document type, as the seed first created them.
export const ids = {
  // From the image's file name: /assets/crop/feat-tall-ship.webp → homeFrame-feat-tall-ship.
  homeFrame: (src: string) => `homeFrame-${slug(basename(src).replace(/\.[a-z0-9]+$/i, ''))}`,
  film: (id: string) => `film-${id}`,
  category: (id: string) => `productionCategory-${id}`,
  project: (id: string) => `productionProject-${id}`,
  person: (name: string) => `person-${slug(name)}`,
  group: (id: string) => `teamGroup-${id}`,
  sector: (id: string) => `networkSector-${id}`,
  partner: (name: string) => `partner-${slug(name)}`,
}

// ─── Images ─────────────────────────────────────────────────────────────────

/** The images uploaded (or, in a dry run, that would be) during this run. */
export const uploaded = new Map<string, string>()

/** Uploads a /public image once per run and returns its asset ID (a placeholder in dry runs). */
export async function asset(src: string): Promise<string> {
  const cached = uploaded.get(src)
  if (cached) return cached
  const file = join(process.cwd(), 'public', src)
  if (!existsSync(file)) throw new Error(`missing image ${file}`)
  const id = write
    ? (await client.assets.upload('image', createReadStream(file), { filename: basename(file) }))._id
    : `dry-run:${src}`
  uploaded.set(src, id)
  return id
}

/** An image field. The alt is stored only when it differs from what the site derives
 *  on its own, so the Studio shows a value only where one was deliberately set. */
export async function image(img: SiteImage, defaultAlt?: string) {
  return {
    _type: 'image' as const,
    asset: ref(await asset(img.src)),
    ...(img.alt && img.alt !== defaultAlt ? { alt: img.alt } : {}),
  }
}

// ─── Documents ──────────────────────────────────────────────────────────────

/** The home carousel as documents, from lib/data.ts (seed.ts, content-v5.ts). */
export async function homeFrameDocuments(): Promise<SanityDocumentStub[]> {
  const docs: SanityDocumentStub[] = []
  for (const [i, f] of HOME_FRAMES_STATIC.entries()) {
    docs.push({
      _id: ids.homeFrame(f.image.src),
      _type: 'homeFrame',
      image: await image(f.image, f.image.alt),
      caption: f.image.alt,
      ordre: ordre(i),
    })
  }
  return docs
}
