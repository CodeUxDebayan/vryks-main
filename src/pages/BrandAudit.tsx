import { useState, type FormEvent } from 'react';
import { STUDIO } from '../data/studio';
import { PageShell } from './PageShell';

const LOOK_AT: [string, string][] = [
  ['First impression', 'What people understand about you in the first five seconds.'],
  ['Look', 'Whether your brand looks like you everywhere, or like a different company on every platform.'],
  ['Words', 'Whether your website and posts tell people why to choose you.'],
  ['Website', 'Speed, clarity and where people drop off.'],
  ['Social', 'What your content is earning: saves, sends and follows, not just likes.'],
  ['Search', 'How you show up on Google and in AI answers.'],
];

type Errors = { email?: string; brand?: string };

/**
 * The free Brand Audit. There is no server behind the form: it writes the
 * request into the visitor's own email, so nothing leaves the page until they
 * press send.
 */
export default function BrandAuditPage() {
  const [errors, setErrors] = useState<Errors>({});
  const [request, setRequest] = useState<{ href: string; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const email = value('email');
    const brand = value('brand');
    const next: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'We need a work email to send the audit.';
    if (!brand) next.brand = 'Tell us the brand, so we can study it.';
    setErrors(next);
    if (next.email || next.brand) {
      (form.elements.namedItem(next.email ? 'email' : 'brand') as HTMLInputElement).focus();
      return;
    }
    const rows: [string, string][] = [
      ['Name', value('name')],
      ['Work email', email],
      ['Brand and website', brand],
      ['Instagram or LinkedIn', value('handle')],
      ['What worries me most', value('worry')],
    ];
    const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
    const href = `mailto:${STUDIO.email}?subject=${encodeURIComponent(`Free Brand Audit: ${brand}`)}&body=${encodeURIComponent(text)}`;
    setRequest({ href, text });
    setCopied(false);
    window.location.href = href;
  };

  return (
    <PageShell
      path="/brand-audit"
      title="Free Brand Audit: Where Is Your Brand Losing People? | VRYKS"
      description="Get a free written Brand Audit from VRYKS: how your brand looks, reads and performs everywhere it shows up online, and what to fix first. No obligation."
    >
      <h1 className="vpg__title">
        Where is your brand <em>losing people?</em>
      </h1>
      <p className="vpg__lead">
        Send us your brand. We&rsquo;ll study it the way a new customer meets it, then send you a written read of what&rsquo;s working, what isn&rsquo;t and
        what to fix first. Free. No obligation.
      </p>
      <p className="vpg__lead">We analyse it in depth, and it reaches you within 24 hours.</p>
      <a className="vpg__button" href="#audit-form">
        Get my free audit
      </a>

      <h2>What we look at</h2>
      <dl className="vpg__grid">
        {LOOK_AT.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>

      <h2>What you get</h2>
      <ul>
        <li>A written audit, in plain language</li>
        <li>The three things to fix first</li>
        <li>What we&rsquo;d do about each, if you want us to</li>
      </ul>

      <h2 id="audit-form">Send us your brand</h2>
      {request && (
        <div className="vpg__sent" role="status">
          <p>
            <strong>One last step: press send.</strong> Your email app has the request ready. Your audit arrives within 24 hours of us receiving it.
          </p>
          <p>No email app opened? Copy the request and send it to {STUDIO.email}.</p>
          <pre>{request.text}</pre>
          <div className="vpg__actions">
            <button type="button" className="vpg__button" onClick={() => navigator.clipboard.writeText(request.text).then(() => setCopied(true))}>
              {copied ? 'Copied' : 'Copy the request'}
            </button>
            <a href={request.href}>Open email again</a>
            <button type="button" className="vpg__text" onClick={() => setRequest(null)}>
              Edit my answers
            </button>
          </div>
        </div>
      )}
      {/* Kept mounted behind the confirmation, so going back returns to what was typed. */}
      <form className="vpg__form" noValidate onSubmit={submit} hidden={!!request}>
        <label>
          <span>Your name</span>
          <input name="name" autoComplete="name" maxLength={80} />
        </label>
        <label>
          <span>Work email</span>
          <input name="email" type="email" autoComplete="email" maxLength={120} required aria-invalid={!!errors.email} />
          {errors.email && <small>{errors.email}</small>}
        </label>
        <label>
          <span>Brand name and website</span>
          <input name="brand" autoComplete="organization" maxLength={160} required aria-invalid={!!errors.brand} />
          {errors.brand && <small>{errors.brand}</small>}
        </label>
        <label>
          <span>Instagram or LinkedIn handle</span>
          <input name="handle" maxLength={120} />
        </label>
        <label className="vpg__wide">
          <span>What worries you most about your brand right now?</span>
          <textarea name="worry" rows={4} maxLength={600} />
        </label>
        <p className="vpg__consent vpg__wide">
          We use these details only to write and send your audit. See our <a href="/privacy">Privacy Policy</a>.
        </p>
        <div className="vpg__wide">
          <button type="submit" className="vpg__button">
            Get my free audit
          </button>
        </div>
      </form>

      <p className="vpg__quote">
        It doesn&rsquo;t flatter anyone. <em>That&rsquo;s the point.</em>
      </p>
    </PageShell>
  );
}
