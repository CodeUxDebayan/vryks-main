import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  XCircle,
  AlertTriangle,
  Info,
  ShieldAlert,
  OctagonAlert,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { setCursor } from '../components/CustomCursor';

interface DiagnosisPageProps {
  scrollProgress?: number;
}

// High-precision vector reproduction of the prismatic chromatic V monogram
function VryksPrismaticMark({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      style={{
        display: 'block',
        flexShrink: 0,
        filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55))',
      }}
    >
      <defs>
        <linearGradient id="vPrismaticLeft" x1="12" y1="18" x2="52" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff6a00" />
          <stop offset="16%" stopColor="#fbbf24" />
          <stop offset="28%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#38bdf8" />
          <stop offset="56%" stopColor="#1e1b4b" />
          <stop offset="76%" stopColor="#111827" />
          <stop offset="92%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
        <linearGradient id="vPrismaticRight" x1="41" y1="42" x2="86" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="28%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f59e0b" />
          <stop offset="86%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
      <path
        d="M15.5 18.2 L46.8 30.2 Q51 31.8 47.6 33.8 L36.6 34.8 Q34.2 35.1 35.4 37.6 L52.6 70.6 Q53.9 73 52 75.6 L46.8 82.4 Q44.8 84.8 43 81.8 L12.2 21.8 Q10.2 18 15.5 18.2 Z"
        fill="url(#vPrismaticLeft)"
        stroke="rgba(255, 255, 255, 0.42)"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <path
        d="M42.8 40.6 L55 51.4 Q56.6 52.8 58 50.8 L83.4 17.6 Q86.6 14.2 84.4 18.6 L58.6 65.4 Q57 68.4 55 65.8 L41.2 42.4 Q39.8 40.2 42.8 40.6 Z"
        fill="url(#vPrismaticRight)"
        stroke="rgba(255, 255, 255, 0.46)"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DIAGNOSIS_NODES = [
  {
    http: '404',
    errorTag: 'ERR_NOT_FOUND',
    service: 'Positioning',
    title: 'Vague positioning',
    desc: 'Nobody grasps what you do on first glance.',
    solutionTitle: 'Instant Category Authority',
    solutionDesc: 'Sharp strategic positioning prospects get in 5s.',
    fixLetter: 'V',
    fixWord: 'Vision',
    severityColor: '#ef4444',
    barGradient: 'linear-gradient(90deg, #dc2626 0%, #ef4444 100%)',
    barType: 'route' as const,
    SignIcon: XCircle,
    cardPos: { left: '0%', top: '1%' },
    svgStart: [284, 70] as [number, number],
  },
  {
    http: '415',
    errorTag: 'TEMPLATE_CLONE',
    service: 'Identity',
    title: 'Rented aesthetics',
    desc: 'Your brand looks indistinguishable from template sites.',
    solutionTitle: 'Bespoke Visual Craft',
    solutionDesc: 'Art-directed identity & WebGL engineered solely for you.',
    fixLetter: 'R',
    fixWord: 'Resonance',
    severityColor: '#facc15',
    barGradient: 'linear-gradient(90deg, #eab308 0%, #facc15 100%)',
    barType: 'chart' as const,
    SignIcon: AlertTriangle,
    cardPos: { left: '0%', top: '44%' },
    svgStart: [284, 286] as [number, number],
  },
  {
    http: '204',
    errorTag: 'EMPTY_SIGNAL',
    service: 'Narrative',
    title: 'Random acts of content',
    desc: 'Daily output with zero central story thesis.',
    solutionTitle: 'Scripted Narrative Engine',
    solutionDesc: 'Launch films and editorial drops built for recall.',
    fixLetter: 'Y',
    fixWord: 'Yarn',
    severityColor: '#fb7185',
    barGradient: 'linear-gradient(90deg, #e11d48 0%, #f43f5e 100%)',
    barType: 'tuner' as const,
    SignIcon: Info,
    cardPos: { right: '0%', top: '1%' },
    svgStart: [916, 70] as [number, number],
  },
  {
    http: '502',
    errorTag: 'FUNNEL_DROP',
    service: 'Conversion',
    title: 'Leaky funnel',
    desc: 'High-intent visitors drop off before converting.',
    solutionTitle: 'Instrumented Funnel Stack',
    solutionDesc: 'Every landing page and ad connected to pipeline.',
    fixLetter: 'K',
    fixWord: 'Kinetics',
    severityColor: '#fb923c',
    barGradient: 'linear-gradient(90deg, #ea580c 0%, #f97316 100%)',
    barType: 'wave' as const,
    SignIcon: ShieldAlert,
    cardPos: { right: '0%', top: '44%' },
    svgStart: [916, 286] as [number, number],
  },
  {
    http: '504',
    errorTag: 'SILO_TIMEOUT',
    service: 'Execution',
    title: 'Siloed vendors',
    desc: 'Five disconnected teams. Endless syncs. Zero ownership.',
    solutionTitle: 'One Principal Studio',
    solutionDesc: 'Design, cinema, code & strategy under one roof.',
    fixLetter: 'S',
    fixWord: 'Studio',
    severityColor: '#f43f5e',
    barGradient: 'linear-gradient(90deg, #be123c 0%, #f43f5e 100%)',
    barType: 'sleep' as const,
    SignIcon: OctagonAlert,
    cardPos: { left: '50%', top: '61%' },
    svgStart: [600, 326] as [number, number],
  },
];

