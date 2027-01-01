import { optimisedSrc, optimisedSrcSet } from '@/lib/sanity.image'
import type { TeamGroup as Group, TeamMember } from '@/lib/types'

// Portraits fill the 4:5 cards of .team-car, whose width is --w in site.css: keep the two in
// step. The browser picks from these widths; the largest is the size Sanity crops portraits to
// (lib/sanity.queries.ts).
const PORTRAIT_WIDTHS = [384, 640, 828, 1080, 1200] as const
const PORTRAIT_SIZES = '(max-width: 640px) min(77vw, 340px), (max-width: 900px) 40vw, min(21.5vw, 340px)'

/** "Film Development Consultant (In memoriam)": the mention gets a line of its own. */
function splitRole(role: string) {
  const m = role.match(/^(.*?)\s*\((in memoriam)\)$/i)
  return m ? { role: m[1], mention: m[2] } : { role, mention: undefined }
}

/** A board member's surname, on a line of its own on a phone (site.css). */
function splitName(name: string) {
  const at = name.lastIndexOf(' ')
  return at < 0 ? name : <>{name.slice(0, at)} <span className="board-surname">{name.slice(at + 1)}</span></>
}

/**
 * One group of the Team tab: a carousel of portraits whose cards open on a biography
 * (lib/behaviors/team.ts), or, for a compact group (the board), a grid of names.
 * `without`: someone shown elsewhere on the page, left out of the carousels.
 */
export function TeamGroup({ group, index, without }: { group: Group; index: number; without?: string }) {
  if (group.compact) return <Board group={group} index={index} />
  const members = group.members.filter((m) => m.name !== without)
  if (!members.length) return null
  return (
    <section className="team-group">
      <div className="wrap">
        <GroupHead title={group.title} index={index} hint={members.some((m) => m.bio) ? 'Click on a card to learn more' : undefined} />
      </div>
      <div className="team-car" role="group" aria-roledescription="carousel" aria-label={group.title}>
        {members.map((m, i) => (
          <Card key={`${m.name}-${i}`} member={m} bioId={`bio-${group.id}-${i}`} />
        ))}
        {members.length > 1 && (
          <>
            <button type="button" className="team-arrow prev" aria-label="Previous profile">
              <svg width="16" height="28" viewBox="0 0 16 28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M14 2 2 14l12 12" /></svg>
            </button>
            <button type="button" className="team-arrow next" aria-label="Next profile">
              <svg width="16" height="28" viewBox="0 0 16 28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 2l12 12L2 26" /></svg>
            </button>
          </>
        )}
      </div>
    </section>
  )
}

function GroupHead({ title, index, hint }: { title: string; index: number; hint?: string }) {
  return (
    <div className={`team-head${index % 2 === 1 ? ' sky' : ''}`}>
      <h2>{title}</h2>
      {hint && <p>{hint}</p>}
    </div>
  )
}

function Card({ member, bioId }: { member: TeamMember; bioId: string }) {
  const { role, mention } = splitRole(member.role)
  const src = member.photo?.src
  return (
    <div className="team-card">
      {src && (
        <img
          className="team-photo"
          src={optimisedSrc(src, 828)}
          srcSet={optimisedSrcSet(src, PORTRAIT_WIDTHS)}
          sizes={PORTRAIT_SIZES}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      )}
      <span className="team-veil"></span>
      <button
        type="button"
        className="team-open"
        // Only a card with a biography opens.
        aria-expanded={member.bio ? false : undefined}
        aria-controls={member.bio ? bioId : undefined}
      >
        <span className="team-caption">
          {mention && <span className="team-mention">{mention}</span>}
          <span className="team-role">{role}</span>
          <span className="team-name">{member.name}</span>
        </span>
      </button>
      {member.bio && (
        <div className="team-bio" id={bioId} inert>
          {/* No close button: a click anywhere, Escape, or Enter on the card closes it. */}
          <div className="team-bio-head">
            {mention && <span className="team-mention">{mention}</span>}
            <span className="team-role">{role}</span>
            <h3 className="team-name">{member.name}</h3>
          </div>
          <p lang="en">{member.bio}</p>
        </div>
      )}
    </div>
  )
}

/** Names only, on white cards, the first (the chairman) twice as wide: no portrait or bio,
 *  since the board's portraits are not all there. */
function Board({ group, index }: { group: Group; index: number }) {
  return (
    <section className="wrap team-board">
      <GroupHead title={group.title} index={index} />
      <ul className="board-grid">
        {group.members.map((m) => (
          <li key={m.name}><span>{splitName(m.name)}</span></li>
        ))}
      </ul>
    </section>
  )
}
