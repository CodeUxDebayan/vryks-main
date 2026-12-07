import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Captions,
  ChevronUp,
  Hand,
  Info,
  LayoutGrid,
  LockKeyhole,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MoreVertical,
  Pencil,
  Phone,
  PhoneCall,
  Smile,
  Video,
  VideoOff,
} from 'lucide-react';
import { bezier, clamp01, phase, revealEase } from '../lib/math';
import { jumpToScene } from '../experience/stage';
import { KineticText } from '../components/KineticText';

/**
 * 07 · A working session. The founders ring in: an incoming-call card drops
 * in and a slide-to-accept pill rises under the headline. Scrolling slides
 * the green knob across to accept, a ripple runs out, and the pill stretches
 * into the call window: wide first on a long in-out, then tall on a spring.
 * Inside, the call builds itself the way Meet does. At the end Sagnik starts
 * presenting a black screen, and the camera zooms into it until it is the
 * whole frame, which is where the work tunnel begins.
 */
type ChatOption = 'Brand' | 'Website' | 'Content' | 'Everything';

const OPTION_REPLIES: Record<ChatOption, string> = {
  Brand: "Love it. In 30 minutes we'll pressure-test your positioning and sketch an identity direction, live.",
  Website: "Perfect. We'll map your funnel and find the three pages doing 80% of the work.",
  Content: "Great. We'll design a story system: pillars, formats and a 30-day calendar.",
  Everything: "Our favourite answer. We'll build a one-page brand and growth roadmap together.",
};

const REACTIONS = ['💖', '👍', '🎉', '👏', '😂', '😮', '😢', '🤔', '👎'];

/** Wide on a long in-out, then tall on a spring-like overshoot. */
const widen = bezier(0.83, 0, 0.17, 1);
const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const PILL = { w: 320, h: 76 };
/** Where accepting the call lands: the call window fully built (the session's resting point). */
const CALL_READY = 0.572;
/** The knob's slide across the pill on hover, in ms (matches .gm-join__knob's width transition). */
const HOVER_SLIDE_MS = 700;
const easeIn = (t: number) => t * t * t;

