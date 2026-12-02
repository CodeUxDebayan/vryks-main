import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const PILLARS = [
  {
    id: 'production',
    indexLabel: '01 / 04',
    keyChar: 'P',
    title: 'Production',
    image: '/ace.webp',
    cardImage: '/cards/Production.webp',
    description: 'Films, shoots, reels and scripts that look expensive and move people.',
    tags: 'Brand films · Photography · Reels & shorts · Scriptwriting · Post & VFX',
    scheme: 'production'
  },
  {
    id: 'technology',
    indexLabel: '02 / 04',
    keyChar: 'T',
    title: 'Technology',
    image: '/lego.webp',
    cardImage: '/cards/Technology.webp',
    description: 'Websites, apps and funnels engineered to convert — fast, animated, measurable.',
    tags: 'Web & WebGL · E-commerce · Funnels & CRO · Automation · Analytics',
    scheme: 'tech'
  },
  {
    id: 'design',
    indexLabel: '03 / 04',
    keyChar: 'D',
    title: 'Design',
    image: '/puzzle.webp',
    cardImage: '/cards/Design.webp',
    description: 'Interfaces, systems and art direction with a point of view you can feel.',
    tags: 'UI / UX · Art direction · Motion · 3D · Design systems',
    scheme: 'design'
  },
  {
    id: 'branding',
    indexLabel: '04 / 04',
    keyChar: 'B',
    title: 'Branding',
    image: '/dice.webp',
    cardImage: '/cards/Marketing.webp',
    description: 'Positioning, identity and voice for corporates, brands and personal identities.',
    tags: 'Strategy · Identity · Naming · Verbal identity · Personal branding',
    scheme: 'marketing'
  }
];

/* ─── Pillar token metrics ────────────────────────────────────────────
   All four pieces are flat images on one shared square, so the row lines
   up on a single baseline and the section costs no WebGL context.
──────────────────────────────────────────────────────────────────────*/
const TOKEN_BOX = 'clamp(42px, 5.4vw, 78px)';   // the square each piece occupies
const ROW_TOP_VH = 66;                          // where the fanned deck settles

/* Centre-to-centre gap. Responsive viewport calculation avoids overlapping on 390px screens while preserving spread on desktop. */
const FAN_STEP = 'clamp(82px, 21.5vw, 168px)';
const FAN_MULT = [-1.5, -0.5, 0.5, 1.5];

/* ─── Button language ─────────────────────────────────────────────────
   Every CTA on the site is a Space Mono pill: 13px/28px on a 50px radius.
   The modal reuses the same shape so its actions do not read as a
   different design system; only the skin changes per pillar scheme.
──────────────────────────────────────────────────────────────────────*/
const CTA_SHAPE: React.CSSProperties = {
  fontFamily: 'Space Mono, monospace',
  fontSize: '11px',
  fontWeight: 700,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  padding: '13px 28px',
  borderRadius: '50px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  cursor: 'pointer',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
};

const CLOSE_SHAPE: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  width: '38px',
  height: '38px',
  padding: 0,
  borderRadius: '50px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '14px',
  lineHeight: 1,
  cursor: 'pointer',
  transition: 'background 0.2s ease, color 0.2s ease, transform 0.2s ease',
};

type Scheme = string;

function ctaSkin(scheme: Scheme): React.CSSProperties {
  switch (scheme) {
    case 'design':
      return { background: '#dc2626', color: '#ffffff', border: '1.5px solid rgba(255,255,255,0.55)', boxShadow: '0 10px 25px rgba(220,38,38,0.30)' };
    case 'tech':
      return { background: 'linear-gradient(90deg, #38bdf8, #2563eb)', color: '#ffffff', border: '1.5px solid rgba(255,255,255,0.55)', boxShadow: '0 10px 25px rgba(56,189,248,0.28)' };
    case 'marketing':
      return { background: 'linear-gradient(90deg, #dc2626, #2563eb)', color: '#ffffff', border: '1.5px solid rgba(255,255,255,0.55)', boxShadow: '0 10px 25px rgba(220,38,38,0.26)' };
    default:
      return { background: '#ffffff', color: '#000000', border: '1.5px solid rgba(255,255,255,0.85)', boxShadow: '0 10px 25px rgba(0,0,0,0.55)' };
  }
}

