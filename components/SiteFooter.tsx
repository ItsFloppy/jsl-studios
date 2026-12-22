import { SOCIALS } from '@/lib/socials'

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="foot-inner">
        <div className="foot-top">
          <a className="foot-brand" href="/" aria-label="JSL Studios, home">
            <img className="foot-logo" src="/assets/jsl-logo-400.webp" width={180} height={180} alt="" />
            <span className="foot-wordmark" aria-hidden="true">
              <span className="over">JSL</span>
              <span>Studios</span>
            </span>
          </a>
          <div className="foot-cols">
            <div className="foot-col">
              <span className="foot-col-label">Site</span>
              <a className="foot-link" href="/studios">Studios</a>
              <a className="foot-link" href="/productions">Productions</a>
              <a className="foot-link" href="/about">About</a>
            </div>
            <div className="foot-col">
              <span className="foot-col-label">Contact</span>
              <a className="foot-link" href="mailto:jsl@jsl-studios.com" title="jsl@jsl-studios.com">Projects</a>
              <a className="foot-link" href="mailto:communication@jsl-studios.com" title="communication@jsl-studios.com">Press</a>
              <a className="foot-link" href="mailto:team@jsl-studios.com" title="team@jsl-studios.com">Careers</a>
            </div>
            <div className="foot-col">
              <span className="foot-col-label">Offices</span>
              <span className="foot-plain">New York</span>
              <span className="foot-plain">Paris</span>
            </div>
          </div>
          <p className="foot-tagline">Let&rsquo;s change the world, one film at a time.</p>
          <div className="foot-social">
            {SOCIALS.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener" aria-label={`JSL Studios on ${s.name}`} title={s.name}>
                <svg viewBox={s.viewBox ?? '0 0 24 24'} width={s.width ?? 24} height={24} fill="currentColor" fillRule="evenodd" aria-hidden="true">
                  <path d={s.icon} />
                </svg>
              </a>
            ))}
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2027 Justin Souriau-Levine Studios LLC</span>
          <span className="foot-legal">
            <a className="foot-link" href="/legal">Legal notice</a>
            <a className="foot-link" href="/privacy">Privacy</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