function useViewport() {
  const [vp, setVp] = useState(() => ({ w: typeof window === 'undefined' ? 1440 : window.innerWidth, h: typeof window === 'undefined' ? 900 : window.innerHeight }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on, { passive: true });
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

function Ctl({ children, tone = 'base', wide, label, onClick, chevron }: { children: ReactNode; tone?: 'base' | 'red' | 'blue' | 'end'; wide?: boolean; label: string; onClick?: () => void; chevron?: boolean }) {
  return (
    <span className="gm-ctl">
      {chevron && (
        <span className="gm-ctl__chev" aria-hidden="true">
          <ChevronUp size={14} />
        </span>
      )}
      <button type="button" className="gm-btn" data-tone={tone} data-wide={wide || undefined} aria-label={label} title={label} onClick={onClick}>
        {children}
      </button>
    </span>
  );
}

export function WorkingSessionScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [now, setNow] = useState(() => new Date());
  const [muted, setMuted] = useState(true);
  const [videoOn, setVideoOn] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [reactions, setReactions] = useState(true);
  const [captions, setCaptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState<ChatOption | null>(null);
  const [floating, setFloating] = useState<{ id: number; emoji: string }[]>([]);
  const [leaveToast, setLeaveToast] = useState(false);
  const [speaker, setSpeaker] = useState(0);
  const reactionId = useRef(0);
  const vp = useViewport();

  /* Slide to accept. A mouse slides the knob across by resting on the pill; a
     finger drags it. Either way, a completed slide answers the call, and the
     page glides into the call window instead of waiting for more scroll. */
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef({ x: 0, span: 1, moved: false, suppressClick: false });
  const hoverTimer = useRef(0);
  const answer = () => {
    window.clearTimeout(hoverTimer.current);
    setDrag(1);
    jumpToScene(CALL_READY);
  };
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  const mobile = vp.w < 768;

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const id = setInterval(() => setSpeaker((i) => (i + 1) % 3), 2600);
    return () => clearInterval(id);
  }, []);

  const p = clamp01(scrollProgress);
  // The first fifth sits under the chapter card, so everything starts after it.
  const head = revealEase(phase(p, 0.2, 0.3));
  const ring = revealEase(phase(p, 0.22, 0.3));
  const pillIn = revealEase(phase(p, 0.25, 0.32));
  const accept = bezier(0.65, 0, 0.35, 1)(phase(p, 0.32, 0.38));
  const ripple = phase(p, 0.37, 0.49);
  const w = widen(phase(p, 0.38, 0.48));
  const h = settle(phase(p, 0.45, 0.58));
  const headOut = revealEase(phase(p, 0.38, 0.46));
  const ui = (a: number, b: number) => revealEase(phase(p, a, b));
  // Sagnik types in chat, then shares his screen, then the camera dives into it.
  const SAGNIK_SHARE_MSG = "Wait, I'll be sharing my screen";
  const typeP = phase(p, 0.68, 0.75);
  const typedText = SAGNIK_SHARE_MSG.slice(0, Math.round(typeP * SAGNIK_SHARE_MSG.length));
  const shareMsgSent = p >= 0.75;
  const present = revealEase(phase(p, 0.76, 0.84));
  const zoom = easeIn(phase(p, 0.85, 0.95));

  // Geometry, in screen pixels: the pill sits under the headline, the call
  // window fills 85% of the frame in both directions.
  const frame = { w: vp.w * (mobile ? 0.94 : 0.85), h: vp.h * (mobile ? 0.8 : 0.85) };
  const frameTop = (vp.h - frame.h) / 2 + (mobile ? 18 : 22);
  const frameLeft = (vp.w - frame.w) / 2;
  const pillTop = vp.h * 0.6;
  const pillW = Math.min(PILL.w, vp.w * 0.82);
  const rw = lerp(pillW, frame.w, w);
  const rh = lerp(PILL.h, frame.h, h);
  const rx = (vp.w - rw) / 2;
  const ry = lerp(pillTop, frameTop, h);
  const radius = lerp(PILL.h / 2, mobile ? 14 : 20, Math.max(w, h));
  const morphing = w > 0;
  const shell = mixColour(w);
  // Once the pill has become the window, scroll owns the knob again.
  if (morphing && drag !== 0) setDrag(0);
  const knob = Math.max(accept, drag);

  // The zoom: the call window scales about the shared screen until it covers
  // the frame, sliding so the screen ends up centred.
  const grid = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ x: 0, y: 0, w: 1, h: 1 });
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const measure = () => setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth || 1, h: el.offsetHeight || 1 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const fill = Math.max(vp.w / box.w, vp.h / box.h) * 1.12;
  const zoomScale = 1 + (fill - 1) * zoom;
  const zoomX = (vp.w / 2 - (frameLeft + cx)) * zoom;
  const zoomY = (vp.h / 2 - (frameTop + cy)) * zoom;

  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const people = [
    { name: 'Ishan', role: 'Creative', initial: 'I', tile: '#4a2a12', speaking: speaker === 0 },
    { name: 'Sagnik', role: 'Strategy and growth', initial: 'S', tile: '#1d3a5c', speaking: speaker === 1 },
    { name: 'Debayan', role: 'Web and systems', initial: 'D', tile: '#2e4a2b', speaking: speaker === 2 },
    { name: 'You', role: muted ? 'Muted' : 'Speaking', initial: 'Y', tile: '#3c4043', speaking: !muted, you: true },
  ];

  const react = (emoji: string) => {
    const id = ++reactionId.current;
    setFloating((f) => [...f, { id, emoji }]);
    setTimeout(() => setFloating((f) => f.filter((x) => x.id !== id)), 2200);
  };
  const leave = () => {
    setLeaveToast(true);
    setTimeout(() => setLeaveToast(false), 3200);
  };

  return (
    <section className="gm-scene" style={{ opacity: phase(p, 0, 0.08) }}>
      {/* Headline and the pill that becomes the call. */}
      <div className="gm-intro" style={{ opacity: 1 - headOut, transform: `translateY(${-headOut * 40}px)` }}>
        <h2 className="gm-intro__title">
          <KineticText by="char" progress={head} parts={[{ text: 'Join a working ' }, { text: 'session.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'normal', fontWeight: 400 } }]} />
        </h2>
        <p className="gm-intro__sub" style={{ opacity: head }}>
          30 minutes with the founders. Real strategy on your real problem.
        </p>
      </div>

      <svg className="gm-morph" width={vp.w} height={vp.h} viewBox={`0 0 ${vp.w} ${vp.h}`} aria-hidden="true">
        {ripple > 0 && ripple < 1 && (
          <circle cx={vp.w / 2} cy={pillTop + PILL.h / 2} r={40 + ripple * Math.max(vp.w, vp.h) * 0.55} className="gm-ripple" style={{ opacity: (1 - ripple) * 0.5 }} />
        )}
        <rect
          x={rx}
          y={ry}
          width={rw}
          height={rh}
          rx={radius}
          fill={shell}
          style={{ opacity: morphing ? 1 : 0 }}
        />
      </svg>

      {/* The founders ring in. */}
      <div className="gm-ring" style={{ opacity: ring * (1 - headOut), transform: `translate(-50%, ${(1 - ring) * -24 - headOut * 30}px)` }}>
        <span className="gm-ring__faces" aria-hidden="true">
          {['S', 'I', 'D'].map((c) => (
            <i key={c}>{c}</i>
          ))}
        </span>
        <span className="gm-ring__text">
          <b>Incoming call</b>
          Sagnik, Ishan and Debayan
        </span>
        <span className="gm-ring__live" aria-hidden="true">
          <PhoneCall size={16} />
        </span>
      </div>

      {!morphing && (
        <button
          type="button"
          className="gm-join"
          data-accepted={knob > 0.98 || undefined}
          data-dragging={dragging || undefined}
          style={{ ['--accept' as string]: knob, top: pillTop, width: pillW, height: PILL.h, opacity: pillIn, transform: `translate(-50%, ${(1 - pillIn) * 30}px)` }}
          onPointerEnter={(e) => {
            if (e.pointerType !== 'mouse' || pillIn < 0.9) return;
            window.clearTimeout(hoverTimer.current);
            hoverTimer.current = window.setTimeout(answer, HOVER_SLIDE_MS);
          }}
          onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') return;
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            gesture.current = { x: e.clientX, span: el.offsetWidth * 0.58, moved: false, suppressClick: true };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            const dx = e.clientX - gesture.current.x;
            if (Math.abs(dx) > 6) gesture.current.moved = true;
            setDrag(clamp01(dx / Math.max(1, gesture.current.span)));
          }}
          onPointerUp={() => {
            if (!dragging) return;
            setDragging(false);
            // A tap answers too; a drag answers once it is past halfway, else springs back.
            if (!gesture.current.moved || drag > 0.5) answer();
            else setDrag(0);
          }}
          onPointerCancel={() => {
            setDragging(false);
            setDrag(0);
          }}
          onClick={() => {
            // Touch already answered on pointer up; this path is the mouse and the keyboard.
            if (gesture.current.suppressClick) {
              gesture.current.suppressClick = false;
              return;
            }
            answer();
          }}
          aria-label="Join call"
        >
          <span className="gm-join__knob" aria-hidden="true">
            <svg className="gm-join__dots" viewBox="0 0 24 24">
              {[[7, 6], [10, 9], [13, 12], [10, 15], [7, 18], [4, 12]].slice(0, 5).map(([x, y], i) => (
                <circle key={i} cx={x + 3} cy={y} r="1.6" style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
            </svg>
            <PhoneCall className="gm-join__phone" size={24} />
          </span>
          <span className="gm-join__label">Join call</span>
        </button>
      )}

      {/* The call itself, laid over the grown window. */}
      <div
        className="gm"
        style={{
          left: frameLeft,
          top: frameTop,
          width: frame.w,
          height: frame.h,
          pointerEvents: h > 0.98 && zoom === 0 ? 'auto' : 'none',
          transform: zoom > 0 ? `translate(${zoomX.toFixed(1)}px, ${zoomY.toFixed(1)}px) scale(${zoomScale.toFixed(4)})` : undefined,
          transformOrigin: `${cx}px ${cy}px`,
        }}
      >
        <header className="gm-top" style={{ opacity: ui(0.55, 0.62), transform: `translateY(${(1 - ui(0.55, 0.62)) * -10}px)` }}>
          <span className="gm-top__meta">
            <b>{time}</b>
            <i />
            vryks-session
            <Info size={16} />
          </span>
          <span className="gm-top__right">
            <span className="gm-people">
              <span className="gm-people__av">S</span>
              4
            </span>
            <button type="button" className="gm-round" aria-label="Book this session" title="Book this session" onClick={() => jumpToScene(0.97)}>
              <Pencil size={16} />
            </button>
          </span>
        </header>

        <div className="gm-body">
          <div className="gm-grid" ref={grid}>
            {people.map((person, i) => {
              const t = ui(0.56 + i * 0.02, 0.64 + i * 0.02);
              return (
                <div key={person.name} className="gm-tile" data-speaking={person.speaking || undefined} style={{ background: person.tile, opacity: t, transform: `scale(${0.92 + 0.08 * t})` }}>
                  <span className="gm-tile__mic" data-muted={(person.you && muted) || !person.speaking || undefined}>
                    {person.you && muted ? <MicOff size={14} /> : person.speaking ? <span className="gm-eq"><i /><i /><i /></span> : <MicOff size={14} />}
                  </span>
                  <span className="gm-avatar" style={{ background: person.you ? '#5f6368' : 'rgba(255,255,255,0.14)' }}>
                    {person.you && videoOn ? 'Cam' : person.initial}
                  </span>
                  <span className="gm-tile__name">
                    {person.name}
                    {!mobile && <em>{person.role}</em>}
                  </span>
                </div>
              );
            })}
            {present > 0 && (
              <div
                className="gm-share"
                style={{
                  left: `${lerp(50, 0, present)}%`,
                  top: 0,
                  width: `${lerp(50, 100, present)}%`,
                  height: `${lerp(50, 100, present)}%`,
                  borderRadius: lerp(14, 10, present) * (1 - zoom),
                }}
              >
                <span className="gm-share__who" style={{ opacity: 1 - zoom * 3 }}>
                  <MonitorUp size={14} /> Sagnik is presenting
                </span>
              </div>
            )}
            <AnimatePresence>
              {floating.map((f, k) => (
                <motion.span
                  key={f.id}
                  className="gm-float"
                  initial={{ y: 0, opacity: 0, scale: 0.6 }}
                  animate={{ y: -220, opacity: [0, 1, 1, 0], scale: 1 }}
                  transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ left: `${20 + ((k * 17) % 60)}%` }}
                >
                  {f.emoji}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          {!mobile && (
            <aside className="gm-chat" style={{ opacity: ui(0.62, 0.7), transform: `translateX(${(1 - ui(0.62, 0.7)) * 24}px)` }}>
              <h3>In-call messages</h3>
              <p className="gm-chat__note">Messages can only be seen by people in the call.</p>
              <div className="gm-chat__log">
                <div>
                  <b>Ishan</b>
                  Hey, welcome to the studio.
                </div>
                <div>
                  <b>Sagnik</b>
                  So, what are we building together?
                </div>
                {selectedOption && (
                  <>
                    <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="gm-chat__me">
                      {selectedOption}
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <b>Sagnik</b>
                      {OPTION_REPLIES[selectedOption]}
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                      <b>Debayan</b>
                      Grab a slot below. The call is on us.
                    </motion.div>
                  </>
                )}
                {shareMsgSent && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    <b>Sagnik</b>
                    {SAGNIK_SHARE_MSG}
                  </motion.div>
                )}
              </div>
              {typeP > 0 && !shareMsgSent && (
                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: '10px',
                    background: '#f1f3f4',
                    border: '1px solid #dadce0',
                    fontSize: '12.5px',
                    color: '#1f1f1f',
                    lineHeight: 1.35,
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#5f6368', marginBottom: '2px' }}>
                    Sagnik is typing...
                  </div>
                  <span>{typedText}</span>
                  <span style={{ opacity: 0.6 }}>|</span>
                </div>
              )}
              <div className="gm-chat__options">
                {(['Brand', 'Website', 'Content', 'Everything'] as ChatOption[]).map((opt) => (
                  <button key={opt} type="button" aria-pressed={selectedOption === opt} onClick={() => setSelectedOption(opt)}>
                    {opt}
                  </button>
                ))}
              </div>
            </aside>
          )}
        </div>

        <footer className="gm-bar" style={{ opacity: ui(0.6, 0.68), transform: `translateY(${(1 - ui(0.6, 0.68)) * 24}px)` }}>
          {!mobile && <span className="gm-bar__left" />}
          <div className="gm-bar__center">
            {reactions && !mobile && (
              <div className="gm-reactions">
                {REACTIONS.map((r) => (
                  <button key={r} type="button" onClick={() => react(r)} aria-label={`React ${r}`}>
                    {r}
                  </button>
                ))}
                <span className="gm-reactions__tone" aria-hidden="true" />
              </div>
            )}
            <div className="gm-controls">
              <Ctl chevron label={muted ? 'Turn on microphone' : 'Turn off microphone'} tone={muted ? 'red' : 'base'} onClick={() => setMuted((m) => !m)}>
                {muted ? <MicOff size={20} /> : <Mic size={20} />}
              </Ctl>
              <Ctl chevron label={videoOn ? 'Turn off camera' : 'Turn on camera'} tone={videoOn ? 'base' : 'red'} onClick={() => setVideoOn((v) => !v)}>
                {videoOn ? <Video size={20} /> : <VideoOff size={20} />}
              </Ctl>
              {!mobile && (
                <Ctl label="Present now" tone={presenting ? 'blue' : 'base'} onClick={() => setPresenting((s) => !s)}>
                  <MonitorUp size={20} />
                </Ctl>
              )}
              <Ctl label="Send a reaction" tone={reactions ? 'blue' : 'base'} onClick={() => setReactions((r) => !r)}>
                <Smile size={20} />
              </Ctl>
              {!mobile && (
                <Ctl label="Turn on captions" tone={captions ? 'blue' : 'base'} onClick={() => setCaptions((c) => !c)}>
                  <Captions size={20} />
                </Ctl>
              )}
              <Ctl label="Raise hand" tone={handRaised ? 'blue' : 'base'} onClick={() => setHandRaised((r) => !r)}>
                <Hand size={20} />
              </Ctl>
              <Ctl label="More options">
                <MoreVertical size={20} />
              </Ctl>
              <Ctl label="Leave call" tone="end" wide onClick={leave}>
                <Phone size={20} style={{ transform: 'rotate(135deg)' }} />
              </Ctl>
            </div>
          </div>
          {!mobile && (
            <span className="gm-bar__right">
              <button type="button" className="gm-icon" aria-label="Chat with everyone">
                <MessageSquare size={20} />
              </button>
              <button type="button" className="gm-icon" aria-label="Activities">
                <LayoutGrid size={20} />
              </button>
              <button type="button" className="gm-icon" aria-label="Host controls">
                <LockKeyhole size={20} />
              </button>
            </span>
          )}
        </footer>

        <AnimatePresence>
          {leaveToast && (
            <motion.div className="gm-toast" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              Nice try. The studio does not let go that easily.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/** The accepted pill's green darkens into the call window's grey as it widens. */
function mixColour(t: number): CSSProperties['fill'] & string {
  const a = [140, 255, 70];
  const b = [32, 33, 36];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * Math.min(1, t * 1.4))).join(',')})`;
}
