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
  help: ['Available commands: services, timeline, pricing, process, global, stack, contact, clear'],
  services: [
    'Strategy → know what to say before you spend a rupee saying it',
    'Creative → look like nobody else in your category',
    'Content → show up every week without the quality slipping',
    'Technology → websites and systems that work as hard as you do',
    'Production → films and photographs people stop for',
    'Growth → turn attention into enquiries, and enquiries into sales',
  ],
  timeline: ['It depends on the job. Your written scope shows the dates before we start.'],
  pricing: ['There\u2019s no price list, because no two jobs are the same. After the Working Session, you get a written scope and price before anything starts.'],
  process: [
    '01 The Working Session → 45 minutes with a VRYKS director',
    '02 The brief → we build it with you',
    '03 Make → every discipline in parallel, on one plan',
    '04 Review → a conversation, not a correction exercise',
    '05 Launch and compound → we read the numbers and make the next piece better',
  ],
  global: ['Est. India. Operating globally. From Kolkata, we work with brands across India, the Middle East, the UK and Europe, the Americas and Asia-Pacific.'],
  stack: [
    'Next.js, React, TypeScript, Supabase, PostgreSQL',
    'GSAP, Three.js, Figma, Vercel',
    'LLMs (including Claude) for research, automation and internal tools',
  ],
  contact: ['__CONTACT__'],
};

/** The questions founders ask in so many words, each with its own button. */
const QUESTIONS = [
  {
    chip: 'just one thing?',
    ask: 'Can I hire you for just one thing?',
    match: /\b(just|only) (one|a single)\b|\bone (thing|service)\b/i,
    answer: 'Yes. Start with one website, one film, one identity or one campaign. It gets the same strategy and the same senior team as a bigger job, with a written scope and price before anything starts. When you need more, that team carries on, with no new brief to explain.',
  },
  {
    chip: 'who will I work with?',
    ask: 'Who will I actually work with?',
    match: /\bwho\b.*\bwork(ing)? with\b|\bwho (will|would|do) (i|we)\b/i,
    answer: 'A VRYKS director takes your first call: Sagnik, Debayan or Ishan. After that you work directly with the senior people making your work, so there is no account manager passing messages in between and nothing gets lost on the way.',
  },
];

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

  const known = QUESTIONS.find((item) => item.match.test(q));
  if (known) return { out: [known.answer] };
  if (/\bagency\b/i.test(q)) {
    return { out: ['No. VRYKS is a creative and media studio. Strategy, design, film and technology sit under one roof, so the people who plan your brand also make the work.'] };
  }
  if (/\bguarantee/i.test(q)) {
    return { out: ['No, and be wary of anyone who does. We guarantee what we control: a clear plan, the work delivered as agreed, honest numbers and fast changes when something isn\u2019t working.'] };
  }
  if (/\b(own|owns|ownership|ip|rights)\b/i.test(q)) {
    return { out: ['You do. Full IP transfer on completion. Your accounts, data and files stay in your name.'] };
  }
  if (/\baudit\b/i.test(q)) {
    return { out: ['The free Brand Audit is a written read of your brand and everywhere it shows up online: where you\u2019re losing people, and what to fix first. No obligation. We analyse it in depth and send it within 24 hours: vryks.com/brand-audit'] };
  }
  if (/\b(help|commands?|menu|what can you|options)\b/i.test(q)) {
    return { out: ['Try asking naturally about our services, pricing, timeline, process, tech stack, global studios, or contact.'] };
  }
  if (/\b(service|services|offer|deliver|build|design|film|video|brand|branding|marketing|shoot|production|web|website|funnel|ui|ux|3d)\b/i.test(q)) {
    return {
      out: [
        `[${model}, ${mode}] One studio across six pillars:`,
        ...FAQ_COMMANDS.services,
      ],
    };
  }
  if (/\b(price|pricing|cost|budget|fee|rate|quote|money|much|expensive|retainer|sprint|partner|pay)\b/i.test(q)) {
    return {
      out: [
        `[${model}, ${mode}] Pricing breakdown:`,
        ...FAQ_COMMANDS.pricing,
        'Three ways to work: Creative Breakthrough, Studio Membership or Creative Residency.',
      ],
    };
  }
  if (/\b(time|timeline|long|fast|speed|week|days|deadline|turnaround|schedule|deliver)\b/i.test(q)) {
    return {
      out: [`[${model}, ${mode}] ${FAQ_COMMANDS.timeline[0]}`],
    };
  }
  if (/\b(process|work|workflow|how|steps?|audit|method|start|approach)\b/i.test(q)) {
    return {
      out: [`[${model}, ${mode}] Studio execution pipeline:`, ...FAQ_COMMANDS.process],
    };
  }
  if (/\b(where|global|location|city|cities|timezone|country|remote|mumbai|dubai|london|nyc|ny)\b/i.test(q)) {
    return {
      out: [`[${model}, ${mode}] ${FAQ_COMMANDS.global[0]}`],
    };
  }
  if (/\b(stack|tech|tool|tools|react|next|webflow|framer|three|webgl|figma|gsap|hubspot)\b/i.test(q)) {
    return {
      out: [`[${model}, ${mode}] Core engineering & motion stack:`, ...FAQ_COMMANDS.stack],
    };
  }
  if (/\b(contact|email|mail|reach|talk|call|book|session|hire|project|meet)\b/i.test(q)) {
    return { out: ['__CONTACT__'] };
  }
  if (/\b(hi|hello|hey|yo|who|vryks|about|team|founder)\b/i.test(q)) {
    return {
      out: [
        `[${model}] VRYKS is a creative and media studio. Strategy, creative, content, technology, production and growth sit under one roof, so one senior team can plan, design, film, build and grow your brand.`,
      ],
    };
  }

  return { out: [`command not found: ${q}`], unknown: true };
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';

