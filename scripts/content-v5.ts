/**
 * The home carousel moves into Sanity (December 2026): creates one `homeFrame` document per
 * image of lib/data.ts, uploading the images from public/. Touches nothing else.
 *
 *   npm run content:v5            dry run: lists what would be created, writes nothing
 *   npm run content:v5 -- --yes   uploads the images and creates the documents
 *
 * Run it once the code that reads `homeFrame` is deployed. Documents are created with
 * createIfNotExists: a frame already there, edited or not, is left as it is, so running it
 * again is harmless. Delete a frame in the Studio rather than here.
 */
import type { SanityDocumentStub } from '@sanity/client'
import { client, dataset, homeFrameDocuments, projectId, uploaded, write } from './shared'

async function main() {
  console.log(`Sanity ${projectId}/${dataset}${write ? '' : ' (dry run: add --yes to write)'}\n`)
  // Any frame at all means the carousel already lives in the Studio: leave it to the editors.
  const count = await client.fetch<number>('count(*[_type == "homeFrame"])')
  if (count > 0) return console.log(`${count} home frame(s) already in the dataset: nothing to do.`)

  const docs = await homeFrameDocuments()
  for (const d of docs) console.log(`  + ${d._id}: ${d.caption as string}`)
  console.log(`\n  ${docs.length} documents, ${uploaded.size} images${write ? ' uploaded' : ' to upload'}`)
  if (!write) return

  const tx = client.transaction()
  for (const d of docs) tx.createIfNotExists(d as SanityDocumentStub & { _id: string })
  await tx.commit()
  console.log(`\nDone: ${docs.length} created.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
