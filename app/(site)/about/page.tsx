import type { Metadata } from 'next'
import Image from 'next/image'
import { Behaviors } from '@/components/Behaviors'
import { AboutTabs, LoadIfOpen } from '@/components/AboutTabs'
import { CeoFeature } from '@/components/CeoFeature'
import { ContactPanel } from '@/components/ContactPanel'
import { NetworkLegend } from '@/components/NetworkLegend'
import { PageShell } from '@/components/PageShell'
import { PartnerBand } from '@/components/PartnerBand'
import { TeamGroup } from '@/components/TeamGroup'
import type { NetworkTile } from '@/lib/behaviors/about'
import { optimisedSrc } from '@/lib/sanity.image'
import { getNetwork, getTeamGroups } from '@/lib/sanity.queries'

export const metadata: Metadata = {
  title: 'About — JSL Studios',
  description:
    'JSL Studios is an independent film production studio built to deliver the magic, scale and craft of classical cinema to a new generation of audiences. New York City, 2020.',
  alternates: { canonical: '/about' },
}

// Team and network come from Sanity: re-rendered at most once a minute (ISR).
export const revalidate = 60

const CEO_NAME = 'Justin Souriau-Levine'
const LOGO_WIDTH = 640

// The widths the photos are drawn at. Each covers its frame: where that is taller than 16:9
// (the hero on a phone), the photo is drawn wider than the screen.
const FULL = '(max-width: 820px) 150vw, 100vw'
const BAND = '(max-width: 600px) 110vw, 100vw'
const TRIO = '(max-width: 600px) 170vw, (max-width: 950px) 70vw, min(75vw, 1640px)'

