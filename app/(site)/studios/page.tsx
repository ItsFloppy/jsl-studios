import type { Metadata } from 'next'
import Image from 'next/image'
import { Behaviors } from '@/components/Behaviors'
import { FilmStory } from '@/components/FilmStory'
import { PageShell } from '@/components/PageShell'
import { getFilms } from '@/lib/sanity.queries'

export const metadata: Metadata = {
  title: 'JSL Studios — Feature Films',
  description:
    "Inspired by the grandeur of Hollywood's golden age and the power of escapism, JSL Studios creates, develops and produces epic-scale narrative independent feature films.",
  alternates: { canonical: '/studios' },
}

// Films come from Sanity: re-rendered at most once a minute (ISR).
export const revalidate = 60

export default async function StudiosPage() {
  const films = await getFilms()

  return (
    <PageShell page="studios">
      <section className="studios-hero">
        {/* On a phone the hero is taller than 16:9: the photo is drawn wider than the screen. */}
        <div className="studios-hero-photo">
          <Image src="/assets/photos/top-studio.webp" alt="" fill sizes="(max-width: 600px) 220vw, (max-width: 820px) 150vw, 100vw" loading="eager" fetchPriority="high" />
        </div>
        <div className="studios-hero-inner">
          <div className="studios-hero-row">
            <h1>The magic of cinema is what defines our destiny</h1>
            <div className="studios-hero-copy">
              <p>
                Inspired by the grandeur of Hollywood&rsquo;s golden age and the everlasting power of escapism, JSL Studios creates,
                develops, and produces epic-scale narrative independent feature films.
              </p>
              <p>We invite audiences of all ages and backgrounds to leave reality behind and enter worlds beyond their wildest imagination.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap features-top">
        <div className="features-head" data-reveal="">
          <h2>Our features</h2>
          <span className="features-hint">Scroll to step through each film</span>
        </div>
      </div>
      <FilmStory films={films} />

      <Behaviors />
    </PageShell>
  )
}
