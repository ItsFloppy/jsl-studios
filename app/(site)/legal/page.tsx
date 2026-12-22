import type { Metadata } from 'next'
import { PageShell } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Legal notice — JSL Studios',
  description: 'Publisher, hosting and credits of the JSL Studios website.',
  alternates: { canonical: '/legal' },
}

// Required by French law (LCEN, art. 6) for a site run from a Paris office.
export default function LegalPage() {
  return (
    <PageShell page="legal">
      <section className="wrap prod-hero">
        <div className="prod-hero-row">
          <h1>Legal notice</h1>
        </div>
      </section>
      <section className="wrap legal-body">
        <h2>Publisher</h2>
        <p>
          Justin Souriau-Levine Studios LLC
          <br />
          172E, 95th Street, New York, NY 10128, United States
          <br />
          Paris office: 6 rue d’Armaille, 75017 Paris, France
          <br />
          <a href="mailto:team@jsl-studios.com">team@jsl-studios.com</a>, <a href="tel:+13479620268">+1 (347) 962-0268</a>
        </p>
        <p>Director of publication: Justin Souriau-Levine, Founder &amp; CEO.</p>

        <h2>Hosting</h2>
        <p>
          Netlify, Inc., San Francisco, California, United States (<a href="https://www.netlify.com" target="_blank" rel="noopener">netlify.com</a>).
        </p>

        <h2>Content and credits</h2>
        <p>
          Copywriter: Hugo Bonnain
          <br />
          Webmaster: Martin Cornu-Mansuy
        </p>
        <p>
          Film stills, photographs, logos and texts on this site belong to JSL Studios or to their respective owners, and
          are shown with their permission. Partner logos are trademarks of their owners. No part of the site may be
          reproduced without written permission.
        </p>

        <h2>Personal data</h2>
        <p>
          How the newsletter handles your email address is set out in the <a href="/privacy">privacy policy</a>.
        </p>
      </section>
    </PageShell>
  )
}
