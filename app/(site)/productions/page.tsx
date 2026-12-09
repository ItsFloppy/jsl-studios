import type { Metadata } from 'next'
import { Behaviors } from '@/components/Behaviors'
import { PageShell } from '@/components/PageShell'
import { ProdCard } from '@/components/ProdCard'
import { getProductionCategories } from '@/lib/sanity.queries'

export const metadata: Metadata = {
  title: 'JSL Productions — Cinematic Storytelling for Brands',
  description:
    'JSL Productions brings cinematic storytelling to brands, companies and cultural partners: campaigns, runway films and commercials, from fashion and luxury to food & beverage, real estate and beyond.',
  alternates: { canonical: '/productions' },
}

// Projects come from Sanity: re-rendered at most once a minute (ISR).
export const revalidate = 60

export default async function ProductionPage() {
  const categories = await getProductionCategories()

  return (
    <PageShell page="productions">
      <section className="wrap prod-hero">
        <div className="kicker">
          <span className="kicker-line sky"></span>
          <span>JSL Productions</span>
        </div>
        <div className="prod-hero-row">
          <h1>Cinematic storytelling for brands, companies &amp; cultural partners</h1>
          <p>We bring our cinematic expertise to projects of every scale, from fashion and luxury to food &amp; beverage, real estate and beyond.</p>
        </div>
      </section>

      <section className="wrap prod-groups">
        {categories.map((category, ci) => (
          <div key={category.id} className="prod-group">
            <div className="prod-group-head" data-reveal="">
              <h2>{category.title}</h2>
            </div>
            <div className={`prod-carousel per-${category.perRow}`} data-reveal="">
              <div className="prod-row" data-carousel="" role="group" aria-label={category.title} tabIndex={0}>
                {category.projects.map((project, i) => (
                  // Only the first row's first screenful is above the fold: the rest load lazily.
                  <ProdCard key={project.id} project={project} label={category.label} perRow={category.perRow} eager={ci === 0 && i < category.perRow} />
                ))}
              </div>
              {/* Shown by lib/behaviors/site.ts once the row overflows, which also makes it loop. */}
              <button type="button" className="prod-nav prev" data-carousel-prev="" aria-label={`Previous ${category.title}`}>
                <Chevron d="M15 4 7 12l8 8" />
              </button>
              <button type="button" className="prod-nav next" data-carousel-next="" aria-label={`Next ${category.title}`}>
                <Chevron d="m9 4 8 8-8 8" />
              </button>
            </div>
          </div>
        ))}
      </section>

      <Behaviors />
    </PageShell>
  )
}

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.2} aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  )
}