export default async function AboutPage() {
  const [team, network] = await Promise.all([getTeamGroups(), getNetwork()])

  // Highlighted sectors (the institutional partners) get a row of their own above the
  // mosaic; the others are its filters.
  const bands = network.filter((s) => s.highlight)
  const sectors = network.filter((s) => !s.highlight)

  // The mosaic is laid out by script (lib/behaviors/about.ts): it gets one flat list,
  // each partner tagged with its sector's index in the filter bar.
  const tiles: NetworkTile[] = sectors.flatMap((sector, si) =>
    sector.partners.map((p) => ({
      name: p.name,
      rel: p.relationship,
      si,
      src: p.logo ? optimisedSrc(p.logo.src, LOGO_WIDTH) : undefined,
      url: p.url,
      invert: p.invertLogo,
      visibility: p.visibility,
    })),
  )

  return (
    <PageShell page="about">
      <section className="wrap about-head">
      <h1>Let&rsquo;s change the world, one film at a time.</h1>
      </section>

      <AboutTabs>
      <div className="about-tabs">
      <div className="about-tabs-inner" role="tablist" aria-label="About sections">
      {/* Only the selected tab is in the Tab order; the arrow keys move between tabs
          (lib/behaviors/about.ts). */}
      <button className="tab-btn" id="tab-story" data-tab="story" role="tab" aria-selected="true" aria-controls="panel-story" tabIndex={0}><span className="on-wide">Learn more about us</span><span className="on-phone">Our story</span></button>
      <button className="tab-btn" id="tab-team" data-tab="team" role="tab" aria-selected="false" aria-controls="panel-team" tabIndex={-1}>Team</button>
      <button className="tab-btn" id="tab-network" data-tab="network" role="tab" aria-selected="false" aria-controls="panel-network" tabIndex={-1}>Network</button>
      <button className="tab-btn" id="tab-contact" data-tab="contact" role="tab" aria-selected="false" aria-controls="panel-contact" tabIndex={-1}>Contact</button>
      </div>
      </div>

      {/* ============ Story ============ */}
      <div id="panel-story" role="tabpanel" aria-labelledby="tab-story">

      <section className="story-hero">
      {/* Lazy in the markup, so that another tab's visitor never fetches it; LoadIfOpen has it
          fetched at once when this tab is the one open. */}
      <Image src="/assets/photos/top.webp" alt="Three women in cowboy hats at a saloon door, the one in the middle blowing on the barrel of her revolver" fill sizes={FULL} loading="lazy" fetchPriority="high" data-first="" suppressHydrationWarning />
      <LoadIfOpen tab="story" />
      <div className="story-hero-grad"></div>
      <div className="story-hero-inner">
      <h2>We make<br />absolute cinema.</h2>
      </div>
      </section>

      <section className="wrap story-statement">
      <p data-reveal="">JSL Studios is an independent film production studio built to deliver the magic, scale and craft of classical cinema to a new generation of audiences.</p>
      </section>

      <section className="wrap story-body">
      <div className="story-cols">
      <div className="story-cols-title">
      <span>New York City, 2020.</span>
      </div>
      <div className="story-cols-body">
      <p data-reveal="">Founded in 2020 at the heart of New York City, JSL began with the development and production of narrative independent feature films, and has since grown into a multidisciplinary studio working across cinema, fashion, advertising, and entertainment.</p>
      <p data-reveal="" data-delay="80">Our work ranges from original narrative epic-scale feature films to high-end cinematic campaigns, fashion films, runway content, and commercials.</p>
      <p data-reveal="" data-delay="160">Across every format, our ambition remains the same: to bring fantastic stories to life via the magic, beauty, emotion, and production value of cinema.</p>
      </div>
      </div>

      <div className="two-worlds">
      <div className="two-worlds-head">
      <span className="tw-title"><span className="tw-part">A studio</span> <span className="tw-dash d-gold">—</span> <span className="tw-part">A production house</span> <span className="tw-dash d-sky">—</span> <span className="tw-part">A creative platform</span></span>
      <span className="tw-sub">JSL operates across two complementary worlds.</span>
      </div>
      <div className="two-worlds-grid">
      <div className="world-card" data-reveal="">
      <span className="world-name">JSL Studios</span>
      <p>JSL Studios writes, develops, and produces original narrative independent feature films, creating stories, characters, and worlds with the ambition to grow into a distinctive, industry-leading film studio. It is the creative engine behind films made to captivate four-quadrant audiences around the world.</p>
      </div>
      <div className="world-card sky" data-reveal="" data-delay="120">
      <span className="world-name">JSL Productions</span>
      <p>JSL Productions brings that same cinematic vision to brands, companies, and cultural entities. We primarily partner with fashion houses, luxury brands, cultural institutions, and entertainment companies to create campaigns, short films, runway films, and commercial work with a scale and attention to detail comparable to cinema.</p>
      </div>
      </div>
      </div>
      <p className="one-vision">Different projects. One vision.</p>

      <div className="story-cols">
      <div className="story-cols-title">
      <span>From independent films to global studio</span>
      </div>
      <div className="story-cols-body">
      <p className="lede" data-reveal="">Born independent, JSL has always aimed for the stars.</p>
      <p data-reveal="" data-delay="80">Our first productions established the foundation. Each project has allowed us to grow our financial architecture, corporate teams, capabilities, network and the scale of what we create.</p>
      <p data-reveal="" data-delay="160">Today, JSL is building toward something larger: a globally recognized studio capable of developing original cinema, producing at scale and creating lasting relationships across the global entertainment and creative industries.</p>
      <p data-reveal="" data-delay="240">The company is designed to move between worlds — from the theatrical screen to fashion, from advertising to entertainment, from New York and Paris to new international markets.</p>
      </div>
      </div>
      </section>

      <section className="story-divider">
      <Image src="/assets/photos/middle.webp" alt="Red sandstone buttes above a desert plain, under a clear blue sky" fill sizes={BAND} />
      </section>

      <section className="wrap vision-sec">
      <div className="vision-head">
      <span className="vision-title">Our vision</span>
      <p>JSL Studios aims to become a global reference for independent, story-driven cinema — combining the creative freedom of an independent studio with the ambition, craft and production value traditionally associated with major Hollywood studios.</p>
      </div>
      {/* Three in a row; on a phone, a carousel (carouselBind() in lib/behaviors/site.ts). */}
      <div className="vision-carousel">
      <div className="vision-grid" data-carousel="" role="group" aria-label="Our vision">
      <figure className="vision-card" data-reveal="">
      <Image src="/assets/photos/top-studio.webp" alt="A three-masted tall ship under sail on the open sea" fill sizes={TRIO} />
      <div className="vision-grad"></div>
      <figcaption>
      <span className="v-label">Spectacular</span>
      <span className="v-line">without losing its soul.</span>
      </figcaption>
      </figure>
      <figure className="vision-card" data-reveal="" data-delay="120">
      <Image src="/assets/photos/trio-2.webp" alt="A smiling man in an apartment, seen between the cameras of a film shoot" fill sizes={TRIO} />
      <div className="vision-grad"></div>
      <figcaption>
      <span className="v-label">Ambitious</span>
      <span className="v-line">without losing its independence.</span>
      </figcaption>
      </figure>
      <figure className="vision-card pos-30" data-reveal="" data-delay="240">
      <Image src="/assets/photos/trio-3.webp" alt="A model in a brown leather jacket and a feathered mask on a runway, the audience behind" fill sizes={TRIO} />
      <div className="vision-grad"></div>
      <figcaption>
      <span className="v-label">Modern</span>
      <span className="v-line">without losing the timeless magic.</span>
      </figcaption>
      </figure>
      </div>
      </div>
      <div className="vision-close">
      <p data-reveal="">JSL draws on Hollywood&rsquo;s golden age, which made countless generations fall in love with cinema. We carry that feeling into the present, reimagining the sweep and romance of classical cinema through a contemporary, international lens — inviting audiences to be transported all over again.</p>
      <p data-reveal="" data-delay="100">Simultaneously, we seek to push the fashion, advertising, and entertainment industries toward a more cinematic standard of visual storytelling.</p>
      <p className="vision-close-big" data-reveal="" data-delay="200">At its heart, our work consists of creating moments of joy, entertainment, escapism, and movie magic for audiences around the world.</p>
      </div>
      </section>

      <section className="wrap world-sec">
      <div className="world-line">
      <span>New York</span><span className="d-gold">—</span><span>Paris</span><span className="d-sky">—</span><span>The world</span>
      </div>
      <div className="world-cols">
      <p>Born between the United States and France, JSL has always been international by nature. Today, our network is expanding into new territories, including Saudi Arabia, where we are building new relationships and creative opportunities across the fashion and entertainment markets.</p>
      <p className="w-big">Along with AMPAS (the Academy of Motion Picture Arts and Sciences), we believe the future of cinema and creative production is increasingly global, and JSL is here to be a part of that exciting future.</p>
      </div>
      </section>

      </div>

      {/* ============ Team ============ */}
      <div id="panel-team" role="tabpanel" aria-labelledby="tab-team" hidden>
      <CeoFeature />
      <LoadIfOpen tab="team" />
      {/* Justin has the section above to himself: he is left out of the portrait carousels. */}
      {team.map((group, i) => (
        <TeamGroup key={group.id} group={group} index={i} without={CEO_NAME} />
      ))}
      </div>

      {/* ============ Network ============ */}
      <div id="panel-network" role="tabpanel" aria-labelledby="tab-network" hidden>
      <section className="wrap network-sec">
      <div className="network-head">
      <h2>Connected by cinema</h2>
      <div className="network-copy">
      <p>JSL Studios works across industries, markets and creative communities — building relationships with brands, institutions, talent and organizations that share an appreciation for powerful storytelling and cinematic craft.</p>
      <p>From fashion &amp; luxury to entertainment, beauty, food &amp; beverage, sports and healthcare, our growing network reflects the sheer breadth of the worlds JSL operates within.</p>
      </div>
      </div>

      {bands.map((sector) => (
        <PartnerBand key={sector.id} sector={sector} />
      ))}

      <div className="network-browse">
      <NetworkLegend sectors={sectors} />

      <div className="network-mosaic" aria-label="JSL network of clients and partners"></div>
      </div>
      </section>
      </div>

      {/* ============ Contact ============ */}
      <div id="panel-contact" role="tabpanel" aria-labelledby="tab-contact" hidden>
      <ContactPanel />
      </div>
      </AboutTabs>

      <Behaviors network={tiles} />
    </PageShell>
  )
}