function closeSkin(scheme: Scheme): React.CSSProperties {
  return scheme === 'design'
    ? { background: 'rgba(20,20,20,0.05)', border: '1px solid rgba(20,20,20,0.18)', color: 'rgba(20,20,20,0.65)' }
    : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.22)', color: 'rgba(255,255,255,0.75)' };
}

function PillarItemHTML({ 
  index,
  pillar,
  active,
  onClick,
  formationProgress,
  cardsOpacity,
  isMobile = false,
}: { 
  index: number;
  pillar: typeof PILLARS[number];
  active: boolean;
  onClick: () => void;
  formationProgress: number;
  cardsOpacity: number;
  isMobile?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  // Stacked at top centre, fanning out to balanced 4-column spacing
  const formT = Math.min(1, Math.max(0, formationProgress));
  const smoothT = formT * formT * (3 - 2 * formT);

  const currentY = (1 - smoothT) * -42; // slide down out of the stack

  // Names hold back until the piece has finished travelling, then settle in.
  const labelT = Math.min(1, Math.max(0, (formT - 0.88) / 0.12));
  const labelReveal = labelT * labelT * (3 - 2 * labelT);

  return (
    <div
      style={{
        position: 'absolute',
        left: `calc(50% + (${FAN_MULT[index]} * ${FAN_STEP} * ${smoothT}))`,
        top: `calc(${ROW_TOP_VH}vh + ${currentY}vh)`,
        transform: 'translate(-50%, -50%)',
        opacity: cardsOpacity,
        zIndex: active ? 30 : isHovered ? 20 : 10,
        pointerEvents: cardsOpacity > 0.05 ? 'auto' : 'none',
      }}
    >
      <motion.div
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        animate={{
          y: isHovered ? -12 : isMobile ? [0, -4, 0] : [0, -7, 0],
          scale: isHovered ? 1.16 : 1,
        }}
        transition={
          isHovered
            ? { type: 'spring', stiffness: 320, damping: 20 }
            : {
                y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: isMobile ? 0 : index * 0.4 },
                scale: { type: 'spring', stiffness: 320, damping: 22 },
              }
        }
        className="flex flex-col items-center cursor-pointer select-none"
      >
        {/* Shared square keeps all four tokens aligned on one clean horizontal baseline */}
        <div
          style={{
            width: isMobile ? '46px' : TOKEN_BOX,
            height: isMobile ? '46px' : TOKEN_BOX,
            display: 'grid',
            placeItems: 'end center',
            position: 'relative',
          }}
        >
          {/* Pool of light under the piece, lifting on hover */}
          <div
            style={{
              position: 'absolute',
              inset: '-18%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.13) 0%, transparent 68%)',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.25s ease',
              pointerEvents: 'none',
            }}
          />

          <img
            src={pillar.image}
            alt={pillar.title}
            draggable={false}
            style={{
              width: isMobile ? '42px' : TOKEN_BOX,
              height: isMobile ? '42px' : TOKEN_BOX,
              objectFit: 'contain',
              objectPosition: 'center bottom',
            }}
            className="select-none pointer-events-none"
          />
        </div>

        {/* Index + name, sized cleanly so all four fit on mobile with zero collision */}
        <div
          className="flex flex-col items-center gap-0.5 mt-2.5 pointer-events-none"
          style={{
            opacity: labelReveal,
            transform: `translateY(${(1 - labelReveal) * 7}px)`,
          }}
        >
          <span
            style={{
              fontFamily: '"Space Mono", ui-monospace, monospace',
              fontSize: isMobile ? '8px' : 'clamp(8px, 0.78vw, 11px)',
              letterSpacing: isMobile ? '0.14em' : '0.2em',
              color: isHovered ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.32)',
              transition: 'color 0.25s ease',
            }}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span
            style={{
              fontFamily: '"Space Grotesk", "Lil Grotesk", "Inter", sans-serif',
              fontSize: isMobile ? '8.5px' : 'clamp(10px, 1.05vw, 15px)',
              fontWeight: 600,
              letterSpacing: isMobile ? '0.05em' : '0.14em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: isHovered ? '#ffffff' : 'rgba(255,255,255,0.72)',
              transition: 'color 0.25s ease',
            }}
          >
            {pillar.title}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

interface TypewriterTextProps {
  text: string;
  progress: number;
}

function TypewriterText({ text, progress }: TypewriterTextProps) {
  const count = Math.ceil(progress * text.length);
  const visible = text.substring(0, count);
  const hidden = text.substring(count);
  return (
    <span>
      {visible}
      <span style={{ opacity: 0 }}>{hidden}</span>
    </span>
  );
}

interface KeycapButtonProps {
  char: 'V' | 'R' | 'Y' | 'K' | 'S';
  style?: React.CSSProperties;
  isPhysicallyPressed?: boolean;
}

function KeycapButton({ char, style, isPhysicallyPressed = false }: KeycapButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  const playSound = () => {
    try {
      const sound = new Audio(`/four-pillar-keys/sounds/${char}.wav`);
      sound.volume = 0.85;
      sound.play().catch(err => {
        console.log('Audio play blocked until user interaction:', err);
      });
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  // Play sound when physically pressed
  const prevPressed = useRef(false);
  useEffect(() => {
    if (isPhysicallyPressed && !prevPressed.current) {
      playSound();
    }
    prevPressed.current = isPhysicallyPressed;
  }, [isPhysicallyPressed]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    playSound();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const isPressed = isHovered || isPhysicallyPressed;

  return (
    <div 
      style={style}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={() => playSound()}
      onClick={() => playSound()}
      className="cursor-pointer"
    >
      <img 
        src={isPressed ? `/four-pillar-keys/pressed/${char}.webp` : `/four-pillar-keys/normal/${char}.webp`} 
        alt={char} 
        decoding="async"
        className="w-full h-full object-contain pointer-events-none select-none" 
      />
    </div>
  );
}

export function FourPillarsPage({ scrollProgress }: { scrollProgress?: number }) {
  const [activeCard, setActiveCard] = useState<number | null>(null);
  const [internalScroll, setInternalScroll] = useState(0);
  const [pressedKeys, setPressedKeys] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 680 : false));
  const isControlled = scrollProgress !== undefined;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 680);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Track window scroll if no external scrollProgress prop is passed
  useEffect(() => {
    if (isControlled) return;
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0) {
        setInternalScroll(window.scrollY / maxScroll);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial invoke
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isControlled]);

  // Global keyboard listener for physical keys V, R, Y, K, S and 1, 2, 3, 4
  useEffect(() => {
    const numToKey: Record<string, { keyChar: string; cardIdx: number }> = {
      '1': { keyChar: 'V', cardIdx: 0 },
      '2': { keyChar: 'R', cardIdx: 1 },
      '3': { keyChar: 'Y', cardIdx: 2 },
      '4': { keyChar: 'K', cardIdx: 3 },
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.getAttribute('contenteditable') === 'true'
      )) {
        return;
      }

      const key = e.key.toUpperCase();
      if (['V', 'R', 'Y', 'K', 'S'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: true }));
      }
      if (numToKey[e.key]) {
        const { keyChar, cardIdx } = numToKey[e.key];
        setPressedKeys(prev => ({ ...prev, [keyChar]: true }));
        setActiveCard(prev => (prev === cardIdx ? null : cardIdx));
      }
      const pillarIdx = PILLARS.findIndex(p => p.keyChar === key);
      if (pillarIdx !== -1) {
        setActiveCard(prev => (prev === pillarIdx ? null : pillarIdx));
      }
      if (e.key === 'Escape') {
        setActiveCard(null);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (['V', 'R', 'Y', 'K', 'S'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: false }));
      }
      if (numToKey[e.key]) {
        const { keyChar } = numToKey[e.key];
        setPressedKeys(prev => ({ ...prev, [keyChar]: false }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // When not controlled (standalone route /four-pillars), start fully revealed!
  const effectiveProgress = isControlled ? scrollProgress : internalScroll;

  // Freeze document scroll when detail modal is open
  useEffect(() => {
    if (activeCard !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeCard]);

  // Phased Scroll Reveal Calculations (Shared across both modes!)
  // 1. BG Reveal
  const bgOpacity = Math.min(1, Math.max(0, effectiveProgress / 0.12));

  // 2. Keycaps V, R, Y, K placement (0.00 -> 0.15)
  const tV = Math.min(1, Math.max(0, effectiveProgress / 0.06));
  const tR = Math.min(1, Math.max(0, (effectiveProgress - 0.03) / 0.06));
  const tY = Math.min(1, Math.max(0, (effectiveProgress - 0.06) / 0.06));
  const tK = Math.min(1, Math.max(0, (effectiveProgress - 0.09) / 0.06));

  // 3. "Four Pillars." typewriter (0.15 -> 0.30)
  const tFourPillars = Math.min(1, Math.max(0, (effectiveProgress - 0.15) / 0.15));

  // 4. "One " typewriter (0.24 -> 0.34)
  const tOne = Math.min(1, Math.max(0, (effectiveProgress - 0.24) / 0.10));

  // 5. "S" keycap fade/swipe (0.32 -> 0.42)
  const tS = Math.min(1, Math.max(0, (effectiveProgress - 0.32) / 0.10));

  // 6. "tudio." typewriter (0.38 -> 0.48)
  const tStudio = Math.min(1, Math.max(0, (effectiveProgress - 0.38) / 0.10));

  // 7. Pieces Formation (stacked at top center -> fanned deck)
  const formationProgress = Math.min(1, Math.max(0, (effectiveProgress - 0.35) / 0.18));

  // Pieces fade in during 0.35 -> 0.47, HOLD 100% visible through 0.88, then fade out during 0.88 -> 1.00
  const deckFadeOpacity = !isControlled 
    ? 1.0 
    : effectiveProgress < 0.88
    ? Math.min(1, Math.max(0, (effectiveProgress - 0.35) / 0.12))
    : Math.min(1, Math.max(0, (1.0 - effectiveProgress) / 0.12));

  // 8. "ZERO" and "SILOS."
  const tZero = Math.min(1, Math.max(0, (effectiveProgress - 0.50) / 0.15));
  const tSilos = Math.min(1, Math.max(0, (effectiveProgress - 0.52) / 0.15));

  // 9. Exit Procedural Fadeout (starts after 0.88 hold plateau)
  const exitProgress = Math.min(1, Math.max(0, (effectiveProgress - 0.88) / 0.12));
  const sceneExitOpacity = 1 - (exitProgress * exitProgress * (3 - 2 * exitProgress));
  const sceneBlur = Math.pow(exitProgress, 2.2) * 36;

  // Background heading smoothly eased slide down from top (-30vh -> 0vh)
  const vryksEase = Math.pow(Math.max(0, 1 - effectiveProgress / 0.20), 2.5);
  const vryksY = isControlled ? `${vryksEase * -30}vh` : '0px';

  // Scroll translation offset: slides in from bottom (100% -> 0%) and exit slides up (0% -> -100%)
  const yOffset = effectiveProgress < 0.20
    ? `${(1 - effectiveProgress / 0.20) * 100}%`
    : effectiveProgress > 0.95
    ? `${(exitProgress * -100)}%`
    : '0%';

  // Keycap dynamic styling helpers
  const getKeycapStyle = (t: number) => ({
    height: 'clamp(28px, 5.2vw, 75px)',
    width: 'clamp(28px, 5.2vw, 75px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: t,
    transform: `scale(${0.6 + t * 0.4}) translateY(${(1 - t) * 35}px)`,
    transition: 'opacity 0.08s ease-out, transform 0.14s cubic-bezier(0.22, 1, 0.36, 1)',
  });

  const textStyle = {
    fontFamily: '"Space Grotesk", "Lil Grotesk", "Inter", sans-serif',
    fontSize: 'clamp(1.22rem, 4.2vw, 3.8rem)',
    fontWeight: 700,
    color: '#ffffff',
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  };

  return (
    <div 
      className="bg-[#000000] text-[#f8f8f8] font-sans relative"
      style={{
        minHeight: isControlled ? '100vh' : '300vh',
      }}
    >
      {/* Sticky Viewport Container (keeps layout fixed during window scroll in standalone mode) */}
      <div 
        className="w-full transition-all duration-300"
        style={{
          position: isControlled ? 'absolute' : 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
          opacity: sceneExitOpacity * bgOpacity,
          filter: `blur(${sceneBlur}px)`,
          transform: `translateY(${yOffset})`,
        }}
      >
      
      {/* Standalone Header Navbar */}
      {!isControlled && (
        <header className="absolute top-0 left-0 right-0 h-16 flex justify-between items-center px-12 z-20 bg-transparent">
          {/* Logo */}
          <div className="font-serif text-xl tracking-tight text-white font-bold cursor-pointer" onClick={() => window.location.href = '/'}>
            vryks
          </div>
          {/* Centered links */}
          <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex gap-8 items-center text-[11px] tracking-wider uppercase">
            <span className="cursor-pointer hover:text-[#38bdf8] transition-colors text-white/50">Website</span>
            <span className="cursor-pointer hover:text-[#38bdf8] transition-colors font-bold text-[#38bdf8]">Design</span>
            <span className="cursor-pointer hover:text-[#38bdf8] transition-colors text-white/50">Scripting</span>
            <span className="cursor-pointer hover:text-[#38bdf8] transition-colors text-white/50">Marketing</span>
            <span className="cursor-pointer hover:text-[#38bdf8] transition-colors text-white/50">Production</span>
          </div>
          {/* Contact */}
          <button className="border border-white/20 rounded-full px-5 py-2 text-[10px] tracking-widest font-mono hover:bg-white/10 transition-colors uppercase">
            Secure Audit
          </button>
        </header>
      )}

      {/* Background Typography Layout (VRYK Four Pillars, One S tudio) */}
      <div 
        className="absolute left-0 right-0 pointer-events-none flex flex-col items-center justify-center text-center"
        style={{
          top: '22vh',
          transform: `translateY(${vryksY})`,
          opacity: bgOpacity * (1 - exitProgress),
          zIndex: 5,
        }}
      >
        <div className="flex flex-col items-center justify-center pointer-events-auto gap-[0.8vw]">
          {/* Line 1: V R Y K + "Four Pillars." */}
          <div className="flex items-center whitespace-nowrap">
            <div className="flex items-center gap-[0.4vw] md:gap-[0.6vw]">
              <KeycapButton char="V" style={getKeycapStyle(tV)} isPhysicallyPressed={pressedKeys['V']} />
              <KeycapButton char="R" style={getKeycapStyle(tR)} isPhysicallyPressed={pressedKeys['R']} />
              <KeycapButton char="Y" style={getKeycapStyle(tY)} isPhysicallyPressed={pressedKeys['Y']} />
              <KeycapButton char="K" style={getKeycapStyle(tK)} isPhysicallyPressed={pressedKeys['K']} />
            </div>
            <span style={{ ...textStyle, marginLeft: '10px' }}>
              <TypewriterText text="Four Pillars." progress={tFourPillars} />
            </span>
          </div>

          {/* Line 2: "One [S]tudio." (One is right beside S with 15px gap, S is 100% aligned under K) */}
          <div className="flex items-center whitespace-nowrap">
            <div 
              style={{ 
                width: 'calc(3 * clamp(32px, 5.2vw, 75px) + 3 * clamp(0.4vw, 0.5vw, 0.6vw))', 
                display: 'flex', 
                justifyContent: 'flex-end', 
                alignItems: 'center',
              }}
            >
              <span style={{ ...textStyle, marginRight: '15px' }}>
                <TypewriterText text="One" progress={tOne} />
              </span>
            </div>

            <KeycapButton char="S" style={getKeycapStyle(tS)} isPhysicallyPressed={pressedKeys['S']} />

            <span style={{ ...textStyle, marginLeft: '10px' }}>
              <TypewriterText text="tudio." progress={tStudio} />
            </span>
          </div>
        </div>
      </div>

      {/* Top Center Overhead Spotlight Cone Beam */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[70vw] h-[85vh] pointer-events-none z-1"
        style={{
          background: 'conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(255, 255, 255, 0.12) 15deg, rgba(224, 242, 254, 0.16) 30deg, transparent 45deg)',
          filter: 'blur(35px)',
        }}
      />

      {/* Side Text Frame: ZERO (Blur fade animation) */}
      <motion.div
        style={{
          position: 'absolute',
          bottom: '8vh',
          left: '6vw',
          zIndex: 1,
          pointerEvents: 'none',
          opacity: tZero,
          filter: `blur(${(1 - tZero) * 20}px)`,
        }}
      >
        <span 
          style={{
            fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 'clamp(2.5rem, 6.5vw, 5.5rem)',
            fontWeight: 800,
            color: '#ffffff',
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}
        >
          ZERO
        </span>
      </motion.div>

      {/* Side Text Frame: SILOS. (Simple fade/blur animation matching ZERO) */}
      <motion.div
        style={{
          position: 'absolute',
          bottom: '8vh',
          right: '6vw',
          zIndex: 1,
          pointerEvents: 'none',
          opacity: tSilos,
          filter: `blur(${(1 - tSilos) * 20}px)`,
        }}
      >
        <span 
          style={{
            fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 'clamp(2.5rem, 6.5vw, 5.5rem)',
            fontWeight: 800,
            color: 'rgba(255, 255, 255, 0.45)',
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}
        >
          SILOS.
        </span>
      </motion.div>

      {/* 4 Pillars HTML Items (Crisp 2D images for 3 items + Dedicated 3D Canvas for Marketing Dice).
          Sits under the "Four Pillars / One Studio" headline (z-index 5): this wrapper's
          z-index is the stacking context, so the per-token 10/20/30 only order the tokens
          against each other, never against the headline. */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{ zIndex: 3 }}
      >
        {PILLARS.map((pillar, index) => (
          <PillarItemHTML
            key={pillar.id}
            index={index}
            pillar={pillar}
            active={activeCard === index}
            onClick={() => setActiveCard(activeCard === index ? null : index)}
            formationProgress={formationProgress}
            cardsOpacity={deckFadeOpacity}
            isMobile={isMobile}
          />
        ))}
      </div>

      {/* Active Card Modal — portalled to <body> without infinite repeating exit animation trapping pointer events */}
      {createPortal(
        <AnimatePresence>
          {activeCard !== null && (
            <motion.div
              key="pillar-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
              className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md p-6 md:p-12"
              style={{ zIndex: 2000, pointerEvents: 'auto' }}
              onClick={() => setActiveCard(null)}
            >
              <div
                className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 max-w-4xl w-full"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Illuminated Floating Pillar Icon (idle float separated onto inner CSS/motion node so exit never stalls) */}
                <motion.div
                  key={PILLARS[activeCard].id}
                  initial={{ scale: 0.78, y: 28, opacity: 0, rotate: -5 }}
                  animate={{ scale: 1, y: 0, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.85, y: 16, opacity: 0, transition: { duration: 0.14 } }}
                  transition={{
                    scale: { type: 'spring', damping: 20, stiffness: 220 },
                    opacity: { duration: 0.2 },
                    rotate: { type: 'spring', damping: 20, stiffness: 200 },
                  }}
                  style={{
                    position: 'relative',
                    width: 'clamp(190px, 22vw, 270px)',
                    height: 'clamp(190px, 22vw, 270px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: '8%',
                        borderRadius: '50%',
                        background:
                          PILLARS[activeCard].scheme === 'design'
                            ? 'radial-gradient(circle, rgba(220, 38, 38, 0.36) 0%, transparent 70%)'
                            : PILLARS[activeCard].scheme === 'tech'
                              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.40) 0%, transparent 70%)'
                              : PILLARS[activeCard].scheme === 'marketing'
                                ? 'radial-gradient(circle, rgba(99, 102, 241, 0.38) 0%, transparent 70%)'
                                : 'radial-gradient(circle, rgba(255, 255, 255, 0.26) 0%, transparent 70%)',
                        filter: 'blur(26px)',
                        pointerEvents: 'none',
                      }}
                    />
                    <img
                      src={PILLARS[activeCard].image}
                      alt={PILLARS[activeCard].title}
                      draggable={false}
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        width: '86%',
                        height: '86%',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 28px 46px rgba(0, 0, 0, 0.85))',
                      }}
                    />
                  </motion.div>
                </motion.div>

                {/* Modal Box with Scheme Specific Colors (without 01 - DESIGN badge) */}
                <motion.div
                  initial={{ x: 60, opacity: 0, scale: 0.94 }}
                  animate={{ x: 0, opacity: 1, scale: 1 }}
                  exit={{ x: 60, opacity: 0, scale: 0.94 }}
                  transition={{ type: 'spring', damping: 22, stiffness: 260, delay: 0.08 }}
                  style={
                    PILLARS[activeCard].scheme === 'design'
                      ? {
                          // Design: White & Red
                          background: '#ffffff',
                          border: '1.5px solid #dc2626',
                          borderRadius: '24px',
                          padding: '2.5rem 2.8rem',
                          maxWidth: '460px',
                          width: '100%',
                          boxShadow: '0 30px 80px rgba(220, 38, 38, 0.35)',
                          color: '#111111',
                        }
                      : PILLARS[activeCard].scheme === 'tech'
                      ? {
                          // Technology: Blue & White
                          background: 'linear-gradient(145deg, #090d16 0%, #1e3a8a 100%)',
                          border: '1.5px solid #38bdf8',
                          borderRadius: '24px',
                          padding: '2.5rem 2.8rem',
                          maxWidth: '460px',
                          width: '100%',
                          boxShadow: '0 30px 80px rgba(56, 189, 248, 0.35)',
                          color: '#ffffff',
                        }
                      : PILLARS[activeCard].scheme === 'marketing'
                      ? {
                          // Marketing: Red & Blue
                          background: 'linear-gradient(135deg, #450a0a 0%, #1e1b4b 60%, #030712 100%)',
                          border: '1.5px solid rgba(239, 68, 68, 0.65)',
                          borderRadius: '24px',
                          padding: '2.5rem 2.8rem',
                          maxWidth: '460px',
                          width: '100%',
                          boxShadow: '0 30px 80px rgba(220, 38, 38, 0.3), 0 0 40px rgba(37, 99, 235, 0.3)',
                          color: '#ffffff',
                        }
                      : {
                          // Production: Black & White
                          background: 'linear-gradient(145deg, #0a0a0c 0%, #18181b 100%)',
                          border: '1.5px solid rgba(255, 255, 255, 0.35)',
                          borderRadius: '24px',
                          padding: '2.5rem 2.8rem',
                          maxWidth: '460px',
                          width: '100%',
                          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.95)',
                          color: '#ffffff',
                        }
                  }
                  className="relative shadow-2xl"
                >
                  {/* Close Button */}
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => setActiveCard(null)}
                    style={{ ...CLOSE_SHAPE, ...closeSkin(PILLARS[activeCard].scheme) }}
                    className="hover:scale-110"
                  >
                    ✕
                  </button>

                  {/* Title */}
                  <div
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '10px',
                      letterSpacing: '0.18em',
                      color: PILLARS[activeCard].scheme === 'design' ? 'rgba(20,20,20,0.5)' : 'rgba(255,255,255,0.5)',
                      marginBottom: '8px',
                    }}
                  >
                    {PILLARS[activeCard].indexLabel} · KEY [{PILLARS[activeCard].keyChar}]
                  </div>
                  <h3
                    style={{ color: PILLARS[activeCard].scheme === 'design' ? '#111111' : '#ffffff' }}
                    className="text-3xl font-bold mb-4 tracking-tight"
                  >
                    {PILLARS[activeCard].title}
                  </h3>

                  {/* Description */}
                  <p
                    style={{ color: PILLARS[activeCard].scheme === 'design' ? 'rgba(20,20,20,0.82)' : 'rgba(245,245,250,0.84)' }}
                    className="text-base leading-relaxed mb-5 font-normal"
                  >
                    {PILLARS[activeCard].description}
                  </p>

                  {/* Sub-items */}
                  <p
                    style={{
                      fontFamily: 'Space Mono, monospace',
                      fontSize: '10.5px',
                      letterSpacing: '0.06em',
                      color: PILLARS[activeCard].scheme === 'design' ? 'rgba(20,20,20,0.55)' : 'rgba(255,255,255,0.52)',
                      marginBottom: '1.8rem',
                    }}
                  >
                    {PILLARS[activeCard].tags}
                  </p>

                  {/* Action CTA Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCard(null);
                      window.dispatchEvent(new CustomEvent('vryks:scrollTo', { detail: 0.49 }));
                    }}
                    style={{ ...CTA_SHAPE, ...ctaSkin(PILLARS[activeCard].scheme) }}
                    className="hover:scale-105"
                  >
                    Explore Services →
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
      
      {/* Bottom CTA (when no card is active) */}
      <AnimatePresence>
        {activeCard === null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
          >
            <div className="text-white/40 font-mono text-xs uppercase tracking-widest flex items-center gap-4">
              
              <span className="w-12 h-px bg-white/20"></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>



      </div>
    </div>
  );
}
