import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlaneTakeoff, Plane, Clock, Briefcase } from 'lucide-react';
import { bezier, clamp01, phase } from '../lib/math';
import { IN_HOUSE, PROJECTS } from '../data/studio';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrambleTextPlugin);

/** A split-flap field: cycles through characters, then settles, like a departures board. */
function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!el.current) return;
    const tween = gsap.fromTo(
      el.current,
      { scrambleText: { text: text.replace(/./g, ' ') } },
      { scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', speed: 0.9, revealDelay: 0.15 }, duration: 0.7, delay, ease: 'none' }
    );
    return () => {
      tween.kill();
    };
  }, [text, delay]);
  return (
    <span ref={el} aria-label={text}>
      {text}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   10 — CLIENTELE (FLAT MINIMAL AIRPORT DEPARTURE TERMINAL BOARD)
   ═══════════════════════════════════════════════════════════════════════ */
interface ClientFlight {
  time: string;
  flight: string;
  client: string;
  hub: string;
  gate: string;
  status: 'Launched' | 'Boarding' | 'On Time' | 'Departed' | 'Gate Open';
}

/** Three-letter gate codes, like a real departures board. */
const GATE_CODES: Record<string, string> = { Strategy: 'STR', 'Web development': 'WEB', Design: 'DSN', Engineering: 'ENG' };

/** Shipped client work has departed; in-house products are still boarding. */
const FLIGHTS: ClientFlight[] = [
  ...PROJECTS.map((p, i) => ({
    time: ['06:40', '07:55', '09:10', '10:25', '11:40'][i] ?? '12:55',
    flight: `VK${String(101 + i * 107)}`,
    client: p.client,
    hub: p.sector.toUpperCase(),
    gate: GATE_CODES[p.services[0]] ?? p.services[0].slice(0, 3).toUpperCase(),
    status: 'Launched' as const,
  })),
  ...IN_HOUSE.map((p, i) => ({
    time: ['13:10', '14:25'][i] ?? '15:40',
    flight: `VX${String(901 + i * 11)}`,
    client: p.name,
    hub: 'IN-HOUSE',
    gate: 'BLD',
    status: 'Boarding' as const,
  })),
];

const FLIGHTS_PER_PAGE = 6;
const TOTAL_FLIGHT_PAGES = Math.ceil(FLIGHTS.length / FLIGHTS_PER_PAGE);

function terminalStatusColor(status: ClientFlight['status']): string {
  switch (status) {
    case 'Boarding':
    case 'Launched':
      return '#4ade80';
    case 'Gate Open':
      return '#dfb757';
    default:
      return '#a1a1aa';
  }
}

export function ClienteleScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [now, setNow] = useState(() => new Date());
  const [page, setPage] = useState(0);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  // The board holds its page while hovered and once its rows start clearing, so nothing swaps mid-clear.
  const clearing = scrollProgress >= 0.46;
  useEffect(() => {
    if (hoveredRow || clearing) return;
    const id = setInterval(() => setPage((pg) => (pg + 1) % TOTAL_FLIGHT_PAGES), 4800);
    return () => clearInterval(id);
  }, [hoveredRow, clearing]);

  // The board's place on screen, measured, so it can shrink from exactly there.
  const boardRef = useRef<HTMLDivElement>(null);
  const [board, setBoard] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const vw = typeof window === 'undefined' ? 1440 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight;
  const cardW = Math.min(140, Math.max(96, vw * 0.1));
  const card = { w: cardW, h: cardW / 0.721 };
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const host = el.closest('section')?.getBoundingClientRect();
      setBoard({ x: b.left - (host?.left ?? 0), y: b.top - (host?.top ?? 0), w: b.width, h: b.height });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isMobile]);

  const p = clamp01(scrollProgress);
  // The doors are shut until ~0.24 of this scene, so the headline rises as they part.
  const sceneIn = phase(p, 0.16, 0.2);
  const headP = phase(p, 0.24, 0.42);
  // The board stands large in the frame. At the end its rows clear one by
  // one, then the empty board shrinks into a single playing card in the
  // centre: the top card of the deck the testimonials deal from.
  const tvScale = isMobile ? 1 : 1.22 - 0.04 * phase(p, 0.0, 0.45);
  // Rows leave first; the board's own header and footer go under an empty
  // panel; the stage around it fades to black; only then does it fold.
  const emptied = phase(p, 0.71, 0.75);
  const dark = bezier(0.33, 0, 0.67, 1)(phase(p, 0.74, 0.82));
  const shrink = bezier(0.65, 0, 0.35, 1)(phase(p, 0.83, 0.95));
  const backFace = phase(p, 0.88, 0.94);
  const visibleFlights = FLIGHTS.slice(page * FLIGHTS_PER_PAGE, page * FLIGHTS_PER_PAGE + FLIGHTS_PER_PAGE);
  const localClock = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const localDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const s = (cqwVal: number, pxVal: number) => (isMobile ? `${pxVal}px` : `${cqwVal}cqw`);
  const gridCols = isMobile ? '42px 1fr 38px 74px' : '0.68fr 0.85fr 1.95fr 0.72fr 0.95fr';

  const renderTerminalBoard = () => (
    <div
      style={{
        width: '100%',
        height: isMobile ? 'auto' : '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'var(--font-sans)',
        color: '#f4f4f5',
        background: '#0b0c0e',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: isMobile ? '14px' : '4px',
        padding: isMobile ? '16px 16px 13px' : '1.45cqw 2.3cqw 1.15cqw',
        boxShadow: isMobile
          ? '0 24px 64px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.05)'
          : 'inset 0 0 32px rgba(0,0,0,0.85)',
        overflow: 'hidden',
      }}
    >
      {/* Top Board Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(1.2, 10),
          paddingBottom: s(0.95, 11),
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: s(1.05, 10), minWidth: 0 }}>
          <div
            aria-hidden="true"
            style={{
              width: s(3.45, 34),
              height: s(3.45, 34),
              borderRadius: s(0.58, 8),
              background: '#dfb757',
              color: '#111317',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 16px rgba(223,183,87,0.22)',
            }}
          >
            <PlaneTakeoff style={{ width: s(1.9, 18), height: s(1.9, 18), strokeWidth: 2.1 }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: s(1.82, 12),
                fontWeight: 600,
                letterSpacing: '0.03em',
                color: '#f4f4f5',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
              }}
            >
              NOW DEPARTING FOR THE TOP
            </div>
            <div
              style={{
                marginTop: s(0.24, 3),
                fontSize: s(0.82, 8.5),
                letterSpacing: '0.16em',
                color: 'rgba(255,255,255,0.46)',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              CLIENT TERMINAL KOLKATA
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: s(1.15, 10), flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontSize: s(2.1, 16),
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '0.02em',
                color: '#f4f4f5',
                lineHeight: 1.02,
              }}
            >
              {localClock}
            </div>
            <div
              style={{
                marginTop: s(0.2, 2),
                fontSize: s(0.76, 8),
                color: 'rgba(255,255,255,0.44)',
                whiteSpace: 'nowrap',
              }}
            >
              {localDate}
            </div>
          </div>
          {!isMobile && (
            <>
              <div style={{ width: '1px', height: '2.5cqw', background: 'rgba(255,255,255,0.1)' }} />
              <div
                style={{
                  fontSize: '0.78cqw',
                  lineHeight: 1.35,
                  color: 'rgba(255,255,255,0.44)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div>Every launch</div>
                <div>built to lead</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Column Headers */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: gridCols,
          gap: s(0.6, 8),
          alignItems: 'center',
          padding: `${s(0.62, 8)} ${s(0.4, 2)}`,
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          fontSize: s(0.82, 8.5),
          fontWeight: 600,
          letterSpacing: '0.08em',
          color: 'rgba(255,255,255,0.42)',
          textTransform: 'uppercase',
        }}
      >
        <span>TIME</span>
        {!isMobile && <span>FLIGHT</span>}
        <span>CLIENT</span>
        <span>GATE</span>
        <span>STATUS</span>
      </div>

      {/* 6 Minimal Departure Rows */}
      <div
        style={{
          flex: isMobile ? undefined : 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              flex: isMobile ? undefined : 1,
              display: 'grid',
              gridTemplateRows: `repeat(${visibleFlights.length}, minmax(0, 1fr))`,
            }}
          >
            {visibleFlights.map((f, rIdx) => {
              // Rows clear like a departures board going dark: each fades in place with a small lift, top to bottom.
              const clear = bezier(0.4, 0, 0.2, 1)(phase(p, 0.5 + rIdx * 0.024, 0.58 + rIdx * 0.024));
              const statusColor = terminalStatusColor(f.status);
              const isRowHot = hoveredRow === f.client;
              return (
                <motion.div
                  key={f.flight}
                  // Entrance animates only y: animating opacity here would own the value and the scroll clear could never fade it.
                  initial={{ y: 4 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.28, delay: rIdx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setHoveredRow(f.client)}
                  onMouseLeave={() => setHoveredRow(null)}
                  style={{
                    opacity: 1 - clear,
                    translate: `0 ${(-clear * 10).toFixed(1)}px`,
                    display: 'grid',
                    gridTemplateColumns: gridCols,
                    gap: s(0.6, 8),
                    alignItems: 'center',
                    padding: `${isMobile ? '9.5px' : '0px'} ${s(0.4, 2)}`,
                    borderBottom:
                      rIdx < visibleFlights.length - 1 ? '1px solid rgba(255,255,255,0.055)' : 'none',
                    background: isRowHot ? 'rgba(255,255,255,0.03)' : 'transparent',
                    transition: 'background 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      fontVariantNumeric: 'tabular-nums',
                      fontSize: s(1.18, 11.5),
                      color: '#d4d4d8',
                      fontWeight: 500,
                    }}
                  >
                    <Flap text={f.time} delay={rIdx * 0.07 + 0} />
                  </span>

                  {!isMobile && (
                    <span
                      style={{
                        fontVariantNumeric: 'tabular-nums',
                        fontSize: '1.18cqw',
                        color: '#d4d4d8',
                        fontWeight: 500,
                        letterSpacing: '0.01em',
                      }}
                    >
                      <Flap text={f.flight} delay={rIdx * 0.07 + 0.04} />
                    </span>
                  )}

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'baseline',
                      gap: s(0.55, 6),
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        fontSize: s(1.24, 12.5),
                        fontWeight: 500,
                        color: '#f4f4f5',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <Flap text={f.client} delay={rIdx * 0.07 + 0.08} />
                    </span>
                    <span
                      style={{
                        fontSize: s(0.92, 9.5),
                        color: 'rgba(255,255,255,0.38)',
                        letterSpacing: '0.05em',
                        flexShrink: 0,
                      }}
                    >
                      {f.hub}
                    </span>
                  </span>

                  <span
                    style={{
                      fontVariantNumeric: 'tabular-nums',
                      fontSize: s(1.18, 11.5),
                      fontWeight: 600,
                      color: '#dfb757',
                    }}
                  >
                    <Flap text={f.gate} delay={rIdx * 0.07 + 0.12} />
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: s(0.48, 6),
                      fontSize: s(1.14, 11),
                      fontWeight: 500,
                      color: statusColor,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: s(0.46, 5),
                        height: s(0.46, 5),
                        borderRadius: '50%',
                        background: statusColor,
                        flexShrink: 0,
                      }}
                    />
                    <Flap text={f.status} delay={rIdx * 0.07 + 0.16} />
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimal Bottom Metadata Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(1, 8),
          paddingTop: s(0.75, 10),
          borderTop: '1px solid rgba(255,255,255,0.07)',
          fontSize: s(0.84, 9),
          color: 'rgba(255,255,255,0.46)',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: s(0.45, 5), minWidth: 0 }}>
          <Clock style={{ width: s(0.95, 11), height: s(0.95, 11), opacity: 0.72, flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Launches stay{' '}
            <span style={{ color: '#dfb757', fontWeight: 500 }}>on schedule</span>
            {!isMobile && ' across timezones'}
          </span>
        </div>

        <div style={{ width: '1px', height: s(1.1, 12), background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: s(0.45, 6), flexShrink: 0 }}>
          <Briefcase style={{ width: s(0.95, 11), height: s(0.95, 11), opacity: 0.72 }} />
          {Array.from({ length: TOTAL_FLIGHT_PAGES }, (_, pgIdx) => (
            <button
              key={pgIdx}
              type="button"
              onClick={() => setPage(pgIdx)}
              style={{
                background: 'none',
                border: 'none',
                padding: '0 2px',
                font: 'inherit',
                fontWeight: page === pgIdx ? 600 : 400,
                color: page === pgIdx ? '#f4f4f5' : 'rgba(255,255,255,0.34)',
                cursor: 'pointer',
              }}
            >
              0{pgIdx + 1}
            </button>
          ))}
        </div>

        <div style={{ width: '1px', height: s(1.1, 12), background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: s(0.45, 5), color: '#e4e4e7', flexShrink: 0 }}>
          <Plane style={{ width: s(0.95, 11), height: s(0.95, 11), opacity: 0.85 }} />
          <span style={{ fontWeight: 600, letterSpacing: '0.16em' }}>VRYKS</span>
        </div>

        {!isMobile && (
          <>
            <div style={{ width: '1px', height: '1.1cqw', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }} />
            <div style={{ fontSize: '0.74cqw', lineHeight: 1.25, color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>
              <div>Design, Film</div>
              <div>&amp; Growth</div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <section
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#050406',
        color: '#f5f5f0',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      {/* Full-bleed ambient fill so portrait screens never see black sidebars */}
      <img
        src="/stage-screen.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(14px) brightness(0.62) saturate(1.1)',
          opacity: 1 - dark,
          transform: 'scale(1.06)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />

      {/* Subtle warm stage ambient glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 62%, rgba(223,183,87,0.18) 0%, transparent 65%)',
          pointerEvents: 'none',
          visibility: dark >= 1 ? 'hidden' : 'visible',
          zIndex: 1,
        }}
      />

      {/* Subtle OUR CLIENTS indicator above terminal board */}
      <div
        style={{
          position: 'absolute',
          top: isMobile ? 'clamp(78px, 12vh, 102px)' : 'clamp(74px, 11vh, 108px)',
          left: '1rem',
          right: '1rem',
          zIndex: 5,
          textAlign: 'center',
          opacity: headP * (1 - dark),
          transform: `translateY(${(1 - headP) * 14}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#dfb757',
          }}
        >
          <span>Our clients</span>
        </div>
      </div>

      {isMobile ? (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(96px, 14vh, 120px) 12px 24px',
          }}
        >
          <div style={{ width: '100%', maxWidth: '420px' }}>{renderTerminalBoard()}</div>
        </div>
      ) : (
        /* Synchronized Full-Bleed 100vh Stage + Flat LED Terminal Overlay */
        <div
          className="vryks-stage-cover"
          style={{
            transform: `translate(-50%, -50%) scale(${tvScale.toFixed(4)})`,
            zIndex: 2,
          }}
        >
          <img
            src="/stage-screen.webp"
            alt="Stage LED Display"
            className="vryks-stage-img"
            decoding="async"
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', userSelect: 'none', filter: 'blur(2.5px)', opacity: 1 - dark }}
          />

          <div
            ref={boardRef}
            style={{
              position: 'absolute',
              left: '12.6%',
              right: '12.6%',
              top: '26.1%',
              bottom: '22.3%',
              containerType: 'inline-size',
              opacity: emptied >= 1 ? 0 : 1,
            }}
          >
            {renderTerminalBoard()}
          </div>
        </div>
      )}
      {emptied > 0 && board && (
        <div
          aria-hidden="true"
          className="cl-card"
          style={{
            left: lerpN(board.x, vw / 2 - card.w / 2, shrink),
            top: lerpN(board.y, vh * 0.55 - card.h / 2, shrink),
            width: lerpN(board.w, card.w, shrink),
            height: lerpN(board.h, card.h, shrink),
            borderRadius: lerpN(4, 10, shrink),
            opacity: emptied,
          }}
        >
          <img src="/cards/Back.webp" alt="" draggable={false} style={{ opacity: backFace }} />
        </div>
      )}
    </section>
  );
}

const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
