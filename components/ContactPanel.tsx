import Image from 'next/image'
import { Newsletter } from '@/components/Newsletter'
import { SOCIALS } from '@/lib/socials'

const CONTACTS = [
  { title: 'Projects', mail: 'jsl@jsl-studios.com', phone: '+1 (347) 962-0268' },
  { title: 'Press', mail: 'communication@jsl-studios.com', phone: '+33 7 81 27 68 75' },
  { title: 'Careers', mail: 'team@jsl-studios.com', phone: '+1 (203) 690-6011' },
]

const OFFICES = [
  { city: 'New York', address: '172E, 95th Street, 10128 NY, NY', phone: '+1 (347) 962-0268', tz: 'America/New_York' },
  { city: 'Paris', address: '6 rue d’Armaille, 75017 Paris', phone: '+33 6 13 46 00 49', tz: 'Europe/Paris' },
]

const tel = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

// The three phones never exceed 290px (site.css, --cw).
const PHONE_SIZES = '290px'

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
            {SOCIALS.filter((s) => s.name !== 'IMDb').map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener">
                <SocialIcon name={s.name} icon={s.icon} />
                {s.name}
              </a>
            ))}
          </div>
          <Phones />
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

const ICONS = {
  like: 'M7 21H4V10h3v11zm2 0h8.6c.9 0 1.7-.6 1.9-1.5l1.4-6.5c.3-1.2-.7-2.4-1.9-2.4H14l.8-4.1c.2-1.1-.6-2.1-1.7-2.1L9 10v11z',
  dislike: 'M17 3h3v11h-3V3zm-2 0H6.4c-.9 0-1.7.6-1.9 1.5L3.1 11c-.3 1.2.7 2.4 1.9 2.4H10l-.8 4.1c-.2 1.1.6 2.1 1.7 2.1L15 14V3z',
  comment: 'M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 4.9 3.4 6.5L4.5 22l4.2-2.3c1 .3 2.1.4 3.3.4 5.5 0 10-3.9 10-8.7S17.5 3 12 3z',
  share: 'M14 4v4C7 9 4 13.5 3 20c2.5-3.5 6-5.2 11-5.2V19l7-7.5L14 4z',
  heart: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.2 1.7-2 3.2-3.2 5.3-3.2 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z',
  save: 'M6 3h12v18l-6-4.5L6 21V3z',
}

function Rail({ icons, children }: { icons: (keyof typeof ICONS)[]; children?: React.ReactNode }) {
  return (
    <div className="phone-rail">
      {children}
      {icons.map((k) => (
        <svg key={k} viewBox="0 0 24 24"><path d={ICONS[k]} /></svg>
      ))}
    </div>
  )
}

/** Three phones showing JSL's channels (Shorts, a story, For You). Pure decoration: the links
 *  are above. */
function Phones() {
  const youtube = SOCIALS.find((s) => s.name === 'YouTube')
  return (
    <div className="phones" aria-hidden="true">
      <div className="phone left">
        <div className="phone-screen">
          <Image src="/assets/contact/phone-shorts.webp" alt="" fill sizes={PHONE_SIZES} />
          <div className="phone-shorts">
            <svg viewBox="0 0 24 24"><path d="M8 7h9v10H8z" fill="#fff" /><path d={youtube?.icon} fill="#FF0000" /></svg>
            Shorts
          </div>
          <Rail icons={['like', 'dislike', 'comment', 'share']} />
        </div>
      </div>
      <div className="phone right">
        <div className="phone-screen">
          <Image src="/assets/contact/phone-for-you.webp" alt="" fill sizes={PHONE_SIZES} />
          <div className="phone-feeds"><span>Following</span><b>For You</b></div>
          <Rail icons={['heart', 'comment', 'save', 'share']}>
            <span className="phone-follow">
              <img src="/assets/jsl-logo-80.webp" alt="" />
              <i><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg></i>
            </span>
          </Rail>
        </div>
      </div>
      <div className="phone centre">
        <div className="phone-screen">
          <Image src="/assets/contact/phone-story.webp" alt="" fill sizes={PHONE_SIZES} />
          <div className="phone-bars"><i></i><i></i><i></i></div>
          <div className="phone-account">
            <img src="/assets/jsl-logo-80.webp" alt="" />
            <b>justinslstudios</b>
            <span>Back to the Present!</span>
          </div>
        </div>
      </div>
    </div>
  )
}
