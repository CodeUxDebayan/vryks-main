import { STUDIO } from '../data/studio';
import { PageShell } from './PageShell';

export default function PrivacyPage() {
  const mail = <a href={`mailto:${STUDIO.email}`}>{STUDIO.email}</a>;

  return (
    <PageShell
      path="/privacy"
      title="Privacy Policy | VRYKS"
      description="How VRYKS handles your details: nothing is collected without your consent, nothing is sold, and you can ask us to delete it."
    >
      <h1 className="vpg__title">
        Privacy <em>Policy.</em>
      </h1>
      <p className="vpg__date">Last updated 10 December 2026</p>
      <p className="vpg__lead">
        {STUDIO.legal} (&ldquo;VRYKS&rdquo;, &ldquo;we&rdquo;) runs vryks.com from {STUDIO.city}, {STUDIO.country}. The short version: nothing happens to
        your details without your consent. We collect only what you choose to send us, use it only for the reason you sent it, and never sell it.
      </p>

      <h2>Nothing without your consent</h2>
      <ul>
        <li>We don&rsquo;t collect your personal details unless you send them to us.</li>
        <li>Our website sets no cookies of its own and runs no analytics or advertising trackers.</li>
        <li>We don&rsquo;t add you to a mailing list unless you ask to be on it.</li>
        <li>We don&rsquo;t publish your name, logo, work or words unless you have agreed to it.</li>
      </ul>

      <h2>What you send us</h2>
      <ul>
        <li>
          <strong>To book a Working Session:</strong> your name, work email, brand and website, and anything you choose to tell us about what you need,
          where you sell, the stage of your business, your budget and your goals.
        </li>
        <li>
          <strong>To get a Brand Audit:</strong> your name, work email, brand and website, a social handle and what worries you about your brand. The form
          prepares an email on your own device. We receive nothing until you send it.
        </li>
        <li>
          <strong>When you write to us:</strong> whatever you put in your message.
        </li>
      </ul>

      <h2>What we use it for</h2>
      <p>
        To reply to you, to prepare for your session, to write your audit, to send you a scope and price, and, if we work together, to run your project. To
        prepare, we look at what is already public about your brand, such as your website, social profiles and search results. If we ever want to use your
        details for anything else, we ask you first.
      </p>

      <h2>Who else handles it</h2>
      <ul>
        <li>
          <strong>Calendly</strong> runs our booking calendar. When you press &ldquo;Next: pick a time&rdquo;, your answers are passed to Calendly to fill
          in the booking for you. Calendly may set its own cookies, under{' '}
          <a href="https://calendly.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
            its privacy notice
          </a>
          .
        </li>
        <li>
          <strong>Google Fonts</strong> supplies one typeface on our home page. Your browser contacts Google to download it, so Google sees your IP
          address.
        </li>
        <li>
          <strong>Our hosting and email providers</strong> carry the website and our messages, and may keep standard technical records, such as IP address
          and browser type.
        </li>
      </ul>
      <p>
        Some of these providers work outside {STUDIO.country}. We don&rsquo;t sell or rent your details. We share them with anyone else only if you agree,
        or if the law requires it.
      </p>

      <h2>How long we keep it</h2>
      <p>Only as long as we need it for the reason you sent it, or as long as the law requires, for example for invoices. After that we delete it.</p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the details we hold about you, correct them, delete them, or withdraw your consent at any time. Write to {mail}. If you are not
        happy with our answer, you can complain to the data protection authority where you live.
      </p>

      <h2>Security</h2>
      <p>We take reasonable care to protect your details and limit who can see them. No website or inbox is perfectly secure.</p>

      <h2>Children</h2>
      <p>Our services are for businesses. We don&rsquo;t knowingly collect details from anyone under 18.</p>

      <h2>Changes and contact</h2>
      <p>If this policy changes, the new version appears here with a new date. Questions go to {mail}.</p>
    </PageShell>
  );
}
