import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, ChevronDown, Feather, Lightbulb, AudioLines, ArrowUp } from 'lucide-react';
import { SpecularFrame } from '../components/SpecularButton';
import { CREATION_OF_ADAM_ASCII } from '../data/creationOfAdamAscii';
import { clamp01, phase } from '../lib/math';
import { MONO_FONT } from '../lib/fonts';

/* ═══════════════════════════════════════════════════════════════════════
   12 — FAQ (100VH · TUI ASCII + IN-FRAME COMMANDS + GEMINI HOVER AI INPUT)
   ═══════════════════════════════════════════════════════════════════════ */
const FAQ_COMMANDS: Record<string, string[]> = {
  help: ['Available commands: services · timeline · pricing · process · global · stack · contact · clear'],
  services: [
    'Production → films, shoots, reels, scripts',
    'Technology → web, WebGL, funnels, automation',
    'Design → UI/UX, art direction, motion, 3D',
    'Branding → strategy, identity, voice, personal brands',
  ],
  timeline: ['Sprints ship in 4–8 weeks. Retainers start producing in week 2. Every enquiry gets a reply within 24 hours.'],
  pricing: ['Scoped per project after a working session. Sprints are fixed-fee. Retainers are monthly. No surprise invoices. Ever.'],
  process: [
    '01 Diagnose → positioning & funnel audit',
    '02 Direct → story, identity, art direction',
    '03 Build → film, site, content engine',
    '04 Compound → measure, iterate, scale',
  ],
  global: ['Based in Kolkata, India. We work with clients remotely, in your time zone, not ours.'],
  stack: [
    'Next.js · React · TypeScript · Supabase · PostgreSQL',
    'GSAP · Three.js · Figma · Vercel',
    'LLMs (including Claude) for research, automation and internal tools',
  ],
  contact: ['__CONTACT__'],
};