const HUB_CENTER: [number, number] = [600, 174];

function buildHubToNodePath(end: [number, number], start: [number, number], idx: number): string {
  const [x2, y2] = end;
  const [x1, y1] = start;
  if (idx === 4) {
    return `M ${x1} ${y1 + 64} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`;
  }
  const midX = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
}

// Vivid Image-2 Telemetry Strip inside each Notched Bento Card
function TelemetryPillBar({
  resolved,
  severityGradient,
  barType,
  http,
  fixWord,
}: {
  resolved: boolean;
  severityGradient: string;
  barType: 'route' | 'chart' | 'tuner' | 'wave' | 'sleep';
  http: string;
  fixWord: string;
}) {
  const bg = resolved
    ? 'linear-gradient(90deg, #16a34a 0%, #22c55e 65%, #38bdf8 100%)'
    : severityGradient;

  return (
    <div
      style={{
        height: '28px',
        borderRadius: '9px',
        background: bg,
        padding: '0 9px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        color: '#040507',
        fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Arial, sans-serif',
        fontSize: '9.5px',
        fontWeight: 700,
        letterSpacing: '0.02em',
        boxShadow: resolved
          ? '0 4px 16px rgba(34, 197, 94, 0.35)'
          : '0 4px 14px rgba(0, 0, 0, 0.45)',
        transition: 'background 0.3s ease, box-shadow 0.3s ease',
        overflow: 'hidden',
      }}
    >
      <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
        {resolved ? '200 OK' : `ERR ${http}`}
      </span>

      {/* Mini Graphic Strip Echoing Image 2 Widget Meters */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '14px' }}>
        {barType === 'wave' || barType === 'tuner' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '100%' }}>
            {[0.4, 0.9, 0.55, 1.0, 0.35, 0.8, 0.5, 0.95, 0.45, 0.7].map((h, i) => (
              <span
                key={i}
                style={{
                  width: '2px',
                  height: `${Math.round((resolved ? Math.min(1, h + 0.15) : h * 0.65) * 12)}px`,
                  borderRadius: '2px',
                  background: 'rgba(4, 5, 7, 0.85)',
                }}
              />
            ))}
          </div>
        ) : barType === 'chart' ? (
          <svg width="78" height="14" viewBox="0 0 78 14" fill="none">
            <polyline
              points={resolved ? '2,11 16,9 32,7 48,5 64,3 76,2' : '2,4 16,7 32,5 48,10 64,9 76,12'}
              stroke="rgba(4, 5, 7, 0.88)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <div style={{ width: '100%', height: '2px', borderRadius: '2px', background: 'rgba(4, 5, 7, 0.25)', position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: resolved ? '100%' : '42%',
                background: 'rgba(4, 5, 7, 0.85)',
                borderRadius: '2px',
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        )}
      </div>

      <span style={{ whiteSpace: 'nowrap', flexShrink: 0, fontWeight: 800 }}>
        {resolved ? fixWord.toUpperCase() : 'PATCH'}
      </span>
    </div>
  );
}

