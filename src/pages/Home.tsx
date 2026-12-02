import { motion, useScroll, useTransform, useSpring, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  CalendarDays,
  Clock,
  Layers,
  LayoutGrid,
  Music2,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';
import { PrismHeroScene } from '../components/PrismHeroScene';
import { setCursor } from '../components/CustomCursor';
import { EnterStudioOverlay } from '../components/EnterStudioOverlay';
import { SplittingText } from '../components/ui/splitting-text';
import Text3DFlip, { HeaderHoverContext } from '../components/ui/text-3d-flip';
import { FourPillarsPage } from './FourPillarsPage';
import { WhyChooseUsPage } from './WhyChooseUsPage';
import { DiagnosisPage } from './DiagnosisPage';
import { PropositionPage } from './PropositionPage';
import {
  WorkingSessionSection,
  SelectedWorksSection,
  ManifestoSection,
  ClienteleSection,
  WordOnTheStreetSection,
  FaqTerminalSection,
  ContactFooterSection,
  jumpToScene,
} from './RemainingSections';
import { ScrollCounter } from '../components/ScrollCounter';
import { MobileNav } from '../components/MobileNav';

function useLiveMinuteClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

function NotchDatePillText() {
  const now = useLiveMinuteClock();
  return <>{now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</>;
}

function NotchCalendarPanel({
  selectedDayOffset,
  setSelectedDayOffset,
}: {
  selectedDayOffset: number;
  setSelectedDayOffset: (offset: number) => void;
}) {
  const now = useLiveMinuteClock();
  return (
    <div
      style={{
        padding: '8px 10px',
        borderRadius: '14px',
        background: '#161619',
        border: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 600, color: '#ffffff' }}>
          <CalendarDays size={11} color="#38bdf8" />
          <span>{now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
        </span>
        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.52)', fontVariantNumeric: 'tabular-nums' }}>
          {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
        {[0, 1, 2, 3, 4].map((offset) => {
          const d = new Date(now.getTime() + offset * 86400000);
          const isSelected = selectedDayOffset === offset;
          return (
            <button
              key={offset}
              type="button"
              onClick={() => setSelectedDayOffset(offset)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '3px 2px',
                borderRadius: '8px',
                border: 'none',
                background: isSelected ? '#ffffff' : 'transparent',
                color: isSelected ? '#000000' : 'rgba(255,255,255,0.72)',
                cursor: 'pointer',
                fontVariantNumeric: 'tabular-nums',
                transition: 'background 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.22s ease',
              }}
            >
              <span style={{ fontSize: '8.5px', opacity: isSelected ? 0.72 : 0.55 }}>
                {d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)}
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700 }}>{d.getDate()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll progress across the unified 100vh scene-by-scene container
  const { scrollYProgress: rawScroll } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Crisp, fluid spring for scene-by-scene wheel scrolling
  const globalScrollYProgress = useSpring(rawScroll, {
    stiffness: 80,
    damping: 26,
    restDelta: 0.0004
  });

  // 01 · Hero (0.00 -> 0.09) & 02 · Enter Studio (0.08 -> 0.20)
  const scrollYProgress = useTransform(globalScrollYProgress, [0, 0.09], [0, 1]);
  const studioProgress = useTransform(globalScrollYProgress, [0.08, 0.20], [0, 1]);
  const heroContentOpacity = useTransform(scrollYProgress, [0.70, 0.95], [1, 0]);

  // 03 · Four Pillars (0.18 -> 0.295)
  const pillarsProgress = useTransform(globalScrollYProgress, [0.18, 0.295], [0, 1.25]);
  const [pillarsValue, setPillarsValue] = useState(0);
  useMotionValueEvent(pillarsProgress, 'change', (latest) => setPillarsValue(latest));
  const pillarsFadeOpacity = useTransform(globalScrollYProgress, [0.265, 0.295], [1, 0]);
  const [pillarsFadeValue, setPillarsFadeValue] = useState(1);
  useMotionValueEvent(pillarsFadeOpacity, 'change', (latest) => setPillarsFadeValue(latest));

  // 04 · Why the Discerning Choose Us (0.275 -> 0.38)
  const whyProgress = useTransform(globalScrollYProgress, [0.275, 0.35], [0, 1]);
  const [whyValue, setWhyValue] = useState(0);
  useMotionValueEvent(whyProgress, 'change', (latest) => setWhyValue(latest));
  const whyFadeOpacity = useTransform(globalScrollYProgress, [0.365, 0.385], [1, 0]);
  const [whyFadeValue, setWhyFadeValue] = useState(1);
  useMotionValueEvent(whyFadeOpacity, 'change', (latest) => setWhyFadeValue(latest));

  // 05 · Diagnosis (0.365 -> 0.465): sequential Win11 error dialogs -> connect -> solutions
  const diagnosisProgress = useTransform(globalScrollYProgress, [0.365, 0.44], [0, 1]);
  const [diagnosisValue, setDiagnosisValue] = useState(0);
  useMotionValueEvent(diagnosisProgress, 'change', (latest) => setDiagnosisValue(latest));
  const diagnosisFadeOpacity = useTransform(globalScrollYProgress, [0.448, 0.468], [1, 0]);
  const [diagnosisFadeValue, setDiagnosisFadeValue] = useState(1);
  useMotionValueEvent(diagnosisFadeOpacity, 'change', (latest) => setDiagnosisFadeValue(latest));

  // 06 · Three Ways to Work With Us / Proposition (0.445 -> 0.54)
  const propositionProgress = useTransform(globalScrollYProgress, [0.445, 0.51], [0, 1]);
  const [propositionValue, setPropositionValue] = useState(0);
  useMotionValueEvent(propositionProgress, 'change', (latest) => setPropositionValue(latest));
  const propFadeOpacity = useTransform(globalScrollYProgress, [0.525, 0.545], [1, 0]);
  const [propFadeValue, setPropFadeValue] = useState(1);
  useMotionValueEvent(propFadeOpacity, 'change', (latest) => setPropFadeValue(latest));

  // 07 · Working Session (0.525 -> 0.61)
  const workingProgress = useTransform(globalScrollYProgress, [0.525, 0.59], [0, 1]);
  const [workingValue, setWorkingValue] = useState(0);
  useMotionValueEvent(workingProgress, 'change', (latest) => setWorkingValue(latest));
  const workingFadeOpacity = useTransform(globalScrollYProgress, [0.595, 0.615], [1, 0]);
  const [workingFadeValue, setWorkingFadeValue] = useState(1);
  useMotionValueEvent(workingFadeOpacity, 'change', (latest) => setWorkingFadeValue(latest));

  // 08 · Selected Works - Walking Path Corridor (0.595 -> 0.73)
  const worksProgress = useTransform(globalScrollYProgress, [0.595, 0.72], [0, 1]);
  const [worksValue, setWorksValue] = useState(0);
  useMotionValueEvent(worksProgress, 'change', (latest) => setWorksValue(latest));
  const worksFadeOpacity = useTransform(globalScrollYProgress, [0.715, 0.735], [1, 0]);
  const [worksFadeValue, setWorksFadeValue] = useState(1);
  useMotionValueEvent(worksFadeOpacity, 'change', (latest) => setWorksFadeValue(latest));

  // 09 · Our Manifesto - Word-by-Word Reveal (0.715 -> 0.80)
  const manifestoProgress = useTransform(globalScrollYProgress, [0.715, 0.785], [0, 1]);
  const [manifestoValue, setManifestoValue] = useState(0);
  useMotionValueEvent(manifestoProgress, 'change', (latest) => setManifestoValue(latest));
  const manifestoFadeOpacity = useTransform(globalScrollYProgress, [0.785, 0.805], [1, 0]);
  const [manifestoFadeValue, setManifestoFadeValue] = useState(1);
  useMotionValueEvent(manifestoFadeOpacity, 'change', (latest) => setManifestoFadeValue(latest));

  // 10 · Clientele - Stage LED Board (0.785 -> 0.855)
  const clienteleProgress = useTransform(globalScrollYProgress, [0.785, 0.84], [0, 1]);
  const [clienteleValue, setClienteleValue] = useState(0);
  useMotionValueEvent(clienteleProgress, 'change', (latest) => setClienteleValue(latest));
  const clienteleFadeOpacity = useTransform(globalScrollYProgress, [0.84, 0.86], [1, 0]);
  const [clienteleFadeValue, setClienteleFadeValue] = useState(1);
  useMotionValueEvent(clienteleFadeOpacity, 'change', (latest) => setClienteleFadeValue(latest));

  // 11 · Word on the Street - CRT Poker Hand (0.84 -> 0.91)
  const wordStreetProgress = useTransform(globalScrollYProgress, [0.84, 0.895], [0, 1]);
  const [wordStreetValue, setWordStreetValue] = useState(0);
  useMotionValueEvent(wordStreetProgress, 'change', (latest) => setWordStreetValue(latest));
  const wordStreetFadeOpacity = useTransform(globalScrollYProgress, [0.895, 0.915], [1, 0]);
  const [wordStreetFadeValue, setWordStreetFadeValue] = useState(1);
  useMotionValueEvent(wordStreetFadeOpacity, 'change', (latest) => setWordStreetFadeValue(latest));

  // 12 · Ask the Machine - macOS TUI Terminal (0.895 -> 0.962)
  const faqProgress = useTransform(globalScrollYProgress, [0.895, 0.942], [0, 1]);
  const [faqValue, setFaqValue] = useState(0);
  useMotionValueEvent(faqProgress, 'change', (latest) => setFaqValue(latest));
  const faqFadeOpacity = useTransform(globalScrollYProgress, [0.948, 0.962], [1, 0]);
  const [faqFadeValue, setFaqFadeValue] = useState(1);
  useMotionValueEvent(faqFadeOpacity, 'change', (latest) => setFaqFadeValue(latest));

  // 13 · Contact Footer (0.954 -> 1.00)
  const contactProgress = useTransform(globalScrollYProgress, [0.954, 0.986], [0, 1]);
  const [contactValue, setContactValue] = useState(0);
  useMotionValueEvent(contactProgress, 'change', (latest) => setContactValue(latest));

  // Scroll Counter state for mouse-following loader (resets 0 -> 100 within each active section)
  const [counterState, setCounterState] = useState<{ isVisible: boolean; value: number; label: string }>({
    isVisible: true,
    value: 0,
    label: 'HERO',
  });

  useMotionValueEvent(globalScrollYProgress, 'change', (latest) => {
    const sections: { label: string; start: number; end: number }[] = [
      { label: 'HERO', start: 0.0, end: 0.085 },
      { label: 'STUDIO', start: 0.085, end: 0.185 },
      { label: 'PILLARS', start: 0.185, end: 0.28 },
      { label: 'WHY US', start: 0.28, end: 0.365 },
      { label: 'DIAGNOSIS', start: 0.365, end: 0.448 },
      { label: 'WORK WITH US', start: 0.448, end: 0.528 },
      { label: 'SESSION', start: 0.528, end: 0.598 },
      { label: 'WORKS', start: 0.598, end: 0.72 },
      { label: 'MANIFESTO', start: 0.72, end: 0.79 },
      { label: 'CLIENTS', start: 0.79, end: 0.845 },
      { label: 'TESTIMONIALS', start: 0.845, end: 0.898 },
      { label: 'FAQS', start: 0.898, end: 0.95 },
      { label: 'CONTACT', start: 0.95, end: 1.0 },
    ];
    const active =
      sections.find((s) => latest >= s.start && latest < s.end) ??
      sections[sections.length - 1];
    const span = Math.max(0.001, active.end - active.start);
    const sectionPct = Math.min(100, Math.max(0, ((latest - active.start) / span) * 100));
    setCounterState({ isVisible: true, value: sectionPct, label: active.label });
  });

  // Listen for scene jump events from buttons/footer links — silky quintic RAF scroll
  useEffect(() => {
    let rafId = 0;
    const cancelAnim = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleScrollTo = (e: Event) => {
      const targetProgress = (e as CustomEvent<number>).detail;
      if (typeof targetProgress === 'number' && containerRef.current) {
        cancelAnim();
        const containerHeight = containerRef.current.scrollHeight - window.innerHeight;
        const startY = window.scrollY || window.pageYOffset;
        const targetY = Math.max(0, Math.min(containerHeight, targetProgress * containerHeight));
        const delta = targetY - startY;
        if (Math.abs(delta) < 2) {
          window.scrollTo(0, targetY);
          return;
        }
        const duration = Math.min(1150, Math.max(520, 460 + Math.abs(delta) * 0.032));
        const startTime = performance.now();
        const easeInOutCubic = (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const step = (now: number) => {
          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / duration);
          window.scrollTo(0, startY + delta * easeInOutCubic(progress));
          if (progress < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            rafId = 0;
          }
        };
        rafId = requestAnimationFrame(step);
      }
    };

    window.addEventListener('vryks:scrollTo', handleScrollTo);
    window.addEventListener('wheel', cancelAnim, { passive: true });
    window.addEventListener('touchstart', cancelAnim, { passive: true });
    return () => {
      cancelAnim();
      window.removeEventListener('vryks:scrollTo', handleScrollTo);
      window.removeEventListener('wheel', cancelAnim);
      window.removeEventListener('touchstart', cancelAnim);
    };
  }, []);

  // Keyboard navigation shortcuts: Ctrl+1..6 or Cmd+1..6
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        const keyMap: Record<string, number> = {
          '1': 0.14,  // Enter Studio
          '2': 0.24,  // Four Pillars
          '3': 0.355, // Why Choose Us
          '4': 0.585, // Working Session
          '5': 0.775, // Our Manifesto
          '6': 0.99,  // Contact Footer
        };
        if (keyMap[e.key] !== undefined) {
          e.preventDefault();
          const targetProgress = keyMap[e.key];
          if (containerRef.current) {
            const containerHeight = containerRef.current.scrollHeight - window.innerHeight;
            const targetScrollY = targetProgress * containerHeight;
            window.scrollTo({
              top: targetScrollY,
              behavior: 'smooth',
            });
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ambient Background Audio Controller + Dynamic Notch Track State
  const TRACKS = [
    { title: 'Refraction Ambient', subtitle: 'VRYKS Studio · Original Mix', duration: 204, cover: '/hero-bg.webp' },
    { title: 'Obsidian Pulse', subtitle: 'VRYKS Sound · Late Session', duration: 186, cover: '/enter_door.webp' },
    { title: 'Nocturne 04', subtitle: 'VRYKS Atelier · 432Hz Tape', duration: 228, cover: '/founder-attention.webp' },
  ];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(TRACKS[0].duration);
  const [islandTab, setIslandTab] = useState<'nudge' | 'services'>('nudge');
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
  const closeIslandTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const openIslandSmooth = () => {
    if (closeIslandTimerRef.current) {
      window.clearTimeout(closeIslandTimerRef.current);
      closeIslandTimerRef.current = null;
    }
    setIsIslandOpen(true);
  };

  const scheduleCloseIsland = () => {
    if (closeIslandTimerRef.current) window.clearTimeout(closeIslandTimerRef.current);
    closeIslandTimerRef.current = window.setTimeout(() => {
      setIsIslandOpen(false);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeIslandTimerRef.current) window.clearTimeout(closeIslandTimerRef.current);
    };
  }, []);

  const formatAudioTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.volume = 0.55;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.warn('Audio playback waiting for user permission:', err);
      });
    }
  };

  const switchTrack = (dir: -1 | 1) => {
    const nextIdx = (trackIndex + dir + TRACKS.length) % TRACKS.length;
    setTrackIndex(nextIdx);
    setAudioCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  const seekAudio = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    const total = audioRef.current?.duration && isFinite(audioRef.current.duration)
      ? audioRef.current.duration
      : TRACKS[trackIndex].duration;
    const nextTime = clamped * total;
    setAudioCurrentTime(nextTime);
    if (audioRef.current && audioRef.current.readyState >= 1) {
      audioRef.current.currentTime = nextTime;
    }
  };

  // ─── STAGE 1 (0 -> 0.18): Vryks docking scale and position
  const scale = useTransform(scrollYProgress, [0, 0.18], [1, isMobile ? 0.24 : 0.16]);
  const x = useTransform(scrollYProgress, [0, 0.18], [
    'calc(50vw + -50% + 0px)',
    isMobile ? 'calc(0vw + 0% + 16px)' : 'calc(0vw + 0% + 40px)'
  ]);
  const y = useTransform(scrollYProgress, [0, 0.18], [
    'calc(50vh + -50% + 0px)',
    isMobile ? 'calc(0vh + -50% + 26px)' : 'calc(0vh + -50% + 32px)'
  ]);

  // Navbar shows up as docking completes
  const navOpacity = useTransform(scrollYProgress, [0.12, 0.18], [0, 1]);
  const navY = useTransform(scrollYProgress, [0.12, 0.18], [-20, 0]);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isDocked, setIsDocked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [isIslandOpen, setIsIslandOpen] = useState(false);

  // Zero-rerender dynamic brightness pulse for Hero background
  const heroImgRef = useRef<HTMLImageElement>(null);
  const pulsePhaseRef = useRef(0);
  const pulseSpeedRef = useRef(0.25);
  const lastMousePosRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const handleMouseMove = (e: MouseEvent) => {
      if (lastMousePosRef.current) {
        const dx = e.clientX - lastMousePosRef.current.x;
        const dy = e.clientY - lastMousePosRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 18) {
          const heavyMoveFactor = Math.pow(dist - 18, 1.4) * 0.008;
          pulseSpeedRef.current = Math.min(3.5, pulseSpeedRef.current + heavyMoveFactor);
        }
      }
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const updatePulse = (now: number) => {
      animId = requestAnimationFrame(updatePulse);
      if (document.hidden || !heroImgRef.current || studioProgress.get() > 0.34) return;
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      pulseSpeedRef.current += (0.25 - pulseSpeedRef.current) * Math.min(1, dt * 1.8);
      pulsePhaseRef.current += pulseSpeedRef.current * dt * 1.2;
      const b = 0.90 + Math.sin(pulsePhaseRef.current) * 0.10;
      heroImgRef.current.style.filter = `contrast(1.04) brightness(${b.toFixed(3)})`;
    };

    animId = requestAnimationFrame(updatePulse);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [studioProgress]);

  // Ensure page reload always starts at the initial scene (scroll position 0,0)
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setIsScrolled(latest > 0.05);
    setIsDocked(latest >= 0.18);
  });



  // Initial stage 1 background fade: initial_bg.png fades out as scroll starts (0 -> 0.08)
  const initialBgOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const heroBgOpacity = useTransform(scrollYProgress, [0.03, 0.12], [0, 1]);
  // Hero Background transform: slide left and fade out completely early in studioProgress (0.0 -> 0.28)
  const heroBgFadeOut = useTransform(studioProgress, [0.0, 0.28], [1, 0]);

  const heroBgBlur = useTransform(studioProgress, (latest) => {
    const t = Math.min(1, Math.max(0, latest / 0.28));
    const easedT = Math.pow(t, 2.2);
    const blurPx = (easedT * 36).toFixed(1);
    return `blur(${blurPx}px)`;
  });

  const heroBgScale = useTransform(studioProgress, (latest) => {
    const t = Math.min(1, Math.max(0, latest / 0.28));
    const easedT = Math.sin((t * Math.PI) / 2);
    return 1.0 + easedT * 0.08;
  });

  const heroBgX = useTransform(studioProgress, [0.0, 0.28], ['0%', '-50%']);

  const combinedHeroBgOpacity = useTransform(
    [heroBgOpacity, heroBgFadeOut],
    ([opIn, opOut]) => (opIn as number) * (opOut as number)
  );


  // Apple-style fade out for WEB CREATIVES STRATEGY IDENTITY on scroll
  const initialWordsOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);
  const initialWordsY = useTransform(scrollYProgress, [0, 0.06], [0, -20]);

  // Headline reveal: appears centered (left 0%, top 38vh) at stage 1 -> moves left to left 0%, top 14vh
  const headerLeft = useTransform(scrollYProgress, [0.06, 0.21, 0.47, 0.73], ['50%', '0%', '0%', '0%']);
  const headerTop = useTransform(scrollYProgress, [0.06, 0.21, 0.47, 0.73], ['36vh', 'calc(14vh - 20px)', 'calc(14vh - 20px)', 'calc(14vh - 20px)']);
  const headerWidth = useTransform(scrollYProgress, [0.06, 0.21, 0.47, 0.73], [
    'min(750px, calc(100vw - 2.2rem))',
    'min(750px, calc(100vw - 2.2rem))',
    'min(750px, calc(100vw - 2.2rem))',
    'min(750px, calc(100vw - 2.2rem))'
  ]);
  const headerScale = useTransform(scrollYProgress, [0.06, 0.21, 0.47, 0.73], [1.0, 1.0, 1.0, 1.0]);
  const contentOpacity = useTransform(scrollYProgress, [0.06, 0.16], [0, 1]);

  // Sub-header & Side Nav reveal together in 1 scroll phase (0.21 -> 0.47)
  const subOpacity = useTransform(scrollYProgress, [0.21, 0.47], [0, 1]);
  const subWidth = useTransform(scrollYProgress, [0.21, 0.47], [
    'min(560px, calc(100vw - 2.2rem))',
    'min(560px, calc(100vw - 2.2rem))'
  ]);
  const subScale = useTransform(scrollYProgress, [0.21, 0.47], [1.0, 1.0]);
  const subColor = useTransform(scrollYProgress, [0.47, 0.73], ['rgba(245, 245, 240, 0.95)', 'rgba(245, 245, 240, 0.55)']);
  const subSpanColor = useTransform(scrollYProgress, [0.47, 0.73], ['rgba(245, 245, 240, 0.75)', 'rgba(245, 245, 240, 0.35)']);

  // Word-by-word scroll-linked reveal variables for the header
  const word0_opacity = useTransform(scrollYProgress, [0.06, 0.10], [0, 1]);
  const word0_y = useTransform(scrollYProgress, [0.06, 0.10], [15, 0]);

  const word1_opacity = useTransform(scrollYProgress, [0.07, 0.11], [0, 1]);
  const word1_y = useTransform(scrollYProgress, [0.07, 0.11], [15, 0]);

  const word2_opacity = useTransform(scrollYProgress, [0.08, 0.12], [0, 1]);
  const word2_y = useTransform(scrollYProgress, [0.08, 0.12], [15, 0]);

  const word3_opacity = useTransform(scrollYProgress, [0.09, 0.13], [0, 1]);
  const word3_y = useTransform(scrollYProgress, [0.09, 0.13], [15, 0]);

  const word4_opacity = useTransform(scrollYProgress, [0.10, 0.14], [0, 1]);
  const word4_y = useTransform(scrollYProgress, [0.10, 0.14], [15, 0]);

  const word5_opacity = useTransform(scrollYProgress, [0.11, 0.15], [0, 1]);
  const word5_y = useTransform(scrollYProgress, [0.11, 0.15], [15, 0]);

  const word6_opacity = useTransform(scrollYProgress, [0.12, 0.16], [0, 1]); // FILM
  const word6_y = useTransform(scrollYProgress, [0.12, 0.16], [15, 0]);

  const word7_opacity = useTransform(scrollYProgress, [0.13, 0.17], [0, 1]); // /
  const word7_y = useTransform(scrollYProgress, [0.13, 0.17], [15, 0]);

  const word8_opacity = useTransform(scrollYProgress, [0.14, 0.18], [0, 1]);
  const word8_y = useTransform(scrollYProgress, [0.14, 0.18], [15, 0]);

  const word9_opacity = useTransform(scrollYProgress, [0.15, 0.19], [0, 1]);
  const word9_y = useTransform(scrollYProgress, [0.15, 0.19], [15, 0]);

  const word10_opacity = useTransform(scrollYProgress, [0.16, 0.20], [0, 1]);
  const word10_y = useTransform(scrollYProgress, [0.16, 0.20], [15, 0]);

  const word11_opacity = useTransform(scrollYProgress, [0.17, 0.21], [0, 1]);
  const word11_y = useTransform(scrollYProgress, [0.17, 0.21], [15, 0]);

  const wordTransforms = [
    { opacity: word0_opacity, y: word0_y },
    { opacity: word1_opacity, y: word1_y },
    { opacity: word2_opacity, y: word2_y },
    { opacity: word3_opacity, y: word3_y },
    { opacity: word4_opacity, y: word4_y },
    { opacity: word5_opacity, y: word5_y },
    { opacity: word6_opacity, y: word6_y },
    { opacity: word7_opacity, y: word7_y },
    { opacity: word8_opacity, y: word8_y },
    { opacity: word9_opacity, y: word9_y },
    { opacity: word10_opacity, y: word10_y },
    { opacity: word11_opacity, y: word11_y },
  ];

  // Camera lens focus simulation for word "FILM"
  const filmBlur = useTransform(scrollYProgress, [0.06, 0.12, 0.18], ['blur(12px)', 'blur(8px)', 'blur(0px)']);

  // CTAs reveal right after sub-heading (0.47 -> 0.73)
  const extraUiOpacity = useTransform(scrollYProgress, [0.47, 0.73], [0, 1]);
  const ctaPointerEvents = useTransform(scrollYProgress, (latest) => latest > 0.60 ? 'auto' : 'none');

  return (
    <>
      <div ref={containerRef} style={{ background: '#050505', minHeight: '3400vh', position: 'relative' }}>
        <div id="grain-overlay" aria-hidden="true" />
        {/* Sticky Viewport Container */}
      <div 
        style={{ 
          position: 'sticky', 
          top: 0, 
          height: '100vh', 
          overflow: 'hidden'
        }}
      >
        {/* 1A. Interactive 3D Glass Prism & Spectral Light Refraction Scene (Inspired by vgpu.sh) */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 4,
            pointerEvents: 'none',
            overflow: 'hidden',
            opacity: initialBgOpacity,
          }}
        >
          {/* Real-time 3D Glass Prism + Interactive Light Beam + Spectral Rainbow */}
          <PrismHeroScene active={!isScrolled} />

          {/* Subtle edge vignette that leaves center glass prism & rainbow crisp */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at 50% 50%, transparent 56%, rgba(5,5,8,0.52) 100%), linear-gradient(to bottom, rgba(4,4,7,0.18) 0%, transparent 25%, transparent 78%, #050505 100%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        {/* 1B. Hero Background Image (ref statue w/ cyan eye laser + HUD callout annotations) */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 5,
            pointerEvents: 'none',
            overflow: 'hidden',
            opacity: combinedHeroBgOpacity,
            filter: heroBgBlur,
            scale: heroBgScale,
            x: heroBgX,
          }}
        >
          {/* Coordinate-locked 16:9 wrapper on desktop for crisp sculpture framing */}
          <div
            className="vryks-stage-cover"
            style={{
              height: isMobile ? '100%' : undefined,
              width: isMobile ? '100%' : undefined,
              aspectRatio: isMobile ? 'auto' : '16 / 9',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <img
              ref={heroImgRef}
              src="/hero-bg.webp"
              alt="Hero Background"
              decoding="async"
              fetchPriority="high"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: isMobile ? '62% center' : 'center',
                filter: 'contrast(1.04) brightness(0.92)',
                display: 'block',
              }}
            />
          </div>

          {/* Viewport-safe HUD Callout Overlay (always fits 100% inside 1440px+ without edge clipping) */}
          {!isMobile && (
            <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
              <svg
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
              >
                {/* Callout 03 leader line -> cyan light ray */}
                <polyline
                  points="702,196 810,118 892,118"
                  fill="none"
                  stroke="rgba(226, 232, 240, 0.72)"
                  strokeWidth="1.2"
                />
                <circle cx="702" cy="196" r="7" fill="none" stroke="rgba(186, 230, 253, 0.85)" strokeWidth="1" />
                <circle cx="702" cy="196" r="2.8" fill="#eaff00" />

                {/* Callout 01 leader line -> right edge of visor eye beam */}
                <polyline
                  points="1084,322 1172,258 1252,258"
                  fill="none"
                  stroke="rgba(226, 232, 240, 0.72)"
                  strokeWidth="1.2"
                />
                <circle cx="1084" cy="322" r="6" fill="none" stroke="rgba(125, 211, 252, 0.85)" strokeWidth="1" />
                <circle cx="1084" cy="322" r="2.5" fill="#eaff00" />
              </svg>

              {/* 03 · SELLS LIKE A SYSTEM */}
              <div style={{ position: 'absolute', left: '62.5%', top: '10.6%', textAlign: 'left', color: '#f8fafc' }}>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', letterSpacing: '0.14em', color: 'rgba(226,232,240,0.82)' }}>03</div>
                <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 'clamp(11px, 0.92vw, 13px)', letterSpacing: '0.07em', lineHeight: 1.2 }}>
                  SELLS LIKE A SYSTEM
                </div>
                <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10.5px', color: 'rgba(226,232,240,0.74)', lineHeight: 1.38, marginTop: '2px' }}>
                  Funnels · Web · Ads<br />Automation
                </div>
              </div>

              {/* 01 · LOOKS LIKE CINEMA */}
              <div style={{ position: 'absolute', right: '2.4%', top: '26.4%', textAlign: 'left', color: '#f8fafc', maxWidth: '175px' }}>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', letterSpacing: '0.14em', color: 'rgba(226,232,240,0.82)' }}>01</div>
                <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 'clamp(11px, 0.92vw, 13px)', letterSpacing: '0.07em', lineHeight: 1.2 }}>
                  LOOKS LIKE CINEMA
                </div>
                <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10.5px', color: 'rgba(226,232,240,0.74)', lineHeight: 1.38, marginTop: '2px' }}>
                  Identity · Film · Motion<br />Art direction
                </div>
              </div>

              {/* 02 · SPEAKS LIKE STRATEGY (Dark Ink Over Lime Glow) */}
              <div style={{ position: 'absolute', right: '2.4%', bottom: '12.5vh', textAlign: 'right', color: '#081003' }}>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '9px', letterSpacing: '0.14em', opacity: 0.78 }}>02</div>
                <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 800, fontSize: 'clamp(11px, 0.92vw, 13px)', letterSpacing: '0.06em', lineHeight: 1.2 }}>
                  SPEAKS LIKE STRATEGY
                </div>
                <div style={{ fontFamily: '"Inter", sans-serif', fontSize: '10.5px', fontWeight: 500, opacity: 0.84, lineHeight: 1.38, marginTop: '2px' }}>
                  Positioning · Messaging<br />Content
                </div>
              </div>
            </div>
          )}
          {/* Subtle CRT Scanlines on Positioning Brands Hero Background */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 1px, transparent 1px, transparent 3px)',
              opacity: 0.65,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `
                radial-gradient(ellipse at 25% 45%, rgba(5,5,5,0.22) 0%, rgba(5,5,5,0.08) 65%, rgba(5,5,5,0.42) 100%),
                linear-gradient(to bottom, rgba(5,5,5,0.14) 0%, transparent 40%, rgba(5,5,5,0.44) 88%, #050505 100%)
              `,
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        {/* 4. The Animated "VRYKS" Text (Stage 1 scroll tracking - moved outside wrapper so it stays in navbar) */}
        <motion.div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={() => {
            if (isDocked) {
              window.location.href = '/';
            }
          }}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            x,
            y,
            scale,
            transformOrigin: 'left center',
            zIndex: 100,
            cursor: isDocked ? 'pointer' : 'default',
            pointerEvents: isDocked ? 'auto' : 'none',
          }}
        >
          {/* Entrance Animation */}
          <motion.div
            initial={{ opacity: 0, y: 100, rotateX: 45, filter: 'blur(20px)' }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
            style={{ perspective: '1000px', position: 'relative' }}
          >
            <div style={{ position: 'relative', width: 'clamp(320px, 48vw, 650px)', display: 'flex', justifyContent: 'center', textAlign: 'center' }}>
              <h1
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Gazpacho, serif',
                  fontWeight: 900,
                  fontSize: 'clamp(5rem, 13vw, 11rem)',
                  lineHeight: 0.88,
                  letterSpacing: '-0.05em',
                  color: '#ffffff',
                  margin: 0,
                  padding: '0 0.1em 0.1em 0.1em',
                  textShadow: '0 12px 40px rgba(0, 0, 0, 0.75), 0 0 60px rgba(255, 255, 255, 0.15)',
                  userSelect: 'none',
                }}
              >
                <img
                  src="/v-icon.png"
                  alt="V"
                  draggable={false}
                  style={{
                    width: '0.88em',
                    height: '0.88em',
                    objectFit: 'contain',
                    marginRight: '-0.105em',
                    transform: 'translateY(0.06em)',
                    filter: 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.65))',
                  }}
                />
                <span>ryks</span>
              </h1>
            </div>

            {/* Apple-style fade animated discipline words with custom typography */}
            <motion.div
              style={{
                opacity: initialWordsOpacity,
                y: initialWordsY,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'clamp(0.45rem, 2.2vw, 1.2rem)',
                marginTop: '1.2rem',
                padding: '0 0.75rem',
                color: 'rgba(245, 245, 240, 0.85)',
              }}
            >
              {[
                { word: 'WEB', font: '"Space Grotesk", sans-serif', weight: 600, style: 'normal', letterSpacing: '0.22em', size: '1.0em' },
                { word: 'CREATIVES', font: 'Scholar, "Playfair Display", Georgia, serif', weight: 400, style: 'italic', letterSpacing: '0.12em', size: '1.18em' },
                { word: 'STRATEGY', font: '"Apple Garamond", "EB Garamond", Georgia, serif', weight: 400, style: 'italic', letterSpacing: '0.14em', size: '1.15em' },
                { word: 'IDENTITY', font: '"Bebas Neue Local", "Bebas Neue", sans-serif', weight: 400, style: 'normal', letterSpacing: '0.18em', size: '1.25em' },
              ].map((item, idx) => (
                <div 
                  key={item.word} 
                  style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '1.2rem',
                    pointerEvents: 'none'
                  }}
                >
                  <SplittingText
                    text={item.word}
                    type="words"
                    delay={1000 + idx * 240}
                    motionVariants={{
                      initial: { y: 14, x: 0, filter: 'blur(8px)', opacity: 0 },
                      animate: { y: 0, x: 0, filter: 'blur(0px)', opacity: 1 },
                      transition: { duration: 1.3, ease: [0.16, 1, 0.3, 1] }
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      fontFamily: item.font,
                      fontWeight: item.weight,
                      fontStyle: item.style,
                      fontSize: `clamp(11px, 1.2vw, ${item.size})`,
                      letterSpacing: item.letterSpacing,
                      textTransform: 'uppercase',
                    }}
                  />
                  {idx < 3 && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 0.6, scale: 1 }}
                      transition={{ delay: 1.0 + idx * 0.24 + 0.3, duration: 0.6 }}
                      style={{ color: '#eaff00', fontSize: '0.8em', fontStyle: 'normal' }}
                    >
                      •
                    </motion.span>
                  )}
                </div>
              ))}
            </motion.div>
            {/* Elegant Tooltip overlay */}
            <AnimatePresence>
              {isHovered && !isDocked && (
                <motion.div
                  initial={{ opacity: 0, y: 10, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: 10, x: '-50%' }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    bottom: '-40px',
                    left: '50%',
                    fontFamily: 'Space Mono, monospace',
                    fontSize: '11px',
                    color: '#eaff00',
                    letterSpacing: '0.12em',
                    pointerEvents: 'none',
                    background: 'transparent',
                    border: 'none',
                    padding: '6px 0px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    boxShadow: 'none',
                  }}
                >
                  [ Scroll down ]
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* --- START HERO CONTENT WRAPPER --- */}
        <motion.div style={{ opacity: heroContentOpacity, position: 'absolute', inset: 0, zIndex: 10, pointerEvents: useTransform(scrollYProgress, (latest) => latest < 0.95 ? 'auto' : 'none') }}>
          
        {/* 2. Technical Grid Overlay (reveals in Stage 6) */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
            pointerEvents: 'none',
            backgroundImage: `
              linear-gradient(rgba(245,245,240,0.015) 1px, transparent 1px),
              linear-gradient(90deg, rgba(245,245,240,0.015) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            maskImage: 'radial-gradient(ellipse at center, transparent 30%, black 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 30%, black 80%)',
            opacity: extraUiOpacity,
          }}
        />

        {/* Procedural Geometry Field removed */}

        {/* 5. Left-aligned morphing text container (Headline + Sub description) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '0 clamp(1.1rem, 3.5vw, 2.5rem)',
            pointerEvents: 'none',
            zIndex: 50,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100vh',
            }}
          >
            {/* Eyebrow label (Stage 6) */}


            {/* Combined Flow Container for Headline, Sub-heading, and CTAs with exact gaps */}
            <motion.div
              style={{
                position: 'absolute',
                left: headerLeft,
                top: headerTop,
                marginTop: '45px',
                width: headerWidth,
                scale: headerScale,
                transformOrigin: 'top left',
                opacity: contentOpacity,
                pointerEvents: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '25px',
              }}
            >
              {/* Header (Headline) */}
              <div
                onMouseEnter={() => setIsHeaderHovered(true)}
                onMouseLeave={() => setIsHeaderHovered(false)}
                style={{
                  position: 'relative',
                  display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', rowGap: '0.05em',
                  fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700,
                  fontSize: 'clamp(2.1rem, 4.8vw, 5.8rem)', letterSpacing: '-0.04em',
                  lineHeight: 0.95, color: '#f5f5f0',
                }}
              >
                <HeaderHoverContext.Provider value={isHeaderHovered}>
                  {[
                  { word: 'Positioning', font: 'bebas', style: {} },
                  { word: 'brands', font: 'bebas', style: {} },
                  { word: 'to', font: 'bebas', style: {} },
                  { word: 'look', font: 'bebas', style: {} },
                  { word: 'like', font: 'bebas', style: { color: 'rgba(245,245,240,0.65)' } },
                  { word: 'a', font: 'garamond', style: { color: '#eaff00', fontStyle: 'italic' } },
                  { word: 'FILM', font: 'garamond', style: { color: '#eaff00', fontStyle: 'italic' } },
                  { word: 'and', font: 'bebas', style: { color: 'rgba(245,245,240,0.65)' } },
                  { word: 'sell', font: 'bebas', style: {} },
                  { word: 'like', font: 'bebas', style: {} },
                  { word: 'a', font: 'bebas', style: { color: 'rgba(245,245,240,0.65)' } },
                  { word: 'FUNNEL', font: 'bebas', style: {} },
                ].map((item, i) => {
                  const isFilm = item.word.toLowerCase() === 'film';
                  const isFunnel = item.word.toLowerCase().startsWith('funnel');
                  
                  // Determine font styling based on the segment
                  let fontStyle = {};
                  if (item.font === 'scholar') {
                    fontStyle = { fontFamily: 'Scholar, "Playfair Display", Georgia, serif', fontWeight: 400, letterSpacing: '0.05em' };
                  } else if (item.font === 'garamond') {
                    fontStyle = { fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif', fontWeight: 400, letterSpacing: '0.02em' };
                  } else if (item.font === 'bebas') {
                    if (isFunnel) {
                      fontStyle = { fontFamily: '"Bebas Neue Local", "Bebas Neue", sans-serif', fontWeight: 400, letterSpacing: '0.04em' };
                    } else {
                      fontStyle = { fontFamily: '"Lil Grotesk", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' };
                    }
                  }

                  return (
                    <motion.span
                      key={i}
                      style={{
                        display: 'inline-block',
                        opacity: wordTransforms[i].opacity,
                        y: wordTransforms[i].y,
                        position: 'relative',
                        ...fontStyle,
                        ...item.style,
                        ...(isFilm ? { filter: filmBlur } : {}),
                        ...(isFilm || isFunnel ? { padding: '0 8px' } : {})
                      }}
                    >
                      {isFilm ? (
                        <span style={{ position: 'relative', display: 'inline-block' }}>
                          {item.word}
                          {/* Glowing crop-brackets for focus */}
                          <motion.div
                            initial={{ opacity: 0, scale: 1.5 }}
                            animate={{
                              opacity: isHeaderHovered ? 1 : 0,
                              scale: isHeaderHovered ? 1.0 : 1.5
                            }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            style={{
                              position: 'absolute',
                              inset: '-4px -8px',
                              pointerEvents: 'none'
                            }}
                          >
                            {/* Top-Left Corner */}
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '6px', height: '6px', borderLeft: '2px solid #eaff00', borderTop: '2px solid #eaff00', filter: 'drop-shadow(0 0 2px #eaff00)' }} />
                            {/* Top-Right Corner */}
                            <div style={{ position: 'absolute', top: 0, right: 0, width: '6px', height: '6px', borderRight: '2px solid #eaff00', borderTop: '2px solid #eaff00', filter: 'drop-shadow(0 0 2px #eaff00)' }} />
                            {/* Bottom-Left Corner */}
                            <div style={{ position: 'absolute', bottom: 0, left: 0, width: '6px', height: '6px', borderLeft: '2px solid #eaff00', borderBottom: '2px solid #eaff00', filter: 'drop-shadow(0 0 2px #eaff00)' }} />
                            {/* Bottom-Right Corner */}
                            <div style={{ position: 'absolute', bottom: 0, right: 0, width: '6px', height: '6px', borderRight: '2px solid #eaff00', borderBottom: '2px solid #eaff00', filter: 'drop-shadow(0 0 2px #eaff00)' }} />
                          </motion.div>
                        </span>
                      ) : isFunnel ? (
                        <Text3DFlip as="span" className="inline-flex" rotateDirection="top">
                          {item.word}
                        </Text3DFlip>
                      ) : (
                        item.word
                      )}
                    </motion.span>
                  )
                })}
                </HeaderHoverContext.Provider>
              </div>

              {/* Sub-header & CTAs inner wrapper with 15px gap */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {/* Sub-header (Paragraph description) - reveals on scroll */}
                <motion.div
                  style={{
                    width: subWidth,
                    scale: subScale,
                    transformOrigin: 'top left',
                    opacity: subOpacity,
                    pointerEvents: 'auto',
                  }}
                >
                  <motion.p
                    style={{
                      fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
                      fontWeight: 400,
                      fontSize: 'clamp(17px, 1.8vw, 22px)',
                      letterSpacing: '0.01em',
                      color: subColor,
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    VRYKS builds brands that look like cinema, communicate like
                    strategy, and sell like engineered systems.
                    <motion.span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.6em', marginTop: '1.0rem', color: subSpanColor }}>
                      <span style={{ fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif', fontStyle: 'italic', fontSize: '1.05em' }}>
                        One studio.
                      </span>
                      <span style={{ fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif', fontStyle: 'italic', fontSize: '1.20em' }}>
                        Every discipline.
                      </span>
                      <span style={{ fontFamily: '"Apple Garamond", "EB Garamond", Georgia, serif', fontStyle: 'italic', fontSize: '1.40em' }}>
                        Own your results.
                      </span>
                    </motion.span>
                  </motion.p>
                </motion.div>

                {/* CTAs (Stage 6) - 15px gap below sub-heading */}
                <motion.div
                  style={{
                    opacity: extraUiOpacity,
                    display: 'flex',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    pointerEvents: ctaPointerEvents,
                    perspective: '1000px',
                  }}
                >
              {/* Primary 3D Isometric Magnetic CTA Button (Restored Previous Hero Style) */}
              <motion.button
                type="button"
                onClick={() => jumpToScene(0.56)}
                onMouseEnter={() => setCursor('enter')}
                onMouseLeave={() => setCursor('explore')}
                whileHover={{
                  scale: 1.05,
                  y: -4,
                  rotateX: 10,
                  rotateY: -8,
                  rotateZ: 1.2,
                  boxShadow: '0 20px 40px rgba(234, 255, 0, 0.40), inset 0 2px 3px rgba(255,255,255,0.9), inset 0 -3px 6px rgba(0,0,0,0.35)',
                  borderColor: 'rgba(255, 255, 255, 1)',
                }}
                whileTap={{ scale: 0.96, y: 0, rotateX: 0, rotateY: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: '#050505',
                  background: 'linear-gradient(180deg, #f4ff5e 0%, #eaff00 60%, #b8d400 100%)',
                  border: '1.5px solid rgba(255, 255, 255, 0.85)',
                  padding: '13px 28px',
                  borderRadius: '50px',
                  cursor: 'pointer',
                  minWidth: '220px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 10px 25px rgba(234, 255, 0, 0.25), inset 0 1px 2px rgba(255,255,255,0.7), inset 0 -2px 4px rgba(0,0,0,0.25)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Dynamic Specular Shimmer Sweep on Hover */}
                <motion.span
                  initial={{ x: '-130%', opacity: 0 }}
                  whileHover={{ x: '170%', opacity: 0.8 }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.95), transparent)',
                    transform: 'skewX(-25deg)',
                    pointerEvents: 'none',
                  }}
                />
                <span style={{ position: 'relative', zIndex: 2 }}>VISUALISE YOUR JOURNEY</span>
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ position: 'relative', zIndex: 2, fontSize: '13px' }}
                >
                  ↗
                </motion.span>
              </motion.button>

              {/* Secondary Refined Frosted Glass Button */}
              <motion.button
                type="button"
                onClick={() => jumpToScene(0.56)}
                onMouseEnter={() => setCursor('hover')}
                onMouseLeave={() => setCursor('explore')}
                whileHover={{
                  scale: 1.03,
                  y: -2,
                  color: '#ffffff',
                  borderColor: 'rgba(255, 255, 255, 0.7)',
                  background: 'rgba(255, 255, 255, 0.08)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255,255,255,0.3)',
                }}
                whileTap={{ scale: 0.98, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '10.5px',
                  fontWeight: 500,
                  letterSpacing: '0.12em',
                  color: 'rgba(245, 245, 240, 0.85)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(245, 245, 240, 0.22)',
                  padding: '14px 26px',
                  borderRadius: '50px',
                  cursor: 'pointer',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                SECURE AN AUDIT
              </motion.button>
            </motion.div>
          </div>
        </motion.div>



            {/* Micro details label (Stage 6) */}
            <motion.div style={{ position: 'absolute', bottom: '4vh', right: '0%', opacity: extraUiOpacity, textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontSize: '8px',
                  letterSpacing: '0.2em',
                  color: 'rgba(245,245,240,0.18)',
                  lineHeight: 2.2,
                }}
              >
                <div>VRYKS / 001</div>
                <div>DIGITAL STUDIO</div>
                <div style={{ color: 'rgba(234, 255, 0,0.3)', marginTop: '4px' }}>SYSTEM ACTIVE</div>
              </div>
            </motion.div>
          </div>
        </div>
        </motion.div>
        {/* --- END HERO CONTENT WRAPPER --- */}

        {/* Mobile Hamburger Nav — visible only on mobile */}
        <MobileNav containerRef={containerRef} isPlaying={isPlaying} toggleAudio={toggleAudio} />

        {/* macOS Dynamic Notch Island Top Navbar (Desktop >= 1024px only so mobile never overlaps) */}
        <style>{`
          .vryks-desktop-notch { display: none !important; }
          @media (min-width: 1024px) {
            .vryks-desktop-notch { display: flex !important; }
          }
        `}</style>
        <motion.div
          className="vryks-desktop-notch"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '64px',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 2.5rem',
            zIndex: 90,
            opacity: navOpacity,
            y: navY,
            pointerEvents: 'none',
          }}
        >
          {/* Left slot: Year next to docked [V]ryks logo */}
          {/* Left Spacer matching Fixed Brand Logo */}
          <div style={{ position: 'relative', height: '100%', width: '140px', display: 'flex', alignItems: 'center' }} />

          {/* Centerpiece: Hardware-Flush Pure Black macOS Dynamic Notch (Nudge - Varela Round + Smooth Expand/Collapse) */}
          <div
            className="vryks-nudge-font"
            onMouseEnter={openIslandSmooth}
            onMouseLeave={scheduleCloseIsland}
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              pointerEvents: 'auto',
              zIndex: 100,
              display: 'flex',
              alignItems: 'flex-start',
              fontFamily: '"Varela Round", "Helvetica Neue", sans-serif',
            }}
          >
            {/* Left Concave Notch Bezel Ear */}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
              <path d="M16 0 L0 0 Q16 0 16 16 Z" fill="#000000" />
            </svg>

            <motion.div
              initial={false}
              animate={{
                width: isIslandOpen ? 860 : 880,
                borderBottomLeftRadius: isIslandOpen ? 26 : 18,
                borderBottomRightRadius: isIslandOpen ? 26 : 18,
              }}
              transition={{
                duration: 0.42,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                background: '#000000',
                maxWidth: 'calc(100vw - 320px)',
                borderBottom: isIslandOpen
                  ? '1px solid rgba(255, 255, 255, 0.14)'
                  : '1px solid rgba(255, 255, 255, 0.10)',
                borderTopLeftRadius: 0,
                borderTopRightRadius: 0,
                padding: isIslandOpen ? '10px 18px 14px' : '7px 14px 8px',
                boxShadow: isIslandOpen
                  ? '0 28px 64px rgba(0, 0, 0, 0.86), 0 6px 20px rgba(0, 0, 0, 0.55)'
                  : '0 12px 30px rgba(0, 0, 0, 0.72)',
                overflow: 'hidden',
                transition: 'padding 0.36s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.36s ease, border-color 0.28s ease',
              }}
            >
              {/* Notch Top Header Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  minHeight: '28px',
                }}
              >
                {/* Left Switcher: Mode Tabs + All In-Page Scene Links */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: isIslandOpen ? '4px' : '2px',
                    minWidth: 0,
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                  }}
                >
                  {isIslandOpen ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIslandTab('nudge')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: islandTab === 'nudge' ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                          border: 'none',
                          color: islandTab === 'nudge' ? '#ffffff' : 'rgba(255, 255, 255, 0.54)',
                          padding: '5px 10px',
                          borderRadius: '999px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <Layers size={12} color={islandTab === 'nudge' ? '#38bdf8' : 'currentColor'} />
                        <span>Nudge</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIslandTab('services')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: islandTab === 'services' ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                          border: 'none',
                          color: islandTab === 'services' ? '#ffffff' : 'rgba(255, 255, 255, 0.54)',
                          padding: '5px 10px',
                          borderRadius: '999px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                          transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <LayoutGrid size={12} color={islandTab === 'services' ? '#38bdf8' : 'currentColor'} />
                        <span>Services</span>
                      </button>

                      <span style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.12)', margin: '0 3px', flexShrink: 0 }} />
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIslandTab('services');
                        openIslandSmooth();
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: 'none',
                        color: '#ffffff',
                        padding: '4px 9px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        flexShrink: 0,
                        marginRight: '4px',
                        transition: 'background 0.25s ease',
                      }}
                    >
                      <span>Services</span>
                      <ChevronDown size={11} color="rgba(255,255,255,0.7)" />
                    </button>
                  )}

                  {/* Minimalist White Sans-Serif In-Page Links covering All Sections */}
                  {[
                    { title: 'Hero', key: 'HERO', progress: 0.0 },
                    { title: 'Studio', key: 'STUDIO', progress: 0.135 },
                    { title: 'Pillars', key: 'PILLARS', progress: 0.24 },
                    { title: 'Why Us', key: 'WHY US', progress: 0.335 },
                    { title: 'Problems', key: 'DIAGNOSIS', progress: 0.42 },
                    { title: 'Pricing', key: 'WORK WITH US', progress: 0.505 },
                    { title: 'Meet', key: 'SESSION', progress: 0.565 },
                    { title: 'Work', key: 'OUR WORKS', progress: 0.66 },
                    { title: 'Manifesto', key: 'MANIFESTO', progress: 0.76 },
                    { title: 'Clients', key: 'CLIENTELE', progress: 0.825 },
                    { title: 'Reviews', key: 'TESTIMONIALS', progress: 0.875 },
                    { title: 'FAQs', key: 'FAQ', progress: 0.925 },
                    { title: 'Contact', key: 'CONTACT', progress: 0.99 },
                  ].map((navItem) => {
                    const isSectionActive = counterState.label === navItem.key;
                    return (
                      <button
                        key={navItem.title}
                        type="button"
                        onClick={() => {
                          setIsIslandOpen(false);
                          jumpToScene(navItem.progress);
                        }}
                        onMouseEnter={(e) => {
                          setCursor('hover');
                          e.currentTarget.style.color = '#ffffff';
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          setCursor('explore');
                          e.currentTarget.style.color = isSectionActive ? '#ffffff' : 'rgba(255, 255, 255, 0.68)';
                          e.currentTarget.style.background = isSectionActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent';
                        }}
                        style={{
                          background: isSectionActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                          border: 'none',
                          borderRadius: '999px',
                          padding: '4px 6px',
                          fontSize: '11px',
                          fontWeight: isSectionActive ? 600 : 500,
                          letterSpacing: '-0.01em',
                          color: isSectionActive ? '#ffffff' : 'rgba(255, 255, 255, 0.68)',
                          cursor: 'pointer',
                          flexShrink: 0,
                          transition: 'color 0.22s ease, background 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        {navItem.title}
                      </button>
                    );
                  })}
                </div>

                {/* Right Notch Status: Integrated Live Date Only (no equalizer dots) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  {!isIslandOpen ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIslandTab('nudge');
                        openIslandSmooth();
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '3px 9px 3px 4px',
                        borderRadius: '999px',
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: 'none',
                        color: '#ffffff',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 500,
                        fontVariantNumeric: 'tabular-nums',
                        transition: 'background 0.22s ease',
                      }}
                    >
                      <img
                        src={TRACKS[trackIndex].cover}
                        alt=""
                        style={{ width: '18px', height: '18px', borderRadius: '5px', objectFit: 'cover' }}
                      />
                      <span style={{ color: 'rgba(255,255,255,0.92)' }}>
                        {isPlaying ? formatAudioTime(audioCurrentTime) : <NotchDatePillText />}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={toggleAudio}
                      title={isPlaying ? 'Pause studio audio' : 'Play studio audio'}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.07)',
                        border: 'none',
                        color: isPlaying ? '#38bdf8' : 'rgba(255, 255, 255, 0.78)',
                        cursor: 'pointer',
                        transition: 'background 0.22s ease, color 0.22s ease',
                      }}
                    >
                      <SlidersHorizontal size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* Smooth Accordion Drawer Body for Nudge & Services (zero layout snap on close!) */}
              <motion.div
                initial={false}
                animate={{
                  height: isIslandOpen ? 'auto' : 0,
                  opacity: isIslandOpen ? 1 : 0,
                }}
                transition={{
                  height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: isIslandOpen ? 0.28 : 0.18, ease: [0.22, 1, 0.36, 1] },
                }}
                style={{ overflow: 'hidden', willChange: 'height, opacity' }}
              >
                {islandTab === 'nudge' ? (
                  <div
                    style={{
                      marginTop: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'grid',
                      gridTemplateColumns: '1.25fr 1.15fr 0.62fr',
                      gap: '12px',
                      alignItems: 'stretch',
                    }}
                  >
                    {/* Col 1: Integrated Media Player */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '10px',
                        paddingRight: '10px',
                        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ position: 'relative', width: '62px', height: '62px', flexShrink: 0 }}>
                          <img
                            src={TRACKS[trackIndex].cover}
                            alt={TRACKS[trackIndex].title}
                            style={{
                              width: '100%',
                              height: '100%',
                              borderRadius: '14px',
                              objectFit: 'cover',
                              border: '1px solid rgba(255, 255, 255, 0.14)',
                            }}
                          />
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              right: '-4px',
                              bottom: '-4px',
                              width: '20px',
                              height: '20px',
                              borderRadius: '6px',
                              background: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)',
                              border: '1.5px solid #000000',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 10px rgba(0,0,0,0.6)',
                            }}
                          >
                            <Music2 size={11} color="#ffffff" />
                          </span>
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {TRACKS[trackIndex].title}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.56)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                            {TRACKS[trackIndex].subtitle}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '8px' }}>
                            <button
                              type="button"
                              onClick={() => switchTrack(-1)}
                              aria-label="Previous track"
                              style={{ background: 'transparent', border: 'none', padding: 0, color: 'rgba(255,255,255,0.78)', cursor: 'pointer', display: 'inline-flex' }}
                            >
                              <SkipBack size={14} fill="currentColor" />
                            </button>
                            <button
                              type="button"
                              onClick={toggleAudio}
                              aria-label={isPlaying ? 'Pause' : 'Play'}
                              style={{ background: 'transparent', border: 'none', padding: 0, color: '#ffffff', cursor: 'pointer', display: 'inline-flex' }}
                            >
                              {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => switchTrack(1)}
                              aria-label="Next track"
                              style={{ background: 'transparent', border: 'none', padding: 0, color: 'rgba(255,255,255,0.78)', cursor: 'pointer', display: 'inline-flex' }}
                            >
                              <SkipForward size={14} fill="currentColor" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontVariantNumeric: 'tabular-nums' }}>
                        <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.56)', minWidth: '28px' }}>
                          {formatAudioTime(audioCurrentTime)}
                        </span>
                        <div
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            seekAudio((e.clientX - rect.left) / rect.width);
                          }}
                          style={{
                            flex: 1,
                            height: '4px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.16)',
                            position: 'relative',
                            cursor: 'pointer',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, (audioCurrentTime / Math.max(1, audioDuration)) * 100)}%`,
                              height: '100%',
                              background: isPlaying ? '#ffffff' : 'rgba(255, 255, 255, 0.65)',
                              borderRadius: '999px',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.56)', minWidth: '28px', textAlign: 'right' }}>
                          {formatAudioTime(audioDuration)}
                        </span>
                      </div>
                    </div>

                    {/* Col 2: Live Calendar Strip + Stacked Studio Availability Pills */}
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                      <NotchCalendarPanel selectedDayOffset={selectedDayOffset} setSelectedDayOffset={setSelectedDayOffset} />

                      <button
                        type="button"
                        onClick={() => {
                          setIsIslandOpen(false);
                          jumpToScene(0.56);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '8px 12px',
                          borderRadius: '999px',
                          background: '#161619',
                          border: '1px solid rgba(255, 255, 255, 0.07)',
                          color: '#ffffff',
                          fontSize: '11.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.22s ease, border-color 0.22s ease',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                          <Clock size={12} color="#38bdf8" />
                          <span>
                            {selectedDayOffset === 0 ? 'Today · 15:00 Studio Audit' : 'Slot · 11:30 Strategy Call'}
                          </span>
                        </span>
                        <ArrowUpRight size={12} color="rgba(255,255,255,0.62)" />
                      </button>
                    </div>

                    {/* Col 3: Right Squircle Action Pod */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsIslandOpen(false);
                        jumpToScene(0.56);
                      }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        borderRadius: '20px',
                        background: '#161619',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#ffffff',
                        padding: '10px',
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'background 0.24s ease, border-color 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: 'rgba(255, 255, 255, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ArrowUpRight size={15} color="#38bdf8" />
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: 600 }}>Book Audit</span>
                      <span style={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.5)' }}>30 min · Live</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        gap: '8px',
                        marginBottom: '10px',
                      }}
                    >
                      {[
                        { name: 'Website', desc: 'Funnels, WebGL & high-converting sites', progress: 0.24 },
                        { name: 'Design', desc: 'UI/UX, systems & art direction', progress: 0.24 },
                        { name: 'Scripting', desc: 'Story architecture & brand voice', progress: 0.24 },
                        { name: 'Marketing', desc: 'Launch & performance creative', progress: 0.49 },
                        { name: 'Production', desc: 'Brand films, reels & campaign shoots', progress: 0.24 },
                        { name: 'Art Direction', desc: 'Identity worlds built to be remembered', progress: 0.76 },
                      ].map((svc) => (
                        <button
                          key={svc.name}
                          type="button"
                          onClick={() => {
                            setIsIslandOpen(false);
                            jumpToScene(svc.progress);
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '9px 12px',
                            borderRadius: '14px',
                            background: '#161619',
                            border: '1px solid rgba(255, 255, 255, 0.07)',
                            cursor: 'pointer',
                            transition: 'background 0.22s ease, border-color 0.22s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#1e2026';
                            e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.4)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#161619';
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.07)';
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#ffffff' }}>{svc.name}</span>
                            <ArrowUpRight size={13} color="#38bdf8" />
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.56)', lineHeight: 1.3 }}>
                            {svc.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '7px 12px',
                        borderRadius: '12px',
                        background: '#141417',
                        border: '1px solid rgba(255, 255, 255, 0.07)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                        <img
                          src={TRACKS[trackIndex].cover}
                          alt=""
                          style={{ width: '24px', height: '24px', borderRadius: '6px', objectFit: 'cover' }}
                        />
                        <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#ffffff' }}>
                          {TRACKS[trackIndex].title}
                        </span>
                        <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.52)', fontVariantNumeric: 'tabular-nums' }}>
                          {formatAudioTime(audioCurrentTime)} / {formatAudioTime(audioDuration)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={toggleAudio}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 12px',
                          borderRadius: '999px',
                          background: '#ffffff',
                          color: '#000000',
                          border: 'none',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>

            {/* Right Concave Notch Bezel Ear */}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
              <path d="M0 0 L16 0 Q0 0 0 16 Z" fill="#000000" />
            </svg>
          </div>

          {/* Right slot: Start a Project CTA (Double-Bezel Obsidian w/ White Highlight) */}
          <div style={{ display: 'flex', alignItems: 'center', pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={() => jumpToScene(0.56)}
              onMouseEnter={() => setCursor('enter')}
              onMouseLeave={() => setCursor('explore')}
              className="vryks-obsidian-lime-btn vryks-obsidian-lime-btn--white"
            >
              <span
                className="vryks-obsidian-lime-btn__core"
                style={{
                  fontFamily: '"Varela Round", "Inter", sans-serif',
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.01em',
                  padding: '6px 16px',
                }}
              >
                <span className="vryks-obsidian-lime-btn__text">Start a Project ↗</span>
              </span>
            </button>
          </div>
        </motion.div>

        {/* Ambient HTML5 Audio Element */}
        <audio
          ref={audioRef}
          src="/bg.mp3"
          loop
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (isFinite(d) && d > 0) setAudioDuration(d);
          }}
          onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
        />

        <EnterStudioOverlay studioProgress={studioProgress} />

        {/* ═══ FOUR PILLARS SECTION ═══ */}
        {pillarsValue > 0.01 && pillarsFadeValue > 0.01 && (
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 14,
              pointerEvents: pillarsValue > 0.08 && pillarsFadeValue > 0.2 ? 'auto' : 'none',
              opacity: pillarsFadeValue,
            }}
          >
            <FourPillarsPage scrollProgress={pillarsValue} />
          </motion.div>
        )}

        {/* ═══ WHY CHOOSE US SECTION ═══ */}
        {whyValue > 0.01 && whyFadeValue > 0.01 && (
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 15,
              pointerEvents: whyValue > 0.08 && whyFadeValue > 0.2 ? 'auto' : 'none',
              opacity: whyFadeValue,
            }}
          >
            <WhyChooseUsPage scrollProgress={whyValue} />
          </motion.div>
        )}

        {/* ═══ DIAGNOSIS SECTION ═══ */}
        {diagnosisValue > 0.01 && diagnosisFadeValue > 0.01 && (
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 16,
              pointerEvents: diagnosisValue > 0.08 && diagnosisFadeValue > 0.2 ? 'auto' : 'none',
              opacity: diagnosisFadeValue,
            }}
          >
            <DiagnosisPage scrollProgress={diagnosisValue} />
          </motion.div>
        )}

        {/* ═══ PROPOSITION SECTION ═══ */}
        {propositionValue > 0.01 && propFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 17,
              pointerEvents: propositionValue > 0.08 && propFadeValue > 0.2 ? 'auto' : 'none',
              opacity: propFadeValue,
            }}
          >
            <PropositionPage scrollProgress={propositionValue} />
          </div>
        )}

        {/* ═══ 07 · WORKING SESSION (GOOGLE MEET) ═══ */}
        {workingValue > 0.01 && workingFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 18,
              pointerEvents: workingValue > 0.08 && workingFadeValue > 0.2 ? 'auto' : 'none',
              opacity: workingFadeValue,
            }}
          >
            <WorkingSessionSection scrollProgress={workingValue} />
          </div>
        )}

        {/* ═══ 08 · SELECTED WORKS (WALKING CORRIDOR) ═══ */}
        {worksValue > 0.01 && worksFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 19,
              pointerEvents: worksValue > 0.08 && worksFadeValue > 0.2 ? 'auto' : 'none',
              opacity: worksFadeValue,
            }}
          >
            <SelectedWorksSection scrollProgress={worksValue} />
          </div>
        )}

        {/* ═══ 09 · OUR MANIFESTO (WORD BY WORD) ═══ */}
        {manifestoValue > 0.01 && manifestoFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              pointerEvents: manifestoValue > 0.08 && manifestoFadeValue > 0.2 ? 'auto' : 'none',
              opacity: manifestoFadeValue,
            }}
          >
            <ManifestoSection scrollProgress={manifestoValue} />
          </div>
        )}

        {/* ═══ 10 · CLIENTELE (STAGE LED BOARD) ═══ */}
        {clienteleValue > 0.01 && clienteleFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 21,
              pointerEvents: clienteleValue > 0.08 && clienteleFadeValue > 0.2 ? 'auto' : 'none',
              opacity: clienteleFadeValue,
            }}
          >
            <ClienteleSection scrollProgress={clienteleValue} />
          </div>
        )}

        {/* ═══ 11 · WORD ON THE STREET (CRT POKER HAND) ═══ */}
        {wordStreetValue > 0.01 && wordStreetFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 22,
              pointerEvents: wordStreetValue > 0.08 && wordStreetFadeValue > 0.2 ? 'auto' : 'none',
              opacity: wordStreetFadeValue,
            }}
          >
            <WordOnTheStreetSection scrollProgress={wordStreetValue} />
          </div>
        )}

        {/* ═══ 12 · ASK THE MACHINE (MACOS TUI TERMINAL) ═══ */}
        {faqValue > 0.01 && faqFadeValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 23,
              pointerEvents: faqValue > 0.08 && faqFadeValue > 0.2 ? 'auto' : 'none',
              opacity: faqFadeValue,
            }}
          >
            <FaqTerminalSection scrollProgress={faqValue} />
          </div>
        )}

        {/* ═══ 13 · CONTACT FOOTER ═══ */}
        {contactValue > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 24,
              pointerEvents: contactValue > 0.08 ? 'auto' : 'none',
            }}
          >
            <ContactFooterSection scrollProgress={contactValue} />
          </div>
        )}

      </div>
    </div>
    <ScrollCounter
      value={counterState.value}
      isVisible={counterState.isVisible}
      stageLabel={counterState.label}
    />
    </>
  );
}

