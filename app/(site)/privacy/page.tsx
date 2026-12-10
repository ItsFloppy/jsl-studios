import type { Metadata } from 'next'
import { PageShell } from '@/components/PageShell'

export const metadata: Metadata = {
  title: 'Privacy policy — JSL Studios',
  description: 'What the JSL Studios website collects (only a newsletter email address) and your rights over it.',
  alternates: { canonical: '/privacy' },
}

// What the site really does: no cookies, no analytics, fonts and images served from the
// site itself; the only personal data is the newsletter address, passed on to Mailchimp
// from the server (app/api/newsletter/route.ts). Keep this page in step with the code.
export default function PrivacyPage() {
  return (
    <PageShell page="privacy">
      <section className="wrap prod-hero">
        <div className="prod-hero-row">
          <h1>Privacy policy</h1>
        </div>
      </section>
      <section className="wrap legal-body">
        <h2>Who is responsible</h2>
        <p>
          Justin Souriau-Levine Studios LLC, 172E, 95th Street, New York, NY 10128, United States, with an office at 6 rue
          d’Armaille, 75017 Paris, France. For any question about your data, write to{' '}
          <a href="mailto:communication@jsl-studios.com">communication@jsl-studios.com</a>.
        </p>

        <h2>What we collect</h2>
        <p>
          Only the email address you give when you sign up for the newsletter. Browsing the site collects nothing else: no
          cookies, no analytics, no advertising trackers. Fonts and images are served by the site itself, so your browser
          does not contact any other company while you read it.
        </p>
        <p>
          Like any web host, Netlify receives your IP address to deliver the pages, and uses it for a short time to stop
          abuse of the sign-up form (at most five attempts a minute).
        </p>

        <h2>Why, and on what basis</h2>
        <p>
          We use your address only to send you news of our films and productions. The basis is your consent (GDPR,
          art. 6(1)(a)), confirmed twice: when you sign up, then by clicking the link in the confirmation email. Until you
          confirm, you receive nothing else.
        </p>

        <h2>Who receives it</h2>
        <p>
          The list is kept by Mailchimp (Intuit Inc.), in the United States, under the European Commission’s standard
          contractual clauses and the EU-US Data Privacy Framework. We never sell or share it with anyone else.
        </p>

        <h2>How long</h2>
        <p>Until you unsubscribe. Every email has an unsubscribe link, which takes effect at once.</p>

        <h2>Your rights</h2>
        <p>
          You may access, correct or delete your data, object to its use or withdraw your consent at any time, by writing
          to the address above. If you think your rights are not respected, you may complain to the CNIL (
          <a href="https://www.cnil.fr" target="_blank" rel="noopener">cnil.fr</a>) or to the data protection authority of
          your country.
        </p>
      </section>
    </PageShell>
  )
}
