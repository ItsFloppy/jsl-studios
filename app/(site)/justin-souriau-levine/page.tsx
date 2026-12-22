import type { Metadata } from 'next'
import Image from 'next/image'
import { Behaviors } from '@/components/Behaviors'
import { PageShell } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Justin Souriau-Levine — JSL Studios',
  description:
    'Justin Souriau-Levine is an award-winning filmmaker, producer, writer and actor, and the Founder & CEO of JSL Studios. A life built around storytelling.',
  alternates: { canonical: '/justin-souriau-levine' },
}

/** A photo of the story, cropped to its frame around the point set in site.css. */
function Photo({ name, className = '', sizes }: { name: string; className?: string; sizes: string }) {
  return (
    <div className={`jst-photo ${className}`} data-reveal="">
      <Image src={`/assets/justin/${name}.webp`} alt="" fill sizes={sizes} />
    </div>
  )
}

const HALF = '(max-width: 820px) 100vw, min(50vw, 720px)'

export default function JustinPage() {
  return (
    <PageShell page="justin">
      <section className="wrap jst-head">
        <a className="back-link" href="/about#team">
          <svg width="12" height="10" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M11 5H1.5M5 1 1 5l4 4" /></svg>
          Back to team
        </a>
        <div className="jst-intro">
          <div className="jst-portrait" data-reveal="">
            <Image src="/assets/justin/portrait.webp" alt="Justin Souriau-Levine — portrait" fill priority sizes="(max-width: 820px) 100vw, min(33vw, 460px)" />
          </div>
          <div className="jst-intro-body">
            <h1>Justin <span className="nowrap">Souriau-Levine</span></h1>
            <p className="jst-tag">Filmmaker. Producer. Storyteller. Studio Builder.</p>
            <p className="jst-lead">A life built around storytelling.</p>
            <i className="jst-rule" aria-hidden="true"></i>
            <div className="jst-copy" data-reveal="" data-delay="120">
              <p>Justin Souriau-Levine is an award-winning filmmaker, producer, writer and actor, and the Founder &amp; CEO of JSL Studios.</p>
              <p>Born in New York in 2000, Justin began making films at the age of seven. What started with short films created through his first production company, Dingueling Productions, eventually grew into a lifelong pursuit of filmmaking, storytelling and entertainment. Between 2007 and 2017, he completed more than twenty short films before moving into feature filmmaking.</p>
              <p>In 2020, he founded Justin Souriau-Levine Studios in New York, beginning a new chapter focused on independent feature films and cinematic storytelling.</p>
            </div>
            <ul className="jst-facts" data-reveal="" data-delay="240">
              <li><b>2000</b><span>Born in New York</span></li>
              <li><b>20+</b><span>Short films, 2007 to 2017</span></li>
              <li><b>2020</b><span>Founded JSL Studios</span></li>
            </ul>
          </div>
        </div>
      </section>

      <div className="wrap jst-body">
        <section className="jst-performance">
          <h2 className="jst-title" data-reveal="">Before film, there was performance</h2>
          <div className="jst-split">
            <div className="jst-copy">
              <p data-reveal="">Long before building a film studio, Justin was already immersed in the world of performance.</p>
              <p data-reveal="">In 2010, he made his stage debut with American Ballet Theatre. Over the following decade, he performed in hundreds of productions across some of the world's most renowned stages, including the Metropolitan Opera House, Lincoln Center's Koch Theater, the Kennedy Center, BAM and major venues in Japan.</p>
              <p data-reveal="">His work with American Ballet Theatre included featured roles in productions such as The Nutcracker, Whipped Cream, The Sleeping Beauty, Don Quixote, Giselle, Manon, Romeo &amp; Juliet, Swan Lake, Le Corsaire, Cinderella, La Bayadère, Othello and The Golden Cockerel.</p>
              <p data-reveal="">During this period, he was featured by publications and media including The New York Times, The Wall Street Journal, The Washington Post, Los Angeles Times, Town &amp; Country and Dance Magazine. He received Dance Magazine's Best Child Performer award in 2011 and Best Performances recognition in 2012.</p>
            </div>
            <Photo name="ballet" className="ballet" sizes={HALF} />
          </div>
          <blockquote className="jst-quote" data-reveal="">Performance taught him something that would later become central to his filmmaking: cinema is not only about what you see. It is about what an audience feels.</blockquote>
        </section>

        <section className="jst-filmmaker">
          <div className="jst-pair">
            <Photo name="film-balcony" className="balcony" sizes={HALF} />
            <Photo name="film-crew" className="crew" sizes={HALF} />
          </div>
          <div className="jst-side">
            <h2 data-reveal="">The filmmaker</h2>
            <div className="jst-copy">
              <p data-reveal="">Justin's filmmaking career began at seven years old.</p>
              <p data-reveal="">After years of short-form filmmaking, he began developing feature projects, including Codename Bluebird, The Roof's Edge and The Movers, before establishing JSL Studios and producing The Greatest Race in 2021. The Greatest Race marked the beginning of JSL's feature-film journey.</p>
              <p data-reveal="">Justin followed it with Planet of the Astronauts (2022), which premiered at the Directors Guild of America in New York before receiving a theatrical release across the Northeastern United States. The film was subsequently screened at Harvard University and the Lycée Français de New York Cultural Center, where Justin participated in discussions with audiences.</p>
              <p data-reveal="">His work has since expanded across feature films, documentary, commercial production, fashion and branded content. As Executive Producer of Her Fight, His Name: The Story of Gwen Carr and Eric Garner, Justin received three New York Emmy Awards. His filmmaking has also received recognition through Film Threat's Award This!, including nominations for Best Director and recognition for Planet of the Astronauts.</p>
            </div>
          </div>
        </section>

        <section className="jst-building">
          <div className="jst-split">
            <Photo name="camera-rig" className="rig" sizes={HALF} />
            <div className="jst-copy">
              <h2 className="jst-title sky" data-reveal="">Building JSL</h2>
              <p data-reveal="">What began as a film company has continued to evolve. Under Justin's leadership, JSL has expanded beyond feature filmmaking into commercial production, branded content, fashion films and runway production.</p>
              <p data-reveal="">The studio has produced campaigns and commercials for companies including Vosita Healthcare and Microwize Technologies, while developing fashion productions and runway coverage for Global Fashion Collective and LaQuan Smith during New York and Paris Fashion Weeks.</p>
              <p data-reveal="">The philosophy behind this expansion is simple: the same attention to storytelling, performance, music, visual language and production value can be brought to a feature film, a fashion show, a campaign or a commercial. This has become an increasingly important part of Justin's vision for JSL — building a studio where cinema and creative production can exist within the same ecosystem.</p>
            </div>
          </div>
          <blockquote className="jst-quote gold" data-reveal="">Cinema should not be confined to cinema.</blockquote>
        </section>

        <section className="jst-music">
          <div className="jst-split">
            <div className="jst-copy">
              <h2 className="jst-title sky" data-reveal="">Music, performance &amp; cinema</h2>
              <p data-reveal="">Music has always played an important role in Justin's creative approach. His work has been recognized for its musicality, and his early filmmaking career included collaborations with composers and musicians including Henry Mancini, Victor Young, Stephen Sondheim, Guillermo Klein, Magali Souriau and Olivia Paris.</p>
              <p data-reveal="">He has also worked as a musical artist himself. In 2019, his band Yellow Man released Beautiful Day to be Alive, followed by Orange Sunset in 2020.</p>
              <blockquote className="jst-quote gold small" data-reveal="">Across film, dance and music, a common thread runs through Justin's work: rhythm, spectacle, performance and emotion.</blockquote>
            </div>
            <div className="jst-end">
              <Photo name="on-screen" className="scene" sizes={HALF} />
              <a className="btn btn-sky" href="/about#team">Back to team</a>
            </div>
          </div>
        </section>
      </div>

      <Behaviors />
    </PageShell>
  )
}
