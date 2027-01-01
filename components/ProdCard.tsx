import Image from 'next/image'
import type { PerRow, ProductionProject } from '@/lib/types'

// The width a card's image is drawn at, from the same values as its row in site.css: the
// content width (.wrap, --page), --gap, --side, and --n large cards by breakpoint. A row with more
// projects than it shows is a carousel (lib/behaviors/site.ts), which keeps --side free on
// each side; one that fits is a plain row. A 16:9 image covering a 4:3 card is 4/3 of the
// card's width.
const PAGE = 'min(100vw, clamp(1440px, 92vw, 2240px))'
const CONTENT = `${PAGE} - 2 * clamp(18px, 4.4vw, 72px)`
const GAP = 'clamp(14px, 2vw, 32px)'
const SIDE = 'clamp(28px, 7vw, 140px)'
const PER_VIEW: Record<PerRow, [phone: number, tablet: number, desktop: number]> = {
  2: [1, 1, 2],
  3: [1, 2, 3],
  4: [1, 3, 4],
}

function drawnWidth(n: number, loops: boolean): string {
  const taken = [loops && `2 * ${SIDE}`, n > 1 && `${n - 1} * ${GAP}`].filter(Boolean)
  return `calc((${[CONTENT, ...taken].join(' - ')}) * 4 / ${3 * n})`
}

function sizesFor(perRow: PerRow, count: number): string {
  const [phone, tablet, desktop] = PER_VIEW[perRow].map((n) => drawnWidth(n, count > n))
  return `(max-width: 950px) ${phone}, (max-width: 1000px) ${tablet}, ${desktop}`
}

/** One project of /productions, as a card: the image fades into its lower part, which holds
 *  brand, title, then its season, or the category's singular
 *  name (`label`) for a project without one. */
export function ProdCard({ project, label, perRow, count, eager, first }: { project: ProductionProject; label: string; perRow: PerRow; count: number; eager: boolean; first: boolean }) {
  const meta = project.season ?? label
  const body = (
    <>
      <div className="prod-thumb">
        <Image
          src={project.thumbnail.src}
          alt={project.thumbnail.alt}
          width={1920}
          height={1080}
          sizes={sizesFor(perRow, count)}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : undefined}
        />
      </div>
      <span className="prod-blur" aria-hidden="true"><i /><i /><i /><i /><i /></span>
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
