import Image from 'next/image'

// The pile is 440/1440 of the page (site.css); on a phone it takes most of the width.
const CARD_SIZES = '(max-width: 820px) 74vw, min(31vw, 493px)'

const CARDS = [
  { src: '/assets/justin/card-portrait.webp' },
  { src: '/assets/justin/card-on-set.webp', caption: 'On set' },
  { src: '/assets/justin/card-on-screen.webp', caption: 'On screen' },
]

/**
 * The head of the Team tab: Justin, beside a pile of three photos. The pile leans with the
 * pointer and passes to the next photo by itself, or on a click (lib/behaviors/team.ts).
 */
export function CeoFeature() {
  return (
    <section className="ceo-feature">
      <div className="ceo-frame">
        <div className="ceo-inner">
          <div className="ceo-text">
            <h2 data-reveal="">Justin<br /><span className="nowrap">Souriau-Levine</span></h2>
            <p className="ceo-role" data-reveal="" data-delay="60">Founder &amp; CEO</p>
            <i className="duo-line" aria-hidden="true"></i>
            <p className="ceo-lead" data-reveal="" data-delay="140">Justin Souriau-Levine is an award-winning director, producer, writer and actor, and the Founder &amp; CEO of JSL Studios.</p>
            <a className="ceo-btn" href="/justin-souriau-levine" data-reveal="" data-delay="200">Discover Justin&rsquo;s story</a>
          </div>
          <div className="ceo-stage" data-reveal="" data-delay="120">
            <button type="button" className="ceo-pile" aria-label="Next photo of Justin">
              {CARDS.map((c, i) => (
                <span key={c.src} className={`ceo-card p${i}`}>
                  {/* Fetched at once when the tab opens (components/AboutTabs.tsx, showTab() in
                      lib/behaviors/about.ts), the front one first. */}
                  <Image src={c.src} alt="" fill sizes={CARD_SIZES} draggable={false} loading="lazy" fetchPriority={i === 0 ? 'high' : undefined} data-first="" suppressHydrationWarning />
                  {c.caption && <span className="ceo-caption">{c.caption}</span>}
                </span>
              ))}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
