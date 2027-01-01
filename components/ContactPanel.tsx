import { Newsletter } from '@/components/Newsletter'
import { SOCIALS } from '@/lib/socials'

const CONTACTS = [
  { title: 'Projects', mail: 'jsl@jsl-studios.com', phone: '+1 (347) 962-0268' },
  { title: 'Press', mail: 'communication@jsl-studios.com', phone: '+33 7 81 27 68 75' },
  { title: 'Careers', mail: 'team@jsl-studios.com', phone: '+1 (203) 690-6011' },
]

const OFFICES = [
  { city: 'New York', address: '172 E 95th Street, New York, NY 10128', phone: '+1 (347) 962-0268', tz: 'America/New_York' },
  { city: 'Paris', address: '6 rue d’Armaille, 75017 Paris', phone: '+33 6 13 46 00 49', tz: 'Europe/Paris' },
]

const tel = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

/** The Contact tab of /about. */
export function ContactPanel() {
  return (
    <>
      <section className="wrap about-contact-sec">
        <h2 className="about-contact-lede" data-reveal="">Get in touch with us.</h2>

        <div className="about-contact-grid">
          {CONTACTS.map((c, i) => (
            <div key={c.title} className={`contact-card${i % 2 ? ' sky' : ''}`} data-reveal="" data-delay={i ? i * 80 : undefined}>
              <h3 className="c-title">{c.title}</h3>
              <a className="c-mail" href={`mailto:${c.mail}`}>{c.mail}</a>
              <a className="c-phone" href={tel(c.phone)}>{c.phone}</a>
            </div>
          ))}
        </div>

        <div className="offices">
          {OFFICES.map((o) => (
            <div key={o.city} className="office" data-reveal="">
              <h3>{o.city}</h3>
              <p>{o.address}</p>
              <a href={tel(o.phone)}>{o.phone}</a>
              {/* Filled by clocksBind() (lib/behaviors/about.ts). */}
              <p className="office-time"><span data-tz={o.tz}></span></p>
            </div>
          ))}
        </div>

        <div className="follow">
          <h2>Follow our adventures</h2>
          <p className="follow-sub">Behind the camera, every day.</p>
          <div className="follow-links">
            {SOCIALS.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener">
                <SocialIcon name={s.name} icon={s.icon} />
                <span className="follow-name">{s.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <Newsletter />
    </>
  )
}

/** A network's icon in its own colours. */
function SocialIcon({ name, icon }: { name: string; icon: string }) {
  return (
    <svg viewBox="-1 -1 26 26" width={18} height={18} aria-hidden="true">
      {name === 'Instagram' && (
        <defs>
          <radialGradient id="ig-fill" cx="30%" cy="107%" r="150%">
            <stop offset=".05" stopColor="#fdf497" />
            <stop offset=".45" stopColor="#fd5949" />
            <stop offset=".6" stopColor="#d6249f" />
            <stop offset=".9" stopColor="#285AEB" />
          </radialGradient>
        </defs>
      )}
      {name === 'TikTok' && (
        <>
          <path d={icon} fill="#25F4EE" transform="translate(-.7 -.5)" />
          <path d={icon} fill="#FE2C55" transform="translate(.7 .5)" />
        </>
      )}
      <path d={icon} fillRule="evenodd" fill={{ Instagram: 'url(#ig-fill)', YouTube: '#FF0000', LinkedIn: '#0A66C2' }[name] ?? '#000'} />
    </svg>
  )
}
