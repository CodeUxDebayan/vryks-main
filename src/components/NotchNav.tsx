import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, useMotionValueEvent } from 'motion/react';
import { CalendarDays, Clock, Layers, LayoutGrid, Music2, Pause, Play, RotateCcw, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { setCursor } from './CustomCursor';
import { jumpToScene, playhead } from '../experience/stage';
import { NAV_SCENES, sceneAt, sceneById } from '../experience/scenes';
import { ambient, formatTime, useAmbient } from '../experience/audio';
import { SERVICES } from '../data/studio';

const COVER = '/hero-bg.webp';
/** Playhead at the middle of each pillar chapter (Marketing, Technology, Design, Production). */
const PILLAR_JUMPS = [0.2087, 0.2215, 0.2343, 0.2472];
/** The notch opens on a soft spring that overshoots a hair and settles, and
    closes on a quick in-out so it tucks away without a bounce. */
const OPEN_SPRING = { type: 'spring', visualDuration: 0.55, bounce: 0.24 } as const;
const CLOSE_EASE = { duration: 0.38, ease: [0.83, 0, 0.17, 1] } as const;

function useClock(intervalMs: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function CalendarStrip() {
  const now = useClock(15000);
  const [offset, setOffset] = useState(0);
  return (
    <div className="vryks-notch-panel">
      <div className="nudge-cal__head">
        <span className="nudge-cal__month">
          <CalendarDays size={12} color="#b9d4ff" />
          {now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </span>
        <span className="nudge-cal__time">
          {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
        </span>
      </div>
      <div className="nudge-cal__days">
        {[0, 1, 2, 3, 4].map((o) => {
          const d = new Date(now.getTime() + o * 86400000);
          return (
            <button key={o} type="button" className="vryks-notch-day" aria-pressed={offset === o} onClick={() => setOffset(o)}>
              <span className="nudge-cal__dow">{d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)}</span>
              <span className="nudge-cal__date">{d.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Three bars that dance while the studio ambience plays. */
function Eq() {
  return (
    <span className="nudge-eq" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function NotchNav() {
  const hero = useTransform(playhead, [0, 0.09], [0, 1]);
  const opacity = useTransform(hero, [0.12, 0.18], [0, 1]);
  const y = useTransform(hero, [0.12, 0.18], [-20, 0]);
  const [active, setActive] = useState(() => sceneAt(playhead.get()).id);
  useMotionValueEvent(playhead, 'change', (g) => {
    const id = sceneAt(g).id;
    setActive((prev) => (prev === id ? prev : id));
  });

  const audio = useAmbient();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'nudge' | 'services'>('nudge');
  const closeTimer = useRef<number | null>(null);
  const openSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };
  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  const go = (progress: number) => {
    setOpen(false);
    jumpToScene(progress);
  };
  const bookCall = () => go(sceneById('session').jump);
  const pct = audio.duration ? Math.min(100, (audio.current / audio.duration) * 100) : 0;

  return (
    <motion.nav className="vryks-desktop-notch" aria-label="Scenes" style={{ opacity, y }}>
      <div style={{ width: 140 }} />

      <div className="vryks-notch" onMouseEnter={openSoon} onMouseLeave={closeSoon} onFocus={openSoon} onBlur={closeSoon}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M16 0 L0 0 Q16 0 16 16 Z" fill="#000" />
        </svg>

        <motion.div
          className="vryks-notch__body"
          data-open={open}
          initial={false}
          animate={{ borderBottomLeftRadius: open ? 26 : 18, borderBottomRightRadius: open ? 26 : 18 }}
          transition={open ? OPEN_SPRING : CLOSE_EASE}
        >
          <div className="vryks-notch__bar">
            <div className="vryks-notch__links">
              {/* Same tabs open or closed, so the scene links never shift under the cursor.
                  A pill slides behind the active tab while the drawer is open. */}
              <div className="vryks-notch-tabs" data-tab={tab} data-open={open || undefined}>
                <span className="vryks-notch-tabs__pill" aria-hidden="true" />
                {(['nudge', 'services'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="vryks-notch-tab"
                    aria-pressed={open && tab === t}
                    aria-expanded={open && tab === t}
                    onClick={() => {
                      setTab(t);
                      openSoon();
                    }}
                  >
                    {t === 'nudge' ? <Layers size={12} /> : <LayoutGrid size={12} />}
                    {t === 'nudge' ? 'Nudge' : 'Services'}
                  </button>
                ))}
              </div>
              <span className="vryks-notch__rule" />

              {/* The docked wordmark is the way home, so the hero needs no link here. */}
              {NAV_SCENES.filter((s) => s.id !== 'hero').map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="vryks-notch-link"
                  aria-current={active === s.id ? 'true' : undefined}
                  onClick={() => go(s.jump)}
                  onMouseEnter={() => setCursor('hover')}
                  onMouseLeave={() => setCursor('explore')}
                >
                  {s.nav}
                </button>
              ))}
            </div>

            {open ? (
              <button type="button" className="vryks-notch-icon" aria-label={audio.playing ? 'Pause studio ambience' : 'Play studio ambience'} data-on={audio.playing || undefined} onClick={ambient.toggle}>
                <SlidersHorizontal size={13} />
              </button>
            ) : (
              <button
                type="button"
                className="vryks-notch-pill"
                onClick={() => {
                  setTab('nudge');
                  openSoon();
                }}
              >
                <img src={COVER} alt="" />
                {audio.playing && <Eq />}
                <span>{audio.playing ? formatTime(audio.current) : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </button>
            )}
          </div>

          <motion.div
            initial={false}
            animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
            transition={
              open
                ? { height: OPEN_SPRING, opacity: { duration: 0.32, ease: [0.25, 1, 0.5, 1] } }
                : { height: CLOSE_EASE, opacity: { duration: 0.22, ease: [0.5, 0, 0.75, 0] } }
            }
            style={{ overflow: 'hidden' }}
          >
            {/* Keyed so the contents stagger in afresh every time the drawer opens or switches tab. */}
            {tab === 'nudge' ? (
              <div key={`nudge-${open}`} className="vryks-notch__drawer vryks-notch__drawer--nudge">
                <div className="vryks-notch__player nudge-item" style={{ ['--i' as string]: 0 }}>
                  <div className="nudge-track">
                    <div className="nudge-track__art" data-playing={audio.playing || undefined}>
                      <img src={COVER} alt="" className="vryks-notch__cover" />
                      <span className="vryks-notch__badge" aria-hidden="true">
                        <Music2 size={11} color="#fff" />
                      </span>
                    </div>
                    <div className="nudge-track__meta">
                      <div className="nudge-track__title">
                        Studio ambience {audio.playing && <Eq />}
                      </div>
                      <div className="nudge-track__sub">Recorded for this site</div>
                      <div className="nudge-track__controls">
                        <button type="button" className="vryks-notch-bare" aria-label="Restart track" onClick={ambient.restart}>
                          <RotateCcw size={14} />
                        </button>
                        <button type="button" className="vryks-notch-bare vryks-notch-bare--play" aria-label={audio.playing ? 'Pause' : 'Play'} onClick={ambient.toggle}>
                          {audio.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="nudge-scrub">
                    <span className="vryks-notch__time">{formatTime(audio.current)}</span>
                    <div
                      className="vryks-notch__scrub"
                      role="slider"
                      aria-label="Seek"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(pct)}
                      tabIndex={0}
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        ambient.seek((e.clientX - r.left) / r.width);
                      }}
                    >
                      <div style={{ transform: `scaleX(${pct / 100})` }} />
                      <span className="vryks-notch__thumb" style={{ left: `${pct}%` }} />
                    </div>
                    <span className="vryks-notch__time" style={{ textAlign: 'right' }}>
                      {formatTime(audio.duration)}
                    </span>
                  </div>
                </div>

                <div className="nudge-col nudge-item" style={{ ['--i' as string]: 1 }}>
                  <CalendarStrip />
                  <button type="button" className="vryks-notch-row" onClick={bookCall}>
                    <span className="nudge-row__label">
                      <Clock size={12} color="#b9d4ff" /> 30-minute working session
                    </span>
                    <ArrowUpRight size={12} className="nudge-arrow" />
                  </button>
                </div>

                <button type="button" className="vryks-notch-pod nudge-item" style={{ ['--i' as string]: 2 }} onClick={bookCall}>
                  <span className="vryks-notch-pod__icon">
                    <ArrowUpRight size={16} className="nudge-arrow" />
                  </span>
                  <span className="nudge-pod__title">Book a call</span>
                  <span className="nudge-pod__sub">Reply within 24h</span>
                </button>
              </div>
            ) : (
              <div key={`services-${open}`} className="vryks-notch__drawer">
                <div className="nudge-services">
                  {SERVICES.map((d, i) => (
                    <button key={d.name} type="button" className="vryks-notch-service nudge-item" style={{ ['--i' as string]: i }} onClick={() => go(PILLAR_JUMPS[d.pillar])}>
                      <span className="nudge-service__head">
                        <span className="nudge-service__n">{String(i + 1).padStart(2, '0')}</span>
                        <span className="nudge-service__arrow" aria-hidden="true">
                          <ArrowUpRight size={13} />
                          <ArrowUpRight size={13} />
                        </span>
                      </span>
                      <span className="nudge-service__name">{d.name}</span>
                      <span className="nudge-service__short">{d.short}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M0 0 L16 0 Q0 0 0 16 Z" fill="#000" />
        </svg>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', pointerEvents: 'auto' }}>
        <button
          type="button"
          onClick={() => go(sceneById('contact').jump)}
          onMouseEnter={() => setCursor('enter')}
          onMouseLeave={() => setCursor('explore')}
          className="vryks-obsidian-lime-btn vryks-obsidian-lime-btn--white"
        >
          <span className="vryks-obsidian-lime-btn__core" style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600, letterSpacing: '0.01em', padding: '6px 16px' }}>
            <span className="vryks-obsidian-lime-btn__text">Start a project ↗</span>
          </span>
        </button>
      </div>
    </motion.nav>
  );
}
