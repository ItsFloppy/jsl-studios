import Image from 'next/image'
import type { PerRow, ProductionProject } from '@/lib/types'

// The width the image is drawn at, by how many cards its row shows (the .prod-row steps in
// site.css): a 16:9 image covering a 4:3 card is 4/3 of the card's width.
const SIZES = {
  2: '(max-width: 600px) 123vw, (max-width: 1000px) 96vw, min(61vw, 853px)',
  3: '(max-width: 600px) 96vw, (max-width: 1000px) 60vw, min(40vw, 560px)',
  4: '(max-width: 600px) 77vw, (max-width: 1000px) 43vw, min(29vw, 413px)',
}

/** One project of /productions, as a card: the image fades into its lower part, which holds
 *  brand, title, then its season, or the category's singular
 *  name (`label`) for a project without one. */
export function ProdCard({ project, label, perRow, eager }: { project: ProductionProject; label: string; perRow: PerRow; eager: boolean }) {
  const meta = project.season ?? label
  const body = (
    <>
      <div className="prod-thumb">
        <Image
          src={project.thumbnail.src}
          alt={project.thumbnail.alt}
          width={1920}
          height={1080}
          sizes={SIZES[perRow]}
          loading={eager ? 'eager' : 'lazy'}
        />
      </div>
      <span className="prod-blur" aria-hidden="true"><i /><i /><i /></span>
      <span className="prod-client">{project.client}</span>
      <span className="prod-title">{project.title}</span>
      <span className="prod-meta">{meta}</span>
      <svg className="prod-arrow" viewBox="4 4 16 16" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1} aria-hidden="true" focusable="false">
        <path d="M5 19 19 5M8 5h11v11" />
      </svg>
    </>
  )
  // Without a video the card is not a link: there is nowhere for it to go.
  return project.videoUrl ? (
    <a className="prod-card" href={project.videoUrl} target="_blank" rel="noopener">
      {body}
    </a>
  ) : (
    <div className="prod-card">
      {body}
    </div>
  )
}
