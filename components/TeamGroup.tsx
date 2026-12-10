import { optimisedSrc, optimisedSrcSet } from '@/lib/sanity.image'
import type { TeamGroup as Group, TeamMember } from '@/lib/types'

// Portraits show in the 4:5 frame of .team-viewer (site.css): at most 420px wide beside the
// list, the content width once the list wraps under it (820px and below). The browser picks
// the width from these; the largest is the size Sanity crops them to (lib/sanity.queries.ts).
const PORTRAIT_WIDTHS = [384, 640, 828, 1080, 1200] as const
export const PORTRAIT_SIZES = '(max-width: 820px) calc(100vw - 2 * clamp(18px, 4.4vw, 72px)), 420px'

/** A portrait's src (for browsers without srcset) and srcset. */
export function portraitSources(src: string) {
  return { src: optimisedSrc(src, 828), srcSet: optimisedSrcSet(src, PORTRAIT_WIDTHS) }
}

const photoOf = (m: TeamMember) => (m.photo ? portraitSources(m.photo.src) : undefined)
const firstName = (name: string) => name.split(' ')[0]

/**
 * One group of the Team tab. Each row carries everything the viewer needs to show that
 * person (lib/behaviors/about.ts reads the data- attributes): name, role, portrait and bio.
 * A compact group (the board) is names only.
 */
export function TeamGroup({ group, index }: { group: Group; index: number }) {
  if (group.compact) return <CompactGroup group={group} index={index} />
  return (
    <div className={`team-group${index % 2 === 1 ? ' alt' : ''}`}>
      <div className="team-group-head">
        <h2>{group.title}</h2>
      </div>
      {group.members.map((m, i) => (
        <div
          key={`${m.name}-${i}`}
          className="team-row"
          role="button"
          tabIndex={0}
          // Only a row with a bio opens the panel (lib/behaviors/about.ts).
          aria-expanded={m.bio ? false : undefined}
          aria-controls={m.bio ? 'team-bio' : undefined}
          data-reveal=""
          data-delay={i ? i * 70 : undefined}
          data-name={m.name}
          data-role={m.role}
          data-photo={photoOf(m)?.src}
          data-photo-srcset={photoOf(m)?.srcSet}
          data-bio={m.bio}
        >
          <span className="t-name">{m.name}</span>
          <span className="t-side">
            <span className="t-role">{m.role}</span>
            {/* Takes the role's place while the row is hovered (site.css), telling visitors
                the name opens a bio. */}
            {m.bio && (
              <span className="t-more" aria-hidden="true">
                Learn more about {firstName(m.name)} →
              </span>
            )}
          </span>
        </div>
      ))}
      <div className="team-group-end"></div>
    </div>
  )
}

/**
 * A long list kept short: the first member with their role (the chairman), then everyone
 * else as a grid of names. Names only: no portrait or bio, and nothing on hover, since the
 * board's portraits are not all there.
 */
function CompactGroup({ group, index }: { group: Group; index: number }) {
  const [lead, ...others] = group.members
  return (
    <div className={`team-group team-group-compact${index % 2 === 1 ? ' alt' : ''}`}>
      <div className="team-group-head">
        <h2>{group.title}</h2>
      </div>
      <div className="board-lead" data-reveal="">
        <span className="t-name">{lead.name}</span>
        <span className="t-role">{lead.role}</span>
      </div>
      {others.length > 0 && (
        <ul className="board-names" data-reveal="" data-delay="80">
          {others.map((m) => (
            <li key={m.name}>{m.name}</li>
          ))}
        </ul>
      )}
      <div className="team-group-end"></div>
    </div>
  )
}
