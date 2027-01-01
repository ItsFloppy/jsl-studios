import type { Metadata } from 'next'
import Image from 'next/image'
import { Behaviors } from '@/components/Behaviors'
import { Newsletter } from '@/components/Newsletter'
import { PageShell } from '@/components/PageShell'
import { getHomeFrames } from '@/lib/sanity.queries'

export const metadata: Metadata = {
  title: 'JSL Studios — Independent Film & Production Company',
  description:
    'JSL Studios is a New York City and Paris-based independent film and commercial production company that produces narrative independent feature films, commercials, campaigns, advertising films, and branded content.',
  alternates: { canonical: '/' },
}

// The carousel's frames come from Sanity: re-rendered at most once a minute (ISR).
export const revalidate = 60

// The card in front widens to 16:9, up to about a third of the screen's width (more on a
// phone, where the ring is flatter and its cards larger).
const RING_SIZES = '(max-width: 600px) 70vw, 34vw'

export default async function HomePage() {
  const frames = await getHomeFrames()
  return (
    <PageShell page="home">
      {/* The hero shows the two houses, not the page's title: that is for search engines and
          screen readers. */}
      <h1 className="sr-only">JSL Studios, independent film and commercial production company</h1>
      <section className="hero-split" data-hero="" role="group" aria-label="Choose a side: JSL Studios or JSL Productions. Left and right arrow keys pick a side, Enter opens it." tabIndex={0}>
      <div className="hero-layer hero-production">
      <img src="/assets/split-production-v2.webp" alt="JSL Productions" draggable={false} fetchPriority="high" />
      <div className="wash wash-sky"></div>
      <div className="grad"></div>
      </div>
      <div className="hero-layer hero-studio" data-split-img="">
      <img src="/assets/split-studio-v2.webp" alt="JSL Studios" draggable={false} fetchPriority="high" />
      <div className="wash wash-gold"></div>
      <div className="grad"></div>
      </div>
      <div className="split-line" data-split-line=""></div>
      <div className="hero-caps">
      <div className="hero-cap" data-split-cap="studio">
      <h2><span className="over">JSL</span><span>STUDIOS</span></h2>
      <p>Narrative independent feature films developed and produced in-house.</p>
      </div>
      <div className="hero-cap hero-cap-right" data-split-cap="production">
      <h2><span className="over">JSL</span><span>PRODUCTIONS</span></h2>
      <p>Films and cinematic advertising for brands, companies &amp; cultural partners.</p>
      </div>
      </div>
      </section>

      <section className="home-intro">
      <div className="wrap home-intro-inner">
      <div className="home-intro-col" data-reveal="">
      {/* One block on a computer; two paragraphs, of two sizes, up to 950px (site.css). */}
      <div className="home-intro-copy"><span className="intro-first">JSL Studios is a New York City and Paris-based independent film and commercial production company that produces narrative independent feature films, commercials, campaigns, advertising films, and branded content.</span> <br /><span className="intro-second">Since our inception in 2020, JSL has been a harbor for joy, entertainment, and escapism, from our feature films to our commercial productions. Every project is part of a larger journey to spread joy and imagination across the world.</span></div>
      <p className="home-intro-quote">Joy is why we started. Craft is how we keep it.</p>
      <a className="btn" href="/about">Learn more about us</a>
      </div>
      </div>
      </section>

      <section className="reel-sec" aria-label="Selected frames">
      {/* A ring of frames seen from inside (lib/behaviors/site.ts lays it out in 3D and turns
          it); before that, and without script, a plain row. */}
      <div className="ring" data-ring="">
      <div className="ring-stage">
      {frames.map((f, i) => (
        <figure key={i} className="ring-card" data-focus={f.focusX}>
        <Image src={f.image.src} alt={f.image.alt} width={1920} height={1080} sizes={RING_SIZES} draggable={false} />
        </figure>
      ))}
      </div>
      </div>
      </section>

      <section className="home-quote-sec">
      <div className="wrap home-quote-inner" data-reveal="">
      <p className="home-quote">Let's change the world, one film at a time.</p>
      <span className="home-quote-bar"></span>
      </div>
      </section>

      <Newsletter />

      <section className="contact-sec">
      <div className="wrap contact-inner">
      <div className="contact-grid">
      <div className="contact-city" data-reveal="">
      <span className="contact-city-name">New York</span>
      <div className="contact-city-meta">
      <span>172 E 95th Street, New York, NY 10128</span>
      <span><a href="tel:+13479620268">+1 (347) 962-0268</a></span>
      </div>
      </div>
      <div className="contact-city" data-reveal="" data-delay="110">
      <span className="contact-city-name">Paris</span>
      <div className="contact-city-meta">
      <span>6 rue d’Armaille, 75017 Paris</span>
      <span><a href="tel:+33613460049">+33 6 13 46 00 49</a></span>
      </div>
      </div>
      <div className="contact-city contact-write no-edge" data-reveal="">
      <span className="contact-city-name">Write to us</span>
      <div className="contact-city-meta">
      <span>projects — <a href="mailto:jsl@jsl-studios.com">jsl@jsl-studios.com</a></span>
      <span>press — <a href="mailto:communication@jsl-studios.com">communication@jsl-studios.com</a></span>
      <span>careers — <a href="mailto:team@jsl-studios.com">team@jsl-studios.com</a></span>
      </div>
      </div>
      </div>
      </div>
      </section>

      <Behaviors />
    </PageShell>
  )
}