function resolveAiPrompt(
  raw: string,
  model: string,
  mode: string
): { out: string[]; unknown?: boolean } {
  const q = raw.trim();
  const lower = q.toLowerCase();

  if (FAQ_COMMANDS[lower]) {
    if (lower === 'contact') return { out: ['__CONTACT__'] };
    const prefix = mode === 'Concise' ? '' : `[${model}] `;
    return { out: FAQ_COMMANDS[lower].map((line, i) => (i === 0 && prefix ? prefix + line : line)) };
  }

  if (/\b(help|commands?|menu|what can you|options)\b/i.test(q)) {
    return { out: ['Try asking naturally about our services, pricing, timeline, process, tech stack, global studios, or contact.'] };
  }
  if (/\b(service|services|offer|deliver|build|design|film|video|brand|branding|marketing|shoot|production|web|website|funnel|ui|ux|3d)\b/i.test(q)) {
    return {
      out: [
        `[${model} · ${mode}] One studio across four pillars:`,
        ...FAQ_COMMANDS.services,
      ],
    };
  }
  if (/\b(price|pricing|cost|budget|fee|rate|quote|money|much|expensive|retainer|sprint|partner|pay)\b/i.test(q)) {
    return {
      out: [
        `[${model} · ${mode}] Pricing breakdown:`,
        'Fixed-fee Sprints (4–8 wks), monthly Engine retainers, or embedded Partner quarters — scoped after a free 30-min working session.',
      ],
    };
  }
  if (/\b(time|timeline|long|fast|speed|week|days|deadline|turnaround|schedule|deliver)\b/i.test(q)) {
    return {
      out: [`[${model} · ${mode}] ${FAQ_COMMANDS.timeline[0]}`],
    };
  }
  if (/\b(process|work|workflow|how|steps?|audit|method|start|approach)\b/i.test(q)) {
    return {
      out: [`[${model} · ${mode}] Studio execution pipeline:`, ...FAQ_COMMANDS.process],
    };
  }
  if (/\b(where|global|location|city|cities|timezone|country|remote|mumbai|dubai|london|nyc|ny)\b/i.test(q)) {
    return {
      out: [`[${model} · ${mode}] ${FAQ_COMMANDS.global[0]}`],
    };
  }
  if (/\b(stack|tech|tool|tools|react|next|webflow|framer|three|webgl|figma|gsap|hubspot)\b/i.test(q)) {
    return {
      out: [`[${model} · ${mode}] Core engineering & motion stack:`, ...FAQ_COMMANDS.stack],
    };
  }
  if (/\b(contact|email|mail|reach|talk|call|book|session|hire|project|meet)\b/i.test(q)) {
    return { out: ['__CONTACT__'] };
  }
  if (/\b(hi|hello|hey|yo|who|vryks|about|team|founder)\b/i.test(q)) {
    return {
      out: [
        `[${model}] We are VRYKS — Art, Philosophy & Science. One founder-led studio building brands like cinema and funnels like engineering.`,
      ],
    };
  }

  return { out: [`command not found: ${q}`], unknown: true };
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';

function ScrambleFaqTitle({ trigger, progress }: { trigger: boolean; progress: number }) {
  const prefix = 'Ask the machine ';
  const suffix = 'FAQs.';
  const full = prefix + suffix;
  const [display, setDisplay] = useState(full);
  const [replayTick, setReplayTick] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let frame = 0;
    const totalFrames = 28;
    const id = setInterval(() => {
      frame++;
      const settled = Math.floor((frame / totalFrames) * full.length);
      let out = '';
      for (let i = 0; i < full.length; i++) {
        if (full[i] === ' ') {
          out += ' ';
        } else if (i < settled || frame >= totalFrames) {
          out += full[i];
        } else {
          out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      setDisplay(out);
      if (frame >= totalFrames) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [trigger, replayTick, full]);

  const headP = phase(progress, 0.04, 0.28);

  return (
    <h2
      onMouseEnter={() => setReplayTick((t) => t + 1)}
      style={{
        fontFamily: 'var(--font-serif)',
        fontWeight: 500,
        fontSize: 'clamp(2.2rem, 4.5vw, 4.2rem)',
        lineHeight: 1.05,
        letterSpacing: '-0.025em',
        margin: '0 0 1.1rem 0',
        opacity: headP,
        transform: `translateY(${(1 - headP) * 24}px)`,
        textShadow: '0 6px 28px rgba(0,0,0,0.85)',
        cursor: 'default',
      }}
    >
      <span>{display.slice(0, prefix.length)}</span>
      <span
        style={{
          color: 'rgba(245, 245, 240, 0.42)',
          display: 'inline-block',
        }}
      >
        {display.slice(prefix.length)}
      </span>
    </h2>
  );
}



const AI_MODES = ['Normal', 'Creative', 'Strategist', 'Concise'] as const;
const AI_MODELS = ['Studio', 'Cinema', 'Brand', 'Funnel'] as const;

export function FaqScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [history, setHistory] = useState<{ cmd: string; meta?: string; out: string[]; unknown?: boolean }[]>([
    { cmd: 'help', meta: 'Studio · Normal', out: FAQ_COMMANDS.help },
  ]);
  const [input, setInput] = useState('');
  const [hasEntered, setHasEntered] = useState(false);

  // AI GUI Input Panel state
  const [mode, setMode] = useState<(typeof AI_MODES)[number]>('Normal');
  const [model, setModel] = useState<(typeof AI_MODELS)[number]>('Studio');
  const [openMenu, setOpenMenu] = useState<'mode' | 'model' | null>(null);
  const [attachedFile, setAttachedFile] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [isPromptFocused, setIsPromptFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 680 : false));

  const outputRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 680);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const p = clamp01(scrollProgress);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (p > 0.08 && !hasEntered) {
      setHasEntered(true);
    }
  }, [p, hasEntered]);

  // Always auto-scroll terminal output to bottom when new answers arrive
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  const runCmd = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    setOpenMenu(null);
    const tag = `${model} · ${mode}`;
    if (cleaned.toLowerCase() === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }
    const result = resolveAiPrompt(cleaned, model, mode);
    setHistory((prev) => [...prev, { cmd: cleaned, meta: tag, ...result }]);
    setInput('');
  };

  const sceneIn = phase(p, 0.0, 0.14);
  const termP = phase(p, 0.10, 0.42);
  const asciiScanP = phase(p, 0.14, 0.46);
  const asciiLines = CREATION_OF_ADAM_ASCII.slice(2);
  const bgScale = 1.08 - 0.08 * phase(p, 0.0, 0.5);

  return (
    <section
      onClick={() => setOpenMenu(null)}
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#040407',
        color: '#f5f5f0',
        padding: 'clamp(4.1rem, 7vh, 5.2rem) clamp(1rem, 4vw, 3rem) clamp(1.2rem, 2.8vh, 2rem)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflowX: 'hidden',
        overflowY: 'auto',
        opacity: sceneIn,
      }}
    >
      {/* Full-bleed 100vh Creation of Adam ASCII Atmosphere */}
      <img
        src="/creation-of-adam-ascii.webp"
        alt="Creation of Adam Robot to Human ASCII"
        decoding="async"
        draggable={false}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          opacity: 0.24,
          transform: `scale(${bgScale.toFixed(4)})`,
          willChange: 'transform',
          filter: 'contrast(1.12)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 3px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(5,5,9,0.28) 0%, rgba(4,4,7,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: '1040px', width: '100%', margin: '0 auto' }}>
        <ScrambleFaqTitle trigger={hasEntered} progress={p} />

        {/* TUI + GUI Fusion macOS Terminal Window */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'relative',
            background: 'rgba(10, 11, 16, 0.88)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: '18px',
            overflow: 'visible',
            fontFamily: MONO_FONT,
            boxShadow: '0 32px 95px rgba(0,0,0,0.88), 0 0 50px rgba(99, 102, 241, 0.08)',
            opacity: termP,
            transform: `translateY(${(1 - termP) * 32}px) scale(${0.94 + termP * 0.06})`,
          }}
        >
          {/* macOS Chrome */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              padding: '12px 20px',
              background: 'rgba(18, 19, 26, 0.94)',
              borderBottom: '1px solid rgba(255,255,255,0.10)',
              borderTopLeftRadius: '18px',
              borderTopRightRadius: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11.5px',
              color: 'rgba(255,255,255,0.75)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#ff5f56' }} />
              <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#ffbd2e' }} />
              <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: '#27c93f' }} />
              <span style={{ marginLeft: '12px', color: '#f8fafc', fontWeight: 600 }}>vryks@studio: ~/faq</span>
            </div>
            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ color: '#22c55e', fontSize: '11px' }}>
              ● TUI // GUI · {model}
            </motion.span>
          </div>

          <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(12px, 1.8vw, 20px)', fontSize: '12.5px', lineHeight: 1.55 }}>
            {/* Top TUI Split: Creation of Adam ASCII (Left) + Clickable ASCII Command Menu in Empty Space (Right) */}
            <div
              style={{
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '10px',
                background: 'rgba(5, 6, 10, 0.85)',
                marginBottom: '12px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  borderBottom: '1px solid rgba(255,255,255,0.09)',
                  fontSize: '10.5px',
                  background: 'rgba(255,255,255,0.025)',
                }}
              >
                <span style={{ color: '#eaff00', fontWeight: 600 }}>
                  ┌─ VRYKS OS // WE ARE ART · PHILOSOPHY · SCIENCE ─┐
                </span>
                <span style={{ color: '#eaff00' }}>creation-of-adam.ascii</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1fr) clamp(145px, 19%, 200px)', alignItems: 'center', gap: '8px', padding: '8px 12px' }}>
                <motion.pre
                  animate={{ clipPath: `inset(0 0 ${(1 - asciiScanP) * 100}% 0)` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    margin: 0,
                    padding: '4px 8px',
                    fontFamily: MONO_FONT,
                    fontSize: isMobile ? 'clamp(3.6px, 0.92vw, 5.4px)' : 'clamp(5px, 0.76vw, 8.2px)',
                    lineHeight: 1.06,
                    color: '#9aa3b2',
                    overflowX: 'auto',
                    whiteSpace: 'pre',
                    userSelect: 'text',
                  }}
                >
                  {asciiLines.join('\n')}
                </motion.pre>

                {/* In-Frame ASCII Interactive Command Menu placed beside hands */}
                <div
                  style={{
                    borderLeft: isMobile ? 'none' : '1px dashed rgba(255,255,255,0.16)',
                    borderTop: isMobile ? '1px dashed rgba(255,255,255,0.16)' : 'none',
                    paddingLeft: isMobile ? '2px' : '10px',
                    paddingTop: isMobile ? '6px' : 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                    fontFamily: MONO_FONT,
                    fontSize: '11px',
                  }}
                >
                  <div style={{ color: 'rgba(148,163,184,0.65)', fontSize: '9.5px', marginBottom: '2px' }}>
                    ┌─ COMMANDS ─┐
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(4, 1fr)' : '1fr 1fr', gap: '3px 8px' }}>
                    {[...Object.keys(FAQ_COMMANDS), 'clear'].map((cmd) => (
                      <button
                        key={cmd}
                        type="button"
                        onClick={() => runCmd(cmd)}
                        style={{
                          textAlign: 'left',
                          background: 'transparent',
                          border: 'none',
                          padding: '2px 0',
                          color: cmd === 'clear' ? 'rgba(248, 113, 113, 0.85)' : '#eaff00',
                          fontFamily: MONO_FONT,
                          fontSize: '10.5px',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#eaff00';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = cmd === 'clear' ? 'rgba(248, 113, 113, 0.85)' : '#eaff00';
                        }}
                      >
                        [{cmd}]
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Replies Inside Terminal Directly Below Creation of Adam (auto-scrolled to latest) */}
            <div
              ref={outputRef}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginBottom: '16px',
                height: 'clamp(112px, 16vh, 160px)',
                overflowY: 'auto',
                paddingRight: '8px',
              }}
            >
              {history.length === 0 ? (
                <div style={{ color: 'rgba(148, 163, 184, 0.55)', fontSize: '12px' }}>
                  Terminal cleared. Click a command beside the artwork or ask below…
                </div>
              ) : (
                history.map((entry, idx) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#22c55e', fontSize: '12px' }}>
                      <span>
                        <span style={{ color: 'rgba(255,255,255,0.45)' }}>$</span> {entry.cmd}
                      </span>
                      {entry.meta && <span style={{ fontSize: '9.5px', color: 'rgba(148,163,184,0.6)' }}>{entry.meta}</span>}
                    </div>
                    {entry.unknown ? (
                      <div style={{ color: '#f87171', paddingLeft: '16px', fontSize: '12px' }}>
                        command not found: {entry.cmd} …but we&apos;d still love to hear it →{' '}
                        <a href="mailto:contact@vryks.com" style={{ color: '#eaff00', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer' }}>
                          contact@vryks.com
                        </a>
                      </div>
                    ) : (
                      entry.out.map((line, lIdx) => (
                        <div key={lIdx} style={{ color: 'rgba(241,245,249,0.92)', paddingLeft: '16px', fontSize: '12px' }}>
                          {line === '__CONTACT__' ? (
                            <>
                              <a href="mailto:contact@vryks.com" style={{ color: '#eaff00', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer' }}>
                                contact@vryks.com
                              </a>{' '}
                              — or jump back to book a working session.
                            </>
                          ) : (
                            line
                          )}
                        </div>
                      ))
                    )}
                  </div>
                ))
              )}
            </div>

            {/* AI GUI Input Panel Fusion powered by SpecularButton SDF: directional single-side edge hover + edge-sweeping typing animation */}
            <div style={{ position: 'relative', marginTop: '4px' }}>
              <SpecularFrame
                radius={18}
                tint="#0d0e14"
                tintOpacity={0.94}
                baseColor="#334155"
                chromatic
                gradientColors={['#eaff00', '#c084fc', '#fb923c', '#22d3ee']}
                singleSided={!(isPromptFocused || isTyping || input.trim().length > 0)}
                followEdgeExact
                followMouse
                autoAnimate={isPromptFocused || isTyping || input.trim().length > 0}
                speed={isTyping ? 0.95 : 0.48}
                proximity={110}
                shineSize={16}
                shineFade={28}
                thickness={1.65}
                glow={1.35}
                intensity={1.18}
                idleIntensity={0.08}
                style={{
                  boxShadow: isPromptFocused ? '0 18px 46px rgba(96, 165, 250, 0.22)' : '0 14px 40px rgba(0, 0, 0, 0.65)',
                }}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runCmd(input);
                  }}
                >
                  <div
                    style={{
                      background: 'rgba(13, 14, 20, 0.94)',
                      borderRadius: '17px',
                      padding: '12px 16px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {/* Prompt Line */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="text"
                        value={input}
                        onFocus={() => setIsPromptFocused(true)}
                        onBlur={() => setIsPromptFocused(false)}
                        onChange={(e) => {
                          setInput(e.target.value);
                          setIsTyping(true);
                          if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
                          typingTimeoutRef.current = window.setTimeout(() => setIsTyping(false), 1100);
                        }}
                        placeholder={isMobile ? 'Ask about pricing, services...' : 'Ask anything... (e.g. pricing, services, how long does a sprint take?)'}
                        aria-label="Ask the machine prompt"
                        style={{
                          flex: 1,
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          color: '#f8fafc',
                          fontFamily: MONO_FONT,
                          fontSize: '13.5px',
                          padding: '2px 4px',
                        }}
                      />
                    {attachedFile && (
                      <span
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: '10px',
                          color: '#eaff00',
                          background: 'rgba(234, 255, 0, 0.12)',
                          border: '1px solid rgba(234, 255, 0, 0.35)',
                          padding: '2px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        brief.pdf
                      </span>
                    )}
                  </div>

                  {/* AI Input Bottom Controls Toolbar */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
                      <button
                        type="button"
                        onClick={() => setAttachedFile((a) => !a)}
                        title="Attach brief context"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          background: attachedFile ? 'rgba(234, 255, 0, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                          border: attachedFile ? '1px solid rgba(234, 255, 0, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                          color: '#e2e8f0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Plus size={14} />
                      </button>

                      <div style={{ position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenu(openMenu === 'mode' ? null : 'mode');
                          }}
                          style={{
                            height: '30px',
                            padding: '0 12px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            color: '#e2e8f0',
                            fontFamily: MONO_FONT,
                            fontSize: '11px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <Feather size={12} color="#94a3b8" />
                          <span>{mode}</span>
                          <ChevronDown size={12} color="#94a3b8" />
                        </button>
                        {openMenu === 'mode' && (
                          <div
                            style={{
                              position: 'absolute',
                              bottom: '36px',
                              left: 0,
                              minWidth: '140px',
                              background: '#13151f',
                              border: '1px solid rgba(255,255,255,0.16)',
                              borderRadius: '10px',
                              padding: '4px',
                              boxShadow: '0 16px 36px rgba(0,0,0,0.8)',
                              zIndex: 30,
                            }}
                          >
                            {AI_MODES.map((m) => (
                              <button
                                key={m}
                                type="button"
                                onClick={() => {
                                  setMode(m);
                                  setOpenMenu(null);
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  padding: '8px 12px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: mode === m ? 'rgba(99, 102, 241, 0.22)' : 'transparent',
                                  color: mode === m ? '#a5b4fc' : '#e2e8f0',
                                  fontFamily: MONO_FONT,
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                }}
                              >
                                {m}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ position: 'relative' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenu(openMenu === 'model' ? null : 'model');
                          }}
                          style={{
                            height: '30px',
                            padding: '0 12px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            color: '#e2e8f0',
                            fontFamily: MONO_FONT,
                            fontSize: '11px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <Lightbulb size={12} color="#a5b4fc" />
                          <span>{model}</span>
                          <ChevronDown size={12} color="#94a3b8" />
                        </button>
                        {openMenu === 'model' && (
                          <div
                            style={{
                              position: 'absolute',
                              bottom: '36px',
                              left: 0,
                              minWidth: '175px',
                              background: '#13151f',
                              border: '1px solid rgba(255,255,255,0.16)',
                              borderRadius: '10px',
                              padding: '4px',
                              boxShadow: '0 16px 36px rgba(0,0,0,0.8)',
                              zIndex: 30,
                            }}
                          >
                            {AI_MODELS.map((mdl) => (
                              <button
                                key={mdl}
                                type="button"
                                onClick={() => {
                                  setModel(mdl);
                                  setOpenMenu(null);
                                }}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  padding: '8px 12px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  background: model === mdl ? 'rgba(99, 102, 241, 0.24)' : 'transparent',
                                  color: model === mdl ? '#c4b5fd' : '#e2e8f0',
                                  fontFamily: MONO_FONT,
                                  fontSize: '11px',
                                  cursor: 'pointer',
                                }}
                              >
                                {mdl}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setVoiceActive((v) => !v)}
                        style={{
                          height: '30px',
                          padding: '0 12px',
                          borderRadius: '999px',
                          background: voiceActive ? 'rgba(99, 102, 241, 0.22)' : 'rgba(255, 255, 255, 0.05)',
                          border: voiceActive ? '1px solid rgba(129, 140, 248, 0.65)' : '1px solid rgba(255, 255, 255, 0.12)',
                          color: voiceActive ? '#c4b5fd' : '#e2e8f0',
                          fontFamily: MONO_FONT,
                          fontSize: '11px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        <AudioLines size={13} />
                        <span>{voiceActive ? 'Listening' : 'Voice'}</span>
                      </button>

                      <button
                        type="submit"
                        aria-label="Send prompt"
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: 'none',
                          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 16px rgba(99, 102, 241, 0.5)',
                          cursor: 'pointer',
                        }}
                      >
                        <ArrowUp size={15} strokeWidth={2.3} />
                      </button>
                    </div>
                  </div>
                </div>
              </form>
              </SpecularFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
