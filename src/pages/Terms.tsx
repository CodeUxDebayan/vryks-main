import { STUDIO } from '../data/studio';
import { PageShell } from './PageShell';

export default function TermsPage() {
  const mail = <a href={`mailto:${STUDIO.email}`}>{STUDIO.email}</a>;

  return (
    <PageShell
      path="/terms"
      title="Terms of Use | VRYKS"
      description="The terms for using vryks.com: our work is original, nothing is used without consent, and clients own what we make for them."
    >
      <h1 className="vpg__title">
        Terms of <em>Use.</em>
      </h1>
      <p className="vpg__date">Last updated 10 December 2026</p>
      <p className="vpg__lead">
        These terms cover your use of vryks.com, run by {STUDIO.legal} (&ldquo;VRYKS&rdquo;, &ldquo;we&rdquo;). A client project also has its own written
        scope. Where the two disagree, the scope wins.
      </p>

      <h2>Our work is original</h2>
      <ul>
        <li>Everything we present as our work was made by us.</li>
        <li>We never claim anyone else&rsquo;s work as our own.</li>
        <li>We don&rsquo;t copy another brand&rsquo;s look, line or campaign, for ourselves or for a client.</li>
        <li>Where a project was shared with others, we claim only our part of it.</li>
        <li>
          Typefaces, software, open-source code, stock material, music and public-domain art that we use belong to their owners and are used on their terms.
        </li>
      </ul>
      <p>If you believe something on this site is yours and shouldn&rsquo;t be here, write to {mail}. We will look into it, and remove it if you are right.</p>

      <h2>Nothing without consent</h2>
      <ul>
        <li>We show a client&rsquo;s work, name, logo or words only with their permission.</li>
        <li>We don&rsquo;t publish a testimonial the client hasn&rsquo;t approved.</li>
        <li>Ideas and material you send us stay yours. We use them only to do what you asked.</li>
        <li>We keep what you tell us in confidence unless you agree otherwise or the law requires it.</li>
      </ul>

      <h2>Who owns what</h2>
      <p>
        <strong>Client work:</strong> you own it. Full IP transfers to you on completion, and your accounts, data and files stay in your name. Anything
        licensed from others, such as talent, music or typefaces, follows the licence agreed in your scope.
      </p>
      <p>
        <strong>This website:</strong> its design, writing, images, films and code are ours or licensed to us. Please don&rsquo;t copy or reuse them without
        our written permission. Client names and logos belong to the clients.
      </p>

      <h2>Working with us</h2>
      <p>
        The Working Session and the Brand Audit are free, and neither commits you to anything. A project begins only when we both agree a written scope and
        price. Nothing is charged before that.
      </p>

      <h2>What we don&rsquo;t promise</h2>
      <p>
        We don&rsquo;t guarantee followers, rankings or revenue. Nobody honest can. We guarantee what we control: a clear plan, the work delivered as
        agreed, honest numbers and fast changes when something isn&rsquo;t working. A Brand Audit is our professional opinion, and what you do with it is
        your decision.
      </p>

      <h2>What we won&rsquo;t make</h2>
      <p>Work for gambling or adult content, or health, medical or money claims that nobody can back up.</p>

      <h2>Using this website</h2>
      <p>
        Please don&rsquo;t try to break it, overload it, collect its content automatically or pass yourself off as us. We provide the site as it is and may
        change it at any time. We aren&rsquo;t responsible for other websites we link to.
      </p>

      <h2>Liability</h2>
      <p>As far as the law allows, we aren&rsquo;t liable for losses that come from using this website or relying on what is written on it.</p>

      <h2>Law</h2>
      <p>
        These terms follow the law of {STUDIO.country}, and the courts of {STUDIO.city} handle any dispute.
      </p>

      <h2>Changes and contact</h2>
      <p>If these terms change, the new version appears here with a new date. Questions go to {mail}.</p>
    </PageShell>
  );
}
