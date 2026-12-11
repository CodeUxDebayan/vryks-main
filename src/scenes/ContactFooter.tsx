import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { clamp01, phase, revealEase } from '../lib/math';
import { STUDIO } from '../data/studio';
import { jumpToScene } from '../experience/stage';
import { sceneById } from '../experience/scenes';
import { openBooking } from '../lib/booking';

/**
 * 13 · Contact. A quiet footer on black: the studio line and its links up
 * top, and behind everything the name itself, rising letter by letter out of
 * a dark meadow. The hills hold v, r, k and s; the y stands in front of them,
 * so its tail is never cut.
 */
const CITIES = [
  { name: 'Kolkata', tz: 'Asia/Kolkata' },
  { name: 'Dubai', tz: 'Asia/Dubai' },
  { name: 'London', tz: 'Europe/London' },
  { name: 'New York', tz: 'America/New_York' },
];

const COLUMNS: { title: string; links: { label: string; go?: () => void; href?: string }[] }[] = [
  {
    title: 'Studio',
    links: [
      { label: 'Pillars', go: () => jumpToScene(sceneById('pillars').jump) },
      { label: 'Why us', go: () => jumpToScene(sceneById('why').jump) },
      { label: 'Problems', go: () => jumpToScene(sceneById('diagnosis').jump) },
      { label: 'Pricing', go: () => jumpToScene(sceneById('proposition').jump) },
    ],
  },
  {
    title: 'Work',
    links: [
      { label: 'Selected work', go: () => jumpToScene(sceneById('works').jump) },
      { label: 'Clients', go: () => jumpToScene(sceneById('clients').jump) },
      { label: 'Client notes', go: () => jumpToScene(sceneById('testimonials').jump) },
      { label: 'FAQs', go: () => jumpToScene(sceneById('faq').jump) },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Book a Working Session', go: () => openBooking() },
      { label: 'Free Brand Audit', href: '/brand-audit' },
      { label: STUDIO.email, href: `mailto:${STUDIO.email}` },
      { label: 'LinkedIn', href: STUDIO.linkedin },
    ],
  },
];

const LETTERS = ['V', 'R', 'Y', 'K', 'S'];
/** Each letter rises out of the meadow in turn and lands on one shared baseline. */
const rise = (p: number, i: number) => revealEase(clamp01((p - i * 0.08) / 0.5));

export function ContactFooterScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  const p = clamp01(scrollProgress);
  const top = revealEase(phase(p, 0.05, 0.35));
  const mark = phase(p, 0.2, 0.75);
  const meadow = revealEase(phase(p, 0.1, 0.5));
  const clock = (timeZone: string) => now.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false });

  // One <text> per layer, with identical glyph runs: the back layer draws
  // every letter but the y, the front layer only the y, so they stay in
  // register while each letter rises on its own offset. SVG dy is relative
  // per glyph, so absolute offsets become steps.
  const offsets = LETTERS.map((_, i) => (1 - rise(mark, i)) * 170);
  const dy = offsets.map((o, i) => (o - (i ? offsets[i - 1] : 0)).toFixed(1)).join(' ');
  const word = () =>
    LETTERS.map((ch, i) => (
      <tspan key={ch} fillOpacity={rise(mark, i)}>
        {ch}
      </tspan>
    ));

  return (
    <footer id="contact-footer" className="ft" style={{ opacity: phase(p, 0, 0.1) }}>
      <div className="ft__top" style={{ opacity: top, transform: `translateY(${(1 - top) * 20}px)` }}>
        <div className="ft__brand">
          <span className="ft__logo">VRYKS</span>
          <p>VRYKS is a creative and media studio. Strategy · Creative · Content · Technology · Production · Growth. One studio.</p>
          <p className="ft__open">
            Kolkata · <span>{clock('Asia/Kolkata')}</span> IST · Studio open
          </p>
          <span className="ft__social">
            <a href={STUDIO.linkedin} target="_blank" rel="noopener noreferrer" aria-label="VRYKS on LinkedIn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-4v-11Z" />
              </svg>
            </a>
            <a href={`mailto:${STUDIO.email}`} aria-label="Email the studio">
              <Mail size={18} />
            </a>
          </span>
          <button type="button" className="ft__cta" onClick={() => openBooking()}>
            Book a Working Session
          </button>
        </div>

        <nav className="ft__cols" aria-label="Footer">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3>{col.title}</h3>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.href ? (
                      <a className="ft__link" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                        {l.label}
                      </a>
                    ) : (
                      <button type="button" className="ft__link" onClick={l.go}>
                        {l.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3>Local time</h3>
            <ul>
              {CITIES.map((c) => (
                <li key={c.name} className="ft__time">
                  {c.name} <span>{clock(c.tz)}</span>
                </li>
              ))}
            </ul>
          </div>
        </nav>

      </div>

      {/* The meadow background (reduced opacity) and the whole VRYKS wordmark layered over it. */}
      <div className="ft__land" aria-hidden="true">
        <img className="ft__meadow" src="/meadow-dark.webp" alt="" draggable={false} style={{ transform: `translateY(${(1 - meadow) * 12}%)` }} />
        <svg className="ft__word ft__word--front" viewBox="0 0 1000 220">
          <defs>
            <linearGradient id="ft-vryks-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ca3af" />
              <stop offset="55%" stopColor="#4b5563" />
              <stop offset="100%" stopColor="#18181b" />
            </linearGradient>
          </defs>
          <text x="500" y="214" textAnchor="middle" dy={dy} fill="url(#ft-vryks-grad)">
            {word()}
          </text>
        </svg>
      </div>
      <p className="ft__legal">
        Where ambition comes to life. © {STUDIO.founded} {STUDIO.legal}.{' '}
        <span className="ft__policy">
          <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a>
        </span>
      </p>
      <span className="sr-only">vryks</span>
    </footer>
  );
}
