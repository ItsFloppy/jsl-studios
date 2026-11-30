/**
 * Brings the existing dataset in line with lib/data.ts after the V3 review (November 2026):
 *
 * - films: the Planet of the Astronauts and The Greatest Race casts, the Back to the
 *   Present! trailer (its IMDb sizzle), and Planet of the Astronauts' "Watch the movie"
 *   button shown without a link (watchSoon);
 * - people: the John Dima, Emma Kremer and Marvin Jay Levy bios, Hugo Bonnain's updated
 *   bio, and the Diane Jaffee and Marvin Jay Levy portraits (uploaded from public/, only
 *   for someone who has no portrait yet: a portrait set in the Studio is never replaced);
 * - team: each member's role, as lib/data.ts gives it (Marvin Jay Levy "In memoriam").
 *
 *   npm run content:v3            dry run: lists the changes, writes nothing
 *   npm run content:v3 -- --yes   applies them (live on the site within about a minute)
 *
 * No field changes shape, so it can run before or after the deploy. Dry run only since.
 */
import { createReadStream, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { FILMS_STATIC, TEAM_STATIC } from '../lib/data'
import type { TeamMember } from '../lib/types'
import { client, dataset, ids, projectId, ref, write } from './shared'

const BIOS = ['Hugo Bonnain', 'John Dima', 'Emma Kremer', 'Marvin Jay Levy']
const PORTRAITS = ['Diane Jaffee', 'Marvin Jay Levy']

type Patch = { id: string; label: string; set: Record<string, unknown> }

const show = (v: unknown) => {
  const s = JSON.stringify(v)
  return s.length > 110 ? s.slice(0, 107) + '…' : s
}

async function main() {
  // Applied in November 2026. The editors have changed this content in the Studio since:
  // writing it again would undo their work.
  if (write) throw new Error('V3 content was already applied; running it again would overwrite edits made in the Studio.')
  console.log(`Sanity ${projectId}/${dataset}${write ? '' : ' (dry run: add --yes to write)'}\n`)
  const patches: Patch[] = []

  // ─── Films ───
  for (const f of FILMS_STATIC) {
    const set = Object.fromEntries(
      Object.entries({ starring: f.starring, trailerUrl: f.trailerUrl, watchUrl: f.watchUrl, watchSoon: f.watchSoon || undefined }).filter(([, v]) => v !== undefined),
    )
    if (Object.keys(set).length) patches.push({ id: ids.film(f.id), label: f.title, set })
  }

  // ─── People ───
  const people = new Map<string, TeamMember>()
  for (const g of TEAM_STATIC) for (const m of g.members) people.set(m.name, m)
  const current = await client.fetch<{ _id: string; hasPhoto: boolean }[]>(
    '*[_id in $ids]{_id, "hasPhoto": defined(photo.asset)}',
    { ids: [...BIOS, ...PORTRAITS].map((n) => ids.person(n)) },
  )
  const hasPhoto = new Set(current.filter((p) => p.hasPhoto).map((p) => p._id))
  for (const name of new Set([...BIOS, ...PORTRAITS])) {
    const m = people.get(name)
    if (!m) throw new Error(`${name} is not in lib/data.ts`)
    const id = ids.person(name)
    const set: Record<string, unknown> = {}
    if (BIOS.includes(name) && m.bio) set.bio = m.bio
    if (PORTRAITS.includes(name) && m.photo && !hasPhoto.has(id)) {
      const file = join(process.cwd(), 'public', m.photo.src)
      if (!existsSync(file)) throw new Error(`missing image ${file}`)
      set.photo = write
        ? { _type: 'image', asset: ref((await client.assets.upload('image', createReadStream(file), { filename: basename(file) }))._id) }
        : `(upload ${m.photo.src})`
    }
    if (Object.keys(set).length) patches.push({ id, label: name, set })
  }

  // ─── Team roles ─── (the members array keeps its keys; only the roles change)
  const groups = await client.fetch<{ _id: string; members: { _key: string; person?: { _ref: string }; role?: string }[] }[]>(
    '*[_id in $ids]{_id, members}',
    { ids: TEAM_STATIC.map((g) => ids.group(g.id)) },
  )
  for (const g of TEAM_STATIC) {
    const doc = groups.find((d) => d._id === ids.group(g.id))
    if (!doc?.members) continue
    let changed = false
    const members = doc.members.map((dm) => {
      const m = g.members.find((x) => dm.person?._ref === ids.person(x.name))
      if (!m || m.role === dm.role) return dm
      changed = true
      return { ...dm, role: m.role }
    })
    if (changed) patches.push({ id: doc._id, label: g.title, set: { members } })
  }

  const existing = new Set(await client.fetch<string[]>('*[_id in $ids]._id', { ids: patches.map((p) => p.id) }))
  const drafts = await client.fetch<string[]>(
    '*[_id in $ids]._id',
    { ids: patches.map((p) => `drafts.${p.id}`) },
    { perspective: 'raw' },
  )
  const toPatch = patches.filter((p) => existing.has(p.id))
  const missing = patches.filter((p) => !existing.has(p.id))

  console.log(`Update (${toPatch.length}):`)
  for (const p of toPatch) {
    console.log(`  ~ ${p.id}  (${p.label})`)
    for (const [k, v] of Object.entries(p.set)) console.log(`      ${k}: ${show(v)}`)
  }
  if (missing.length) console.log(`\nNot in the dataset, skipped: ${missing.map((p) => p.id).join(', ')}`)
  if (drafts.length) {
    console.log(`\nWARNING: unpublished drafts exist for ${drafts.join(', ')}.`)
    console.log('Publishing one of them later would put its old values back: discard them in the Studio first.')
  }

  if (!write || !toPatch.length) return
  const tx = client.transaction()
  for (const p of toPatch) tx.patch(p.id, (patch) => patch.set(p.set))
  await tx.commit()
  console.log(`\nDone: ${toPatch.length} updated.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