export function DiagnosisPage({ scrollProgress = 1 }: DiagnosisPageProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hubHovered, setHubHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const isReformed = hoveredIdx !== null || hubHovered;

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const p = Math.min(1, Math.max(0, scrollProgress));
  const sceneOpacity = Math.min(1, Math.max(0, p / 0.10));
  const bgScale = 1.05 - 0.05 * Math.min(1, p / 0.45);

  const visibleErrorsCount = Math.min(
    5,
    DIAGNOSIS_NODES.filter((_, i) => p >= 0.04 + i * 0.085).length
  );

  const connectPhase = Math.min(1, Math.max(0, (p - 0.46) / 0.18));
  const resolvedCount = DIAGNOSIS_NODES.filter((_, i) => p >= 0.63 + i * 0.048).length;
  const allUnified = resolvedCount === 5;

  const focusedNode = hoveredIdx !== null ? DIAGNOSIS_NODES[hoveredIdx] : null;
  const headerStageLabel = allUnified
    ? '200 OK · ALL SYSTEMS CONNECTED'
    : p >= 0.46
      ? `LINKING VRYKS CORE · ${resolvedCount}/5 RESOLVED`
      : `ACTIVE FAULTS · 0${Math.max(1, visibleErrorsCount)} / 05 DETECTED`;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#02040a',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 'clamp(4.4rem, 7.2vh, 5.4rem) clamp(1.2rem, 3.5vw, 3rem) clamp(1.2rem, 2.8vh, 2rem)',
        overflow: 'hidden',
        opacity: sceneOpacity,
      }}
    >
      {/* Red-lit Easter Island Moai Statue Backdrop (Restored) */}
      <img
        src="/founder-attention.webp"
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
          objectPosition: '18% center',
          transform: `scale(${bgScale.toFixed(4)})`,
          filter: 'brightness(0.84) contrast(1.14) saturate(1.14)',
          opacity: 0.85,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />

      {/* Deep Crimson/Charcoal Atmospheric Vignette Over Red Moai Statue */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(8, 4, 6, 0.16) 0%, rgba(4, 2, 5, 0.68) 100%), linear-gradient(to bottom, rgba(5,2,5,0.52) 0%, rgba(5,2,5,0.12) 46%, rgba(5,2,5,0.70) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: '1140px',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(0.75rem, 1.7vh, 1.3rem)',
        }}
      >
        {/* Top Editorial Bar + Status Pill */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <h2
            style={{
              fontFamily: '"Apple Garamond", "Space Grotesk", serif',
              fontWeight: 500,
              fontSize: 'clamp(2.05rem, 4vw, 3.6rem)',
              letterSpacing: '-0.025em',
              lineHeight: 1.05,
              color: '#f8fafc',
              margin: 0,
              textShadow: '0 6px 26px rgba(0, 0, 0, 0.78)',
            }}
          >
            Problems most brands{' '}
            <span style={{ color: allUnified ? '#7dd3fc' : '#60a5fa', transition: 'color 0.35s ease' }}>
              quietly have.
            </span>
          </h2>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Arial, sans-serif',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: '#f8fafc',
              padding: '8px 15px',
              borderRadius: '12px',
              background: '#080a10',
              border: allUnified
                ? '1px solid rgba(56, 189, 248, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: allUnified ? '#22c55e' : p >= 0.46 ? '#38bdf8' : '#ef4444',
                boxShadow: allUnified
                  ? '0 0 10px rgba(34, 197, 94, 0.8)'
                  : p >= 0.46
                    ? '0 0 10px rgba(56, 189, 248, 0.7)'
                    : '0 0 10px rgba(239, 68, 68, 0.7)',
              }}
            />
            <span>{headerStageLabel}</span>
          </div>
        </div>

        {/* 5 Image-2 Notched Widget Cards + V-Blob Hub */}
        {isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {DIAGNOSIS_NODES.map((item, idx) => {
              const appear = Math.min(1, Math.max(0, (p - (0.04 + idx * 0.085)) / 0.08));
              const resolved = p >= 0.63 + idx * 0.048 || hoveredIdx === idx;
              return (
                <div
                  key={item.http}
                  onClick={() => setHoveredIdx(idx === hoveredIdx ? null : idx)}
                  style={{
                    opacity: appear,
                    transform: `translateY(${(1 - appear) * 14}px)`,
                    background: '#08090d',
                    border: resolved ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(255, 255, 255, 0.10)',
                    borderRadius: '18px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    boxShadow: '0 16px 34px rgba(0, 0, 0, 0.68)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: '"Helvetica Neue", sans-serif', fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>
                      {resolved ? item.solutionTitle : item.title}
                    </span>
                    <span style={{ fontSize: '11px', color: resolved ? '#4ade80' : item.severityColor, fontFamily: '"JetBrains Mono", monospace', fontWeight: 700 }}>
                      {resolved ? '200 OK' : item.http}
                    </span>
                  </div>
                  <TelemetryPillBar
                    resolved={resolved}
                    severityGradient={item.barGradient}
                    barType={item.barType}
                    http={item.http}
                    fixWord={item.fixWord}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ position: 'relative', width: '100%', height: 'clamp(420px, 60vh, 525px)' }}>
            {/* Progressive SVG Traces Drawing Outward From V-Blob to All 5 Notched Cards */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 525"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}
            >
              <circle
                cx={HUB_CENTER[0]}
                cy={HUB_CENTER[1]}
                r="142"
                fill="none"
                stroke={connectPhase > 0.2 ? 'rgba(186, 230, 253, 0.16)' : 'rgba(255, 255, 255, 0.06)'}
                strokeWidth="1"
              />
              <circle
                cx={HUB_CENTER[0]}
                cy={HUB_CENTER[1]}
                r="242"
                fill="none"
                stroke={connectPhase > 0.45 ? 'rgba(96, 165, 250, 0.14)' : 'rgba(255, 255, 255, 0.04)'}
                strokeWidth="1"
                strokeDasharray="4 8"
              />

              {DIAGNOSIS_NODES.map((ep, idx) => {
                const pathD = buildHubToNodePath(ep.svgStart, HUB_CENTER, idx);
                const nodeDraw = Math.min(1, Math.max(0, (p - (0.45 + idx * 0.032)) / 0.13));
                const resolved = p >= 0.63 + idx * 0.048 || hoveredIdx === idx;
                const isHot = hoveredIdx === idx;
                const strokeColor = isHot
                  ? '#7dd3fc'
                  : resolved
                    ? '#38bdf8'
                    : 'rgba(147, 197, 253, 0.65)';

                return (
                  <g key={ep.http}>
                    <path d={pathD} fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1.25" />
                    <motion.path
                      d={pathD}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isHot ? 2.5 : resolved ? 2.1 : 1.75}
                      strokeLinecap="round"
                      initial={false}
                      animate={{ pathLength: nodeDraw }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      style={{
                        filter: resolved ? 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.45))' : 'none',
                      }}
                    />
                    {nodeDraw > 0.88 && (
                      <circle
                        cx={ep.svgStart[0]}
                        cy={ep.svgStart[1]}
                        r={isHot ? 5.5 : 4}
                        fill={resolved ? '#22c55e' : '#38bdf8'}
                        stroke="#06080f"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Centerpiece: Organic Fluid V-Blob -> Reforms Into Solutions Card on Hover */}
            <div
              onMouseEnter={() => {
                setHubHovered(true);
                setCursor('hover');
              }}
              onMouseLeave={() => {
                setHubHovered(false);
                setCursor('explore');
              }}
              onClick={() => setHubHovered((h) => !h)}
              style={{
                position: 'absolute',
                left: '50%',
                top: '33.5%',
                transform: 'translate(-50%, -50%)',
                zIndex: isReformed ? 28 : 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'auto',
                cursor: 'pointer',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: isReformed ? '284px' : '188px',
                  height: isReformed ? '176px' : '188px',
                  background: isReformed
                    ? 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.28) 0%, rgba(37, 99, 235, 0.14) 55%, transparent 78%)'
                    : 'radial-gradient(circle at 38% 36%, rgba(251, 146, 60, 0.20) 0%, rgba(56, 189, 248, 0.28) 42%, rgba(30, 58, 138, 0.18) 72%, transparent 88%)',
                  filter: 'blur(20px)',
                  animation: isReformed ? 'none' : 'vryks-blob-halo 8s ease-in-out infinite',
                  transform: isReformed ? 'translate(-50%, -50%) scale(1.04)' : undefined,
                  transition: 'width 0.38s ease, height 0.38s ease, background 0.38s ease',
                  pointerEvents: 'none',
                }}
              />

              <motion.div
                layout
                animate={{
                  width: isReformed ? 278 : 172,
                  height: isReformed ? 168 : 152,
                  borderRadius: isReformed
                    ? '18px'
                    : [
                        '60% 40% 68% 32% / 40% 64% 36% 60%',
                        '38% 62% 45% 55% / 64% 36% 60% 40%',
                        '55% 45% 34% 66% / 42% 68% 32% 58%',
                        '60% 40% 68% 32% / 40% 64% 36% 60%',
                      ],
                  scale: isReformed ? 1 : 0.94 + connectPhase * 0.06,
                }}
                transition={
                  isReformed
                    ? { type: 'spring', stiffness: 270, damping: 24, mass: 0.92 }
                    : {
                        width: { type: 'spring', stiffness: 270, damping: 24 },
                        height: { type: 'spring', stiffness: 270, damping: 24 },
                        scale: { type: 'spring', stiffness: 270, damping: 24 },
                        borderRadius: { duration: 6.2, repeat: Infinity, ease: 'easeInOut' },
                      }
                }
                style={{
                  position: 'relative',
                  background: isReformed
                    ? '#08090d'
                    : 'radial-gradient(circle at 30% 26%, rgba(186, 230, 253, 0.22) 0%, rgba(59, 130, 246, 0.38) 34%, rgba(18, 25, 44, 0.92) 74%, #080b14 100%)',
                  border: isReformed
                    ? '1px solid rgba(56, 189, 248, 0.56)'
                    : '1px solid rgba(186, 230, 253, 0.42)',
                  boxShadow: isReformed
                    ? '0 26px 56px rgba(0, 0, 0, 0.78), 0 0 38px rgba(56, 189, 248, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
                    : '0 22px 48px rgba(0, 0, 0, 0.72), 0 0 34px rgba(56, 189, 248, 0.24), inset 0 1px 12px rgba(224, 242, 254, 0.28)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <AnimatePresence mode="wait">
                  {!isReformed ? (
                    <motion.div
                      key="v-blob-center"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.18 }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: '10px',
                      }}
                    >
                      <VryksPrismaticMark size={62} />
                      <div
                        style={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: '9px',
                          fontWeight: 700,
                          letterSpacing: '0.12em',
                          color: allUnified ? '#7dd3fc' : 'rgba(240, 249, 255, 0.86)',
                          textTransform: 'uppercase',
                        }}
                      >
                        {allUnified ? '200 OK · 5→1' : connectPhase > 0.1 ? 'CONNECTING' : `${visibleErrorsCount} / 5 ERR`}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`reformed-card-${focusedNode ? focusedNode.http : 'hub'}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <VryksPrismaticMark size={18} />
                          <span style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '11px', fontWeight: 700, color: '#ffffff' }}>
                            {focusedNode ? `${focusedNode.fixLetter} · ${focusedNode.fixWord}` : 'VRYKS Solutions'}
                          </span>
                        </div>
                        <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9.5px', fontWeight: 700, color: '#22c55e' }}>
                          {focusedNode ? `${focusedNode.http} → 200` : '200 OK'}
                        </span>
                      </div>

                      {focusedNode ? (
                        <div>
                          <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '15px', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
                            {focusedNode.solutionTitle}
                          </div>
                          <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '11px', lineHeight: 1.38, color: 'rgba(224, 242, 254, 0.82)' }}>
                            {focusedNode.solutionDesc}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '13.5px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                            Unified Solution Architecture
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {DIAGNOSIS_NODES.map((n) => (
                              <span
                                key={n.http}
                                style={{
                                  fontFamily: '"JetBrains Mono", monospace',
                                  fontSize: '9px',
                                  fontWeight: 600,
                                  padding: '2px 7px',
                                  borderRadius: '6px',
                                  background: 'rgba(56, 189, 248, 0.14)',
                                  border: '1px solid rgba(56, 189, 248, 0.34)',
                                  color: '#e0f2fe',
                                }}
                              >
                                {n.fixLetter} · {n.fixWord}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          height: '24px',
                          borderRadius: '8px',
                          background: 'linear-gradient(90deg, #16a34a 0%, #22c55e 65%, #38bdf8 100%)',
                          padding: '0 10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          color: '#040507',
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: '9px',
                          fontWeight: 800,
                        }}
                      >
                        <span>{focusedNode ? `REPLACES ${focusedNode.errorTag}` : 'ALL 5 CONNECTED'}</span>
                        <span>VERIFIED</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* 5 Image-2 Notched Folder-Tab Bento Widget Cards */}
            {DIAGNOSIS_NODES.map((ep, idx) => {
              const entryStart = 0.03 + idx * 0.085;
              const entryT = Math.min(1, Math.max(0, (p - entryStart) / 0.085));
              const smoothEntry = entryT * entryT * (3 - 2 * entryT);

              const resolved = p >= 0.63 + idx * 0.048 || hoveredIdx === idx;
              const isHovered = hoveredIdx === idx;
              const SignIcon = ep.SignIcon;
              const baseTransform = idx === 4 ? 'translateX(-50%)' : '';

              return (
                <div
                  key={ep.http}
                  onMouseEnter={() => {
                    setHoveredIdx(idx);
                    setCursor('hover');
                  }}
                  onMouseLeave={() => {
                    setHoveredIdx(null);
                    setCursor('explore');
                  }}
                  onClick={() => setHoveredIdx(isHovered ? null : idx)}
                  style={{
                    position: 'absolute',
                    ...ep.cardPos,
                    zIndex: isHovered ? 24 : 10 + idx,
                    width: idx === 4 ? 'clamp(258px, 24vw, 304px)' : 'clamp(242px, 22.5vw, 290px)',
                    opacity: smoothEntry,
                    transform: `${baseTransform} translate3d(0, ${(1 - smoothEntry) * 18 + (isHovered ? -4 : 0)}px, 0) scale(${0.95 + smoothEntry * 0.05})`,
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    cursor: 'pointer',
                    paddingTop: '14px',
                  }}
                >
                  {/* Image-2 Raised Top-Right Folder Tab (`...` indicator dots + smooth concave shoulder) */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '0px',
                      right: '0px',
                      height: '18px',
                      width: '74px',
                      background: '#06070b',
                      borderTop: isHovered
                        ? '1px solid rgba(125, 211, 252, 0.65)'
                        : resolved
                          ? '1px solid rgba(34, 197, 94, 0.45)'
                          : '1px solid rgba(255, 255, 255, 0.12)',
                      borderRight: isHovered
                        ? '1px solid rgba(125, 211, 252, 0.65)'
                        : resolved
                          ? '1px solid rgba(34, 197, 94, 0.45)'
                          : '1px solid rgba(255, 255, 255, 0.12)',
                      borderTopLeftRadius: '14px',
                      borderTopRightRadius: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      zIndex: 2,
                    }}
                  >
                    <span style={{ width: '3.5px', height: '3.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.68)' }} />
                    <span style={{ width: '3.5px', height: '3.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.68)' }} />
                    <span style={{ width: '3.5px', height: '3.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.68)' }} />
                  </div>

                  {/* Concave Shoulder Filler Connecting Raised Tab Smoothly Into Card Top Edge */}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    aria-hidden="true"
                    style={{ position: 'absolute', top: '1px', right: '72px', zIndex: 2, pointerEvents: 'none' }}
                  >
                    <path d="M14 0 L14 14 L0 14 Q14 14 14 0 Z" fill="#06070b" />
                  </svg>

                  {/* Image-2 Main Pitch-Obsidian Rounded Bento Body with Standard Smooth Fluent Drop Shadow */}
                  <div
                    style={{
                      position: 'relative',
                      background: isHovered ? '#0a0d14' : '#06070b',
                      borderRadius: '18px',
                      borderTopRightRadius: '0px',
                      border: isHovered
                        ? '1px solid rgba(125, 211, 252, 0.65)'
                        : resolved
                          ? '1px solid rgba(34, 197, 94, 0.44)'
                          : '1px solid rgba(255, 255, 255, 0.12)',
                      padding: '12px 14px 12px',
                      boxShadow: isHovered
                        ? '0 26px 56px rgba(0, 0, 0, 0.82), 0 8px 22px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
                        : '0 20px 46px rgba(0, 0, 0, 0.72), 0 6px 18px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease',
                    }}
                  >
                    {/* Header Row: Tactile Sign Icon + Metric/HTTP Display Value (Img-2 hierarchy) */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <span
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: resolved ? 'rgba(34, 197, 94, 0.16)' : 'rgba(255, 255, 255, 0.07)',
                            border: resolved ? '1px solid rgba(34, 197, 94, 0.42)' : `1px solid ${ep.severityColor}44`,
                          }}
                        >
                          {resolved ? <CheckCircle2 size={14} color="#22c55e" /> : <SignIcon size={14} color={ep.severityColor} />}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontFamily: '"Helvetica Neue", sans-serif', fontSize: '12px', fontWeight: 600, color: '#ffffff', lineHeight: 1.15 }}>
                            {resolved ? `${ep.fixLetter} · ${ep.fixWord}` : ep.service}
                          </div>
                          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9px', color: 'rgba(255,255,255,0.48)' }}>
                            {resolved ? 'CONNECTED · VRYKS' : ep.errorTag}
                          </div>
                        </div>
                      </div>

                      {/* Oversized Img-2 Tabular Code Badge */}
                      <div
                        style={{
                          fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Arial, sans-serif',
                          fontSize: '21px',
                          fontWeight: 500,
                          letterSpacing: '-0.03em',
                          lineHeight: 1,
                          color: resolved ? '#4ade80' : '#e2e8f0',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {resolved ? '200' : ep.http}
                      </div>
                    </div>

                    {/* Signature Vivid Image-2 Color Pill Telemetry Strip */}
                    <TelemetryPillBar
                      resolved={resolved}
                      severityGradient={ep.barGradient}
                      barType={ep.barType}
                      http={ep.http}
                      fixWord={ep.fixWord}
                    />

                    {/* Bottom Info + Circular Tactile Glass Button */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '12.5px', fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {resolved ? ep.solutionTitle : ep.title}
                        </div>
                        <div style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif', fontSize: '10.5px', color: 'rgba(255, 255, 255, 0.58)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {resolved ? ep.solutionDesc : ep.desc}
                        </div>
                      </div>

                      {/* Circular Tactile Glass Control (Img-2 Audio/Radio Style) */}
                      <span
                        aria-hidden="true"
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          flexShrink: 0,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: resolved
                            ? 'radial-gradient(circle at 35% 30%, rgba(56,189,248,0.45), rgba(15,23,42,0.95))'
                            : 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22), rgba(24,24,28,0.95))',
                          border: '1px solid rgba(255, 255, 255, 0.16)',
                          color: '#ffffff',
                          boxShadow: '0 4px 10px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.22)',
                        }}
                      >
                        <ArrowUpRight size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Legend Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            paddingTop: '0.65rem',
            position: 'relative',
            zIndex: 30,
            opacity: Math.min(1, Math.max(0, (p - 0.15) / 0.2)),
          }}
        >
          <div
            style={{
              fontFamily: '"Apple Garamond", Georgia, serif',
              fontStyle: 'italic',
              fontSize: 'clamp(1.18rem, 1.8vw, 1.6rem)',
              color: '#f8fafc',
              textShadow: '0 4px 16px rgba(0, 0, 0, 0.72)',
            }}
          >
            {allUnified ? (
              <>
                Five disconnected errors — <span style={{ color: '#7dd3fc' }}>resolved in one architecture.</span>
              </>
            ) : (
              <>
                One architecture — <span style={{ color: '#60a5fa' }}>five failures unified on arrival.</span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {DIAGNOSIS_NODES.map((item, idx) => {
              const resolved = p >= 0.63 + idx * 0.048 || hoveredIdx === idx;
              return (
                <button
                  key={item.fixLetter}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredIdx(idx);
                    setCursor('hover');
                  }}
                  onMouseLeave={() => {
                    setHoveredIdx(null);
                    setCursor('explore');
                  }}
                  onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    border:
                      hoveredIdx === idx
                        ? '1px solid #7dd3fc'
                        : resolved
                          ? '1px solid rgba(34, 197, 94, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.18)',
                    background:
                      hoveredIdx === idx
                        ? '#38bdf8'
                        : resolved
                          ? 'rgba(34, 197, 94, 0.18)'
                          : '#08090d',
                    color: hoveredIdx === idx ? '#041220' : '#ffffff',
                    fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Arial, sans-serif',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 10px 22px rgba(0, 0, 0, 0.55)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {item.fixLetter}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DiagnosisPage;
