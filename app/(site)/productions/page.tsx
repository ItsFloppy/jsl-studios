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
              {/* Shown by lib/behaviors/site.ts when the row overflows. */}
              <div className="prod-nav" data-carousel-nav="" hidden>
                <button type="button" data-carousel-prev="" aria-label={`Previous ${category.title}`}>←</button>
                <button type="button" data-carousel-next="" aria-label={`Next ${category.title}`}>→</button>
              </div>
            </div>
            <div className={`prod-row per-${category.perRow}`} data-carousel="" data-reveal="" role="group" aria-label={category.title} tabIndex={0}>
              {category.projects.map((project, i) => (
                // Only the first row's first screenful is above the fold: the rest load lazily.
                <ProdCard key={project.id} project={project} label={category.label} perRow={category.perRow} eager={ci === 0 && i < category.perRow} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <Behaviors />
    </PageShell>
  )
}
