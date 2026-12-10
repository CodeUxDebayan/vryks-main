import { KineticText } from '../components/KineticText';
import { clamp01, phase } from '../lib/math';
import { PROJECTS, QUOTES } from '../data/studio';

/**
 * 11 · Client testimonials, dealt as a hand of cards under one lamp: each
 * card leaves the deck face down, lifts, turns over in the air and lands
 * square in a row across the centre, where it floats. Until a client signs off
 * a quote (QUOTES in data/studio.ts), their card shows the project instead,
 * and the heading reads "Recent work" rather than testimonials.
 */
const SUITS = [
  { rank: 'A', suit: '♠', red: false },
  { rank: 'K', suit: '♥', red: true },
  { rank: 'Q', suit: '♦', red: true },
  { rank: 'J', suit: '♣', red: false },
  { rank: '10', suit: '♠', red: false },
];

const HAND = SUITS.map((s, i) => {
  const project = PROJECTS[i % PROJECTS.length];
  const quote = QUOTES[i];
  return quote
    ? { ...s, quote: `“${quote.quote}”`, name: quote.name, role: quote.role, pending: false }
    : { ...s, quote: project.scope, name: project.client, role: project.sector, pending: true };
});

const ACCENT = { fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 400 } as const;
const TITLE = QUOTES.length ? [{ text: 'Client ' }, { text: 'testimonials.', style: ACCENT }] : [{ text: 'Recent ' }, { text: 'work.', style: ACCENT }];

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function TestimonialsScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const p = clamp01(scrollProgress);
  const head = smooth(phase(p, 0.02, 0.16));

  return (
    <div className="tt" style={{ opacity: phase(p, 0, 0.08) }}>
      <div className="tt__lamp" aria-hidden="true" />

      <header className="tt__head">
        <h2 className="tt__title">
          <KineticText by="char" progress={head} parts={TITLE} />
        </h2>
      </header>

      <div className="tt__table">
        <div className="tt__surface">
          <div className="tt__deck" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <img key={i} src="/cards/Back.webp" alt="" draggable={false} style={{ transform: `translate(${i * 2}px, ${i * -2}px) rotate(${(i - 1) * 1.5}deg)` }} />
            ))}
          </div>

          {HAND.map((card, i) => {
            const t = smooth(phase(p, 0.16 + i * 0.1, 0.32 + i * 0.1));
            const flip = smooth(phase(t, 0.25, 0.85));
            const lift = Math.sin(t * Math.PI) * 140;
            const slot = i - (HAND.length - 1) / 2;
            return (
              <div
                key={card.rank + card.suit}
                className="tt__slot"
                style={{
                  ['--x' as string]: slot * t,
                  ['--y' as string]: 1 - t,
                  ['--i' as string]: i,
                  transform: `translate(-50%, -50%) translate(calc(var(--x) * var(--gap)), calc(var(--y) * var(--deal))) translateZ(${lift}px)`,
                  opacity: t > 0 ? 1 : 0,
                  zIndex: 10 + i,
                }}
              >
                <figure className="tt__card" style={{ transform: `rotateY(${180 - flip * 180}deg)` }}>
                  <div className="tt__face" data-red={card.red || undefined} data-pending={card.pending || undefined}>
                    <span className="tt__corner" aria-hidden="true">
                      {card.rank}
                      <br />
                      {card.suit}
                    </span>
                    <span className="tt__pip" aria-hidden="true">
                      {card.suit}
                    </span>
                    <blockquote className="tt__quote">{card.quote}</blockquote>
                    <figcaption className="tt__by">
                      <span className="tt__name">{card.name}</span>
                      <span className="tt__role">{card.role}</span>
                    </figcaption>
                    <span className="tt__corner tt__corner--end" aria-hidden="true">
                      {card.rank}
                      <br />
                      {card.suit}
                    </span>
                  </div>
                  <div className="tt__back" aria-hidden="true" />
                </figure>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
