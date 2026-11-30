/**
 * After the wording review (November 2026), two things that live in the dataset:
 *
 * - how many videos each Productions row shows, only where the Studio has no value yet;
 * - the team order: the CEO, the two General Managers, the Chief of Staff, then the others
 *   as they are. Entries are moved, never rewritten.
 *
 *   npm run content:v4            dry run: lists the changes, writes nothing
 *   npm run content:v4 -- --yes   applies them
 *
 * Run it once the code that reads `perRow` is deployed. A document edited between the read
 * and the write makes the whole write fail rather than be overwritten.
 */
import { PRODUCTION_STATIC } from '../lib/data'
import { client, dataset, ids, projectId, write } from './shared'

const FIRST = ['Justin Souriau-Levine', 'Christopher Kondoleon', 'Antoine Bonnefoy', 'John Dima'].map(ids.person)

type Member = { _key: string; person?: { _ref: string } }

async function main() {
  console.log(`Sanity ${projectId}/${dataset}${write ? '' : ' (dry run: add --yes to write)'}\n`)
  const patches: { id: string; rev: string; set: Record<string, unknown> }[] = []

  for (const c of PRODUCTION_STATIC) {
    const doc = await client.getDocument(ids.category(c.id))
    if (doc && doc.perRow == null) patches.push({ id: doc._id, rev: doc._rev, set: { perRow: c.perRow } })
  }

  const team = await client.getDocument(ids.group('team'))
  if (team) {
    const members = team.members as Member[]
    const rank = (m: Member) => {
      const i = FIRST.indexOf(m.person?._ref ?? '')
      return i < 0 ? FIRST.length : i
    }
    const sorted = [...members].sort((a, b) => rank(a) - rank(b))
    if (sorted.some((m, i) => m !== members[i])) patches.push({ id: team._id, rev: team._rev, set: { members: sorted } })
  }

  for (const p of patches) {
    const members = p.set.members as Member[] | undefined
    console.log(`  ~ ${p.id}: ${members ? members.map((m) => m.person?._ref).join(', ') : JSON.stringify(p.set)}`)
  }
  if (!patches.length) return console.log('Nothing to change.')

  const drafts = await client.fetch<string[]>('*[_id in $ids]._id', { ids: patches.map((p) => `drafts.${p.id}`) }, { perspective: 'raw' })
  if (drafts.length) {
    console.log(`\nUnpublished drafts exist: ${drafts.join(', ')}. Publish or discard them first; publishing one later would undo this.`)
    return
  }
  if (!write) return

  const tx = client.transaction()
  for (const p of patches) tx.patch(p.id, (patch) => patch.ifRevisionId(p.rev).set(p.set))
  await tx.commit()
  console.log(`\nDone: ${patches.length} updated.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