function ScrambleFaqTitle({ trigger }: { trigger: boolean; progress: number }) {
  const prefix = 'Questions founders ';
  const suffix = 'ask us.';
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

  return (
    <h2
      onMouseEnter={() => setReplayTick((t) => t + 1)}
      style={{
        fontFamily: 'var(--font-serif)',
        fontWeight: 500,
        fontSize: 'clamp(1.8rem, 3.5vw, 3.2rem)',
        lineHeight: 1.05,
        letterSpacing: '-0.025em',
        margin: '0 0 0.75rem 0',
        opacity: trigger ? 1 : 0,
        transform: trigger ? 'translateY(0)' : 'translateY(18px)',
        transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'default',
        flexShrink: 0,
      }}
    >
      <span>{display.slice(0, prefix.length)}</span>
      <span
        style={{
          color: 'rgba(245, 245, 240, 0.8)',
          fontStyle: 'italic',
          display: 'inline-block',
        }}
      >
        {display.slice(prefix.length)}
      </span>
    </h2>
  );
}



/** The art's colour bands, top to bottom, like neofetch's striped logo. */
const ART_BANDS = ['#f5f5f0', '#a8adb6', '#ff5f56', '#5b8cff'];
const SPEC_COLOURS = ['#ff5f56', '#5b8cff', '#f5f5f0', '#a8adb6'];
const SWATCH = [
  ['#3b3f46', '#ff5f56', '#3fb950', '#d29922', '#5b8cff', '#bc8cff', '#39c5cf', '#b1bac4'],
  ['#6e7681', '#ffa198', '#56d364', '#e3b341', '#79c0ff', '#d2a8ff', '#56d4dd', '#ffffff'],
];
/** The studio, read out like a machine's spec sheet. Every value is a real fact. */
const SPEC: [string, string][] = [
  ['OS', 'VRYKS Studio 2026'],
  ['Host', 'Kolkata, India'],
  ['Kernel', 'Art, philosophy, science'],
  ['Uptime', 'Since 2026'],
  ['Packages', '6 pillars (strategy, creative, content, technology, production, growth)'],
  ['Shell', 'Strategy first'],
  ['DE', 'Production'],
  ['WM', 'Technology'],
  ['WM Theme', 'Design (Dark)'],
  ['Terminal', 'vryks.com'],
  ['CPU', '3 directors: Sagnik, Debayan, Ishan'],
  ['GPU', 'Brand films and motion'],
  ['Shipped', '5 client projects'],
  ['Reply time', '24 hours'],
];

