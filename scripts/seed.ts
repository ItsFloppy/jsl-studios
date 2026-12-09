/**
 * Fills a fresh Sanity dataset with the site's current content (lib/data.ts): the home
 * carousel, films,
 * production categories and projects, people and team groups, network sectors and
 * partners, with their images uploaded from public/.
 *
 *   npm run seed            dry run: lists what would be created, writes nothing
 *   npm run seed -- --yes   uploads the images and creates the documents
 *
 * Safe to run again: documents get stable IDs (film-back-to-the-present, person-…) and are
 * created with createIfNotExists, so nothing edited in the Studio is ever overwritten, and
 * Sanity stores an identical image file only once.
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_API_TOKEN
 * (an Editor token) in .env.local.
 */
import type { SanityDocumentStub } from '@sanity/client'
import { FILMS_STATIC, NETWORK_STATIC, PRODUCTION_STATIC, TEAM_STATIC } from '../lib/data'
import { stillAlt, type Film } from '../lib/types'
import { asset, client, dataset, homeFrameDocuments, ids, image, ordre, projectId, ref, uploaded, write } from './shared'

// ─── Documents ──────────────────────────────────────────────────────────────

/** A film's optional text and link fields, only those that are set. */
function filmFacts(f: Film) {
  const facts = {
    rating: f.rating,
    year: f.year,
    status: f.status,
    directedBy: f.directedBy,
    cinematographer: f.cinematographer,
    starring: f.starring,
    imdbUrl: f.imdbUrl,
    trailerUrl: f.trailerUrl,
    watchUrl: f.watchUrl,
    watchSoon: f.watchSoon || undefined,
  }
  return Object.fromEntries(Object.entries(facts).filter(([, v]) => v !== undefined))
}

async function buildDocuments(): Promise<SanityDocumentStub[]> {
  const docs: SanityDocumentStub[] = await homeFrameDocuments()

  for (const [i, f] of FILMS_STATIC.entries()) {
    docs.push({
      _id: ids.film(f.id),
      _type: 'film',
      title: f.title,
      stills: await Promise.all(
        f.stills.map(async (s, k) => ({ _key: `still${k}`, ...(await image(s, stillAlt(f.title))) })),
      ),
      genres: f.genres,
      ...filmFacts(f),
      ordre: ordre(i),
    })
  }

  for (const [ci, c] of PRODUCTION_STATIC.entries()) {
    const categoryId = ids.category(c.id)
    docs.push({ _id: categoryId, _type: 'productionCategory', title: c.title, label: c.label, perRow: c.perRow, ordre: ordre(ci) })
    for (const [i, p] of c.projects.entries()) {
      docs.push({
        _id: ids.project(p.id),
        _type: 'productionProject',
        client: p.client,
        title: p.title,
        category: ref(categoryId),
        thumbnail: await image(p.thumbnail, `${p.client} — ${p.title}`),
        ...(p.season ? { season: p.season } : {}),
        ...(p.videoUrl ? { videoUrl: p.videoUrl } : {}),
        ordre: ordre(i),
      })
    }
  }

  // One person per name: Justin, Christopher, Antoine and others sit in several groups.
  const people = new Map<string, SanityDocumentStub>()
  for (const g of TEAM_STATIC) {
    for (const m of g.members) {
      if (people.has(m.name)) continue
      people.set(m.name, {
        _id: ids.person(m.name),
        _type: 'person',
        name: m.name,
        ...(m.photo ? { photo: { _type: 'image', asset: ref(await asset(m.photo.src)) } } : {}),
        ...(m.bio ? { bio: m.bio } : {}),
      })
    }
  }
  docs.push(...people.values())
  for (const [gi, g] of TEAM_STATIC.entries()) {
    docs.push({
      _id: ids.group(g.id),
      _type: 'teamGroup',
      title: g.title,
      compact: g.compact,
      members: g.members.map((m, k) => ({
        _key: `member${k}`,
        _type: 'teamMember',
        person: ref(ids.person(m.name)),
        role: m.role,
      })),
      ordre: ordre(gi),
    })
  }

  for (const [si, s] of NETWORK_STATIC.entries()) {
    const sectorId = ids.sector(s.id)
    docs.push({ _id: sectorId, _type: 'networkSector', title: s.title, highlight: s.highlight, ordre: ordre(si) })
    for (const [i, p] of s.partners.entries()) {
      docs.push({
        _id: ids.partner(p.name),
        _type: 'partner',
        name: p.name,
        sector: ref(sectorId),
        relationship: p.relationship,
        visibility: p.visibility,
        invertLogo: p.invertLogo,
        ...(p.logo ? { logo: { _type: 'image', asset: ref(await asset(p.logo.src)) } } : {}),
        ...(p.url ? { url: p.url } : {}),
        ordre: ordre(i),
      })
    }
  }

  return docs
}

async function main() {
  console.log(`Sanity ${projectId}/${dataset}${write ? '' : ' (dry run: add --yes to write)'}`)
  const docs = await buildDocuments()

  const byType = new Map<string, number>()
  for (const d of docs) byType.set(d._type, (byType.get(d._type) ?? 0) + 1)
  for (const [type, n] of byType) console.log(`  ${type.padEnd(20)} ${n}`)
  console.log(`  ${'images'.padEnd(20)} ${uploaded.size}${write ? ' uploaded' : ' to upload'}`)

  if (!write) return

  const existing = new Set(
    await client.fetch<string[]>('*[_id in $ids]._id', { ids: docs.map((d) => d._id) }),
  )
  const tx = client.transaction()
  for (const d of docs) tx.createIfNotExists(d as SanityDocumentStub & { _id: string })
  await tx.commit()
  console.log(`Done: ${docs.length - existing.size} created, ${existing.size} already there (left untouched).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
