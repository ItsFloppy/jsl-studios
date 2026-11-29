import { optimisedSrc } from '@/lib/sanity.image'
import type { TeamGroup as Group, TeamMember } from '@/lib/types'

// Portraits show in a 4:5 frame up to 420px wide: 828 covers it at 2x.
const PORTRAIT_WIDTH = 828

const photoOf = (m: TeamMember) => (m.photo ? optimisedSrc(m.photo.src, PORTRAIT_WIDTH) : undefined)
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
          data-photo={photoOf(m)}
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
 * else as a grid of names. No bio: hovering a name that has a portrait shows it in the
 * viewer (.board-person, lib/behaviors/about.ts); the others stay plain names.
 */
function CompactGroup({ group, index }: { group: Group; index: number }) {
  const [lead, ...others] = group.members
  return (
    <div className={`team-group team-group-compact${index % 2 === 1 ? ' alt' : ''}`}>
      <div className="team-group-head">
        <h2>{group.title}</h2>
      </div>
      <div
        className={`board-lead${lead.photo ? ' board-person' : ''}`}
        data-reveal=""
        data-name={lead.name}
        data-role={lead.role}
        data-photo={photoOf(lead)}
      >
        <span className="t-name">{lead.name}</span>
        <span className="t-role">{lead.role}</span>
      </div>
      {others.length > 0 && (
        <ul className="board-names" data-reveal="" data-delay="80">
          {others.map((m) =>
            m.photo ? (
              <li key={m.name} className="board-person" data-name={m.name} data-role={m.role} data-photo={photoOf(m)}>
                {m.name}
              </li>
            ) : (
              <li key={m.name}>{m.name}</li>
            ),
          )}
        </ul>
      )}
      <div className="team-group-end"></div>
    </div>
  )
}