const AI_MODES = ['Normal', 'Creative', 'Strategist', 'Concise'] as const;
const AI_MODELS = ['Studio', 'Cinema', 'Brand', 'Funnel'] as const;

export function FaqScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [history, setHistory] = useState<{ cmd: string; meta?: string; out: string[]; unknown?: boolean }[]>([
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

  // Smoothly scroll terminal viewport down so the hand ASCII scrolls up as outputs print below it.
  useEffect(() => {
    if (outputRef.current && history.length > 0) {
      outputRef.current.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [history]);

  const runCmd = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    setOpenMenu(null);
    const tag = `${model}, ${mode}`;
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
  // Slowly fade elements in one by one without zooming.
  const termP = phase(p, 0.16, 0.32);
  const asciiScanP = phase(p, 0.26, 0.44);
  const cmdsP = phase(p, 0.48, 0.60);
  const promptP = phase(p, 0.56, 0.70);
  const asciiLines = CREATION_OF_ADAM_ASCII.slice(2);

  return (
    <section
      onClick={() => setOpenMenu(null)}
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#040407',
        color: '#f5f5f0',
        padding: 'clamp(4.1rem, 6.8vh, 5rem) clamp(0.75rem, 2.2vw, 2rem) clamp(0.9rem, 2vh, 1.4rem)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      <div className="faq-bg" aria-hidden="true" />
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: 'min(1440px, 100%)',
          width: '100%',
          height: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        <ScrambleFaqTitle trigger={hasEntered} progress={p} />

        {/* TUI + GUI Fusion macOS Terminal Window */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            background: '#0b0c0f',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '12px',
            overflow: 'hidden',
            fontFamily: MONO_FONT,
            boxShadow: '0 32px 95px rgba(0,0,0,0.88)',
            opacity: termP,
            transform: `translateY(${(1 - termP) * 20}px)`,
          }}
        >
          {/* Terminal chrome: traffic lights and one open tab. */}
          <div className="nf-chrome" style={{ flexShrink: 0 }}>
            <span className="nf-dots" aria-hidden="true">
              <i style={{ background: '#ff5f56' }} />
              <i style={{ background: '#ffbd2e' }} />
              <i style={{ background: '#27c93f' }} />
            </span>
            <span className="nf-tab">~</span>
            <span className="nf-plus" aria-hidden="true">+</span>
          </div>

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              padding: 'clamp(10px, 1.2vw, 16px)',
              gap: '10px',
              fontSize: '13px',
              lineHeight: 1.5,
            }}
          >
            {/* Unified scrollable terminal screen: hand ASCII + spec sit at top and scroll up as command outputs print underneath */}
            <div
              ref={outputRef}
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                overflowX: 'hidden',
                paddingRight: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              {/* neofetch: the studio's logo in bands of colour, its spec sheet beside it. */}
              <div className="nf" data-mobile={isMobile || undefined}>
                <motion.pre
                  className="nf-art"
                  animate={{ clipPath: `inset(0 0 ${(1 - asciiScanP) * 100}% 0)` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  aria-label="The Creation of Adam, in ASCII"
                >
                  {asciiLines.map((line, i) => (
                    <span key={i} style={{ color: ART_BANDS[Math.min(ART_BANDS.length - 1, Math.floor((i / asciiLines.length) * ART_BANDS.length))] }}>
                      {line}
                      {'\n'}
                    </span>
                  ))}
                </motion.pre>

                <div className="nf-spec">
                  <div className="nf-spec__who" style={{ opacity: phase(p, 0.30, 0.40) }}>
                    <span style={{ color: '#93c5fd' }}>visitor</span>@<span style={{ color: '#93c5fd' }}>vryks.com</span>
                  </div>
                  <div className="nf-spec__rule" aria-hidden="true" style={{ opacity: phase(p, 0.32, 0.42) }} />
                  {SPEC.map(([k, v], i) => (
                    <div key={k} className="nf-spec__row" style={{ opacity: phase(p, 0.34 + i * 0.012, 0.42 + i * 0.012) }}>
                      <b style={{ color: SPEC_COLOURS[i % SPEC_COLOURS.length] }}>{k}:</b> {v}
                    </div>
                  ))}
                  <div className="nf-swatch" aria-hidden="true" style={{ opacity: phase(p, 0.48, 0.58) }}>
                    {SWATCH.map((row, r) => (
                      <div key={r}>
                        {row.map((c) => (
                          <i key={c} style={{ background: c }} />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Replies printed directly under the hand ASCII image */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  paddingTop: '4px',
                  borderTop: history.length > 0 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  opacity: cmdsP,
                }}
              >
                {history.length === 0 ? (
                  <div style={{ color: 'rgba(148, 163, 184, 0.55)', fontSize: '12px' }}>
                    Pick a command below or ask anything.
                  </div>
                ) : (
                  history.map((entry, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#93c5fd', fontSize: '12px' }}>
                        <span>
                          <span style={{ color: 'rgba(255,255,255,0.45)' }}>$</span> {entry.cmd}
                        </span>
                        {entry.meta && <span style={{ fontSize: '9.5px', color: 'rgba(148,163,184,0.6)' }}>{entry.meta}</span>}
                      </div>
                      {entry.unknown ? (
                        <div style={{ color: '#f87171', paddingLeft: '16px', fontSize: '12px' }}>
                          command not found: {entry.cmd} …but we&apos;d still love to hear it →{' '}
                          <a href="mailto:contact@vryks.com" style={{ color: '#93c5fd', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer' }}>
                            contact@vryks.com
                          </a>
                        </div>
                      ) : (
                        entry.out.map((line, lIdx) => (
                          <div key={lIdx} style={{ color: 'rgba(241,245,249,0.92)', paddingLeft: '16px', fontSize: '12px' }}>
                            {line === '__CONTACT__' ? (
                              <>
                                <a href="mailto:contact@vryks.com" style={{ color: '#93c5fd', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer' }}>
                                  contact@vryks.com
                                </a>{' '}
                                or jump back and book a working session.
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
            </div>

            {/* Pinned bottom controls: command chips + prompt input */}
            <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {/* The commands, as small buttons right above the input. */}
              <div className="nf-cmds" style={{ opacity: cmdsP, marginBottom: 0 }}>
                {QUESTIONS.map((item) => (
                  <button key={item.chip} type="button" onClick={() => runCmd(item.ask)}>
                    {item.chip}
                  </button>
                ))}
                {[...Object.keys(FAQ_COMMANDS), 'clear'].map((cmd) => (
                  <button key={cmd} type="button" onClick={() => runCmd(cmd)} data-clear={cmd === 'clear' || undefined}>
                    {cmd}
                  </button>
                ))}
              </div>
              {/* AI GUI Input Panel Fusion powered by SpecularButton SDF: directional single-side edge hover + edge-sweeping typing animation */}
              <div style={{ position: 'relative', opacity: promptP }}>
              <SpecularFrame
                radius={18}
                tint="#0d0e14"
                tintOpacity={0.94}
                baseColor="#334155"
                chromatic
                gradientColors={['#93c5fd', '#c084fc', '#60a5fa', '#22d3ee']}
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
                        placeholder={isMobile ? 'Ask about pricing, services...' : 'Ask anything... (e.g. pricing, services, how long does a website take?)'}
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
                          color: '#93c5fd',
                          background: 'rgba(147, 197, 253, 0.14)',
                          border: '1px solid rgba(147, 197, 253, 0.4)',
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
                          background: attachedFile ? 'rgba(147, 197, 253, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                          border: attachedFile ? '1px solid rgba(147, 197, 253, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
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
                                  background: mode === m ? 'rgba(147, 197, 253, 0.14)' : 'transparent',
                                  color: mode === m ? '#93c5fd' : '#e2e8f0',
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
                          <Lightbulb size={12} color="#93c5fd" />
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
                                  background: model === mdl ? 'rgba(147, 197, 253, 0.14)' : 'transparent',
                                  color: model === mdl ? '#93c5fd' : '#e2e8f0',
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
                          background: voiceActive ? 'rgba(147, 197, 253, 0.14)' : 'rgba(255, 255, 255, 0.05)',
                          border: voiceActive ? '1px solid rgba(147, 197, 253, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                          color: voiceActive ? '#93c5fd' : '#e2e8f0',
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
                          background: '#f5f5f0',
                          color: '#050505',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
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
      </div>
    </section>
  );
}
