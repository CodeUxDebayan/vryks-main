import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence, animate, useMotionValue } from 'framer-motion';
import {
  ShieldCheck,
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  Hand,
  Smile,
  PhoneOff,
  MessageSquare,
  Users,
  Info,
  Send,
  Sparkles,
  Plus,
  ChevronDown,
  Feather,
  Lightbulb,
  AudioLines,
  ArrowUp,
  X,
  PlaneTakeoff,
  Plane,
  Clock,
  Briefcase,
} from 'lucide-react';
import SpecularButton, { SpecularFrame } from '../components/SpecularButton';
import { CREATION_OF_ADAM_ASCII } from '../data/creationOfAdamAscii';
import { setCursor } from '../components/CustomCursor';

export function jumpToScene(progress: number) {
  window.dispatchEvent(new CustomEvent('vryks:scrollTo', { detail: progress }));
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const phase = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));

/* ═══════════════════════════════════════════════════════════════════════
   07 — WORKING SESSION (100VH STUDIO BACKDROP + AUTHENTIC GOOGLE MEET UI)
   ═══════════════════════════════════════════════════════════════════════ */
type ChatOption = 'Brand' | 'Website' | 'Content' | 'Everything';

const OPTION_REPLIES: Record<ChatOption, string> = {
  Brand: "Love it. In 30 minutes we'll pressure-test your positioning and sketch an identity direction — live.",
  Website: "Perfect. We'll map your funnel and find the three pages doing 80% of the work.",
  Content: "Great. We'll design a story system — pillars, formats and a 30-day calendar.",
  Everything: "Our favourite answer. We'll build a one-page brand + growth roadmap together.",
};

function AudioWaveform({ color, active }: { color: string; active: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '14px' }}>
      {[0.4, 0.9, 0.6, 1.0, 0.5].map((h, i) => (
        <motion.span
          key={i}
          animate={active ? { scaleY: [0.3, h, 0.4, h * 0.85, 0.3] } : { scaleY: 0.25 }}
          transition={active ? { duration: 0.75 + i * 0.12, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
          style={{
            display: 'block',
            width: '3px',
            height: '12px',
            borderRadius: '2px',
            background: active ? color : 'rgba(255,255,255,0.22)',
            transformOrigin: 'center',
          }}
        />
      ))}
    </div>
  );
}

export function WorkingSessionSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [selectedOption, setSelectedOption] = useState<ChatOption | null>(null);
  const [leaveToast, setLeaveToast] = useState(false);
  const [activeSpeakerIdx, setActiveSpeakerIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setActiveSpeakerIdx((idx) => (idx + 1) % 3), 2600);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const handleLeave = () => {
    setLeaveToast(true);
    setTimeout(() => setLeaveToast(false), 3200);
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.14);
  const headerP = phase(p, 0.04, 0.26);
  const windowP = phase(p, 0.12, 0.42);

  const participants = [
    { name: 'Founder', role: 'Creative Director', accent: '#8ab4f8', avatarBg: '#1a73e8', speaking: activeSpeakerIdx === 0 },
    { name: 'Strategist', role: 'Brand & Growth', accent: '#81c995', avatarBg: '#188038', speaking: activeSpeakerIdx === 1 },
    { name: 'Tech Lead', role: 'Web & Funnels', accent: '#c58af9', avatarBg: '#8430ce', speaking: activeSpeakerIdx === 2 },
    { name: 'You', role: muted ? 'Muted' : 'Speaking…', accent: '#8ab4f8', avatarBg: '#5f6368', speaking: !muted, isYou: true },
  ];

  return (
    <section
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#000000',
        color: '#f5f5f0',
        padding: isMobile ? '3.5rem 0.85rem 0.85rem' : 'clamp(4.2rem, 6vh, 3.2rem) clamp(1rem, 4vw, 3rem) clamp(1.2rem, 3vh, 2rem)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(16, 24, 48, 0.22) 0%, rgba(0, 0, 0, 0.96) 76%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: '1180px', width: '100%', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: isMobile ? 'center' : 'flex-end',
            flexWrap: 'wrap',
            gap: isMobile ? '0.45rem' : '1rem',
            marginBottom: isMobile ? '0.65rem' : 'clamp(1rem, 2.2vh, 1.6rem)',
            opacity: headerP,
            transform: `translateY(${(1 - headerP) * 26}px)`,
          }}
        >
          <div>
            <h2 style={{ fontFamily: '"Apple Garamond", "Space Grotesk", serif', fontWeight: 500, fontSize: isMobile ? '1.55rem' : 'clamp(2.1rem, 4.2vw, 3.8rem)', lineHeight: 1.04, letterSpacing: '-0.025em', margin: '0 0 0.2rem 0' }}>
              Join a working session.
            </h2>
            <p style={{ fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif', fontSize: isMobile ? '11.5px' : 'clamp(13px, 1.05vw, 15px)', color: 'rgba(245,245,240,0.72)', margin: 0 }}>
              30 minutes. Real strategy on your real problem.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToScene(0.97)}
            style={{
              padding: isMobile ? '7px 14px' : '10px 22px',
              borderRadius: '999px',
              background: '#eaff00',
              color: '#050505',
              border: 'none',
              fontFamily: 'Space Mono, monospace',
              fontSize: isMobile ? '9.5px' : '11px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              cursor: 'pointer',
            }}
          >
            Book this session →
          </button>
        </div>

        {/* Google Meet Window */}
        <div
          style={{
            background: '#202124',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 32px 95px rgba(0,0,0,0.85)',
            border: '1px solid rgba(255,255,255,0.14)',
            position: 'relative',
            opacity: windowP,
            transform: `translateY(${(1 - windowP) * 38}px) scale(${0.94 + windowP * 0.06})`,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(260px, 1fr))', minHeight: isMobile ? 'auto' : 'clamp(300px, 50vh, 430px)' }}>
            {/* 2x2 Google Meet Video Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: isMobile ? '7px' : '12px', padding: isMobile ? '8px' : '16px' }}>
              {participants.map((part, idx) => {
                const tileP = phase(p, 0.14 + idx * 0.06, 0.36 + idx * 0.06);
                return (
                  <motion.div
                    key={part.name}
                    animate={{
                      boxShadow: part.speaking ? `inset 0 0 0 2.5px ${part.accent}` : 'inset 0 0 0 1px rgba(255,255,255,0.06)',
                    }}
                    transition={{ duration: 0.3 }}
                    style={{
                      position: 'relative',
                      minHeight: isMobile ? '68px' : 'clamp(140px, 21vh, 180px)',
                      borderRadius: isMobile ? '9px' : '12px',
                      background: part.isYou && !videoOn ? '#17171a' : '#3c4043',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      opacity: tileP,
                      transform: `scale(${0.9 + tileP * 0.1})`,
                    }}
                  >
                    <div style={{ position: 'absolute', top: isMobile ? '6px' : '12px', right: isMobile ? '6px' : '12px', background: 'rgba(0,0,0,0.35)', borderRadius: '999px', padding: isMobile ? '2px 5px' : '4px 8px' }}>
                      <AudioWaveform color={part.accent} active={part.speaking} />
                    </div>

                    <motion.div
                      animate={part.speaking ? { scale: [1, 1.07, 1] } : { scale: 1 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        width: isMobile ? '30px' : '60px',
                        height: isMobile ? '30px' : '60px',
                        borderRadius: '50%',
                        background: part.isYou && !videoOn ? '#2d2e30' : part.avatarBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: '"Google Sans", "Inter", sans-serif',
                        fontWeight: 500,
                        fontSize: isMobile ? '12px' : '22px',
                        color: '#ffffff',
                        boxShadow: part.speaking ? `0 0 0 4px ${part.accent}33` : 'none',
                      }}
                    >
                      {part.isYou && !videoOn ? 'OFF' : part.name[0]}
                    </motion.div>

                    <div
                      style={{
                        position: 'absolute',
                        bottom: isMobile ? '5px' : '10px',
                        left: isMobile ? '7px' : '12px',
                        right: isMobile ? '7px' : '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '4px',
                        fontFamily: '"Inter", sans-serif',
                        fontSize: isMobile ? '9.5px' : '12px',
                        fontWeight: 500,
                        color: '#ffffff',
                        textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {part.name === 'Founder' && <Sparkles size={isMobile ? 9 : 12} color="#8ab4f8" />}
                        <span>{part.name}</span>
                        {!isMobile && <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '11px' }}>· {part.role}</span>}
                      </span>
                      <span
                        style={{
                          width: isMobile ? '16px' : '22px',
                          height: isMobile ? '16px' : '22px',
                          borderRadius: '50%',
                          background: part.isYou && muted ? 'rgba(234,67,53,0.88)' : 'rgba(0,0,0,0.42)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {part.isYou && muted ? <MicOff size={isMobile ? 9 : 12} color="#ffffff" /> : <Mic size={isMobile ? 9 : 12} color={part.speaking ? part.accent : '#e8eaed'} />}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Meet Side Panel: In-call messages */}
            <div
              style={{
                margin: isMobile ? '0 8px 8px' : '12px',
                background: '#ffffff',
                color: '#202124',
                borderRadius: '10px',
                padding: isMobile ? '9px 11px' : 'clamp(12px, 2vw, 18px)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: isMobile ? '6px' : '12px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '5px' : '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e8eaed', paddingBottom: isMobile ? '5px' : '10px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: '"Inter", sans-serif', fontWeight: 600, fontSize: isMobile ? '12.5px' : '15px' }}>
                    <MessageSquare size={isMobile ? 13 : 16} color="#1a73e8" />
                    <span>In-call messages</span>
                  </span>
                  <span style={{ fontFamily: 'Space Mono, monospace', fontSize: isMobile ? '9.5px' : '11px', color: '#d93025', fontWeight: 700 }}>● REC {mm}:{ss}</span>
                </div>

                <div style={{ fontSize: isMobile ? '11.5px' : '13px', lineHeight: 1.35 }}>
                  <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#5f6368', marginRight: isMobile ? '6px' : 0 }}>Founder{isMobile ? ':' : ''}</strong>
                  Hey — welcome to the studio.
                </div>

                <div style={{ fontSize: isMobile ? '11.5px' : '13px', lineHeight: 1.35 }}>
                  <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#5f6368', marginRight: isMobile ? '6px' : 0 }}>Strategist{isMobile ? ':' : ''}</strong>
                  So… what are we building together?
                </div>

                {selectedOption && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      style={{ alignSelf: 'flex-end', background: '#1a73e8', color: '#ffffff', padding: isMobile ? '4px 9px' : '7px 12px', borderRadius: '10px', fontSize: isMobile ? '11px' : '12.5px', fontWeight: 600 }}
                    >
                      {selectedOption}
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: isMobile ? '11.5px' : '13px', lineHeight: 1.35 }}>
                      <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#188038', marginRight: isMobile ? '5px' : 0 }}>Strategist{isMobile ? ':' : ''}</strong>
                      {OPTION_REPLIES[selectedOption]}
                    </motion.div>
                    {!isMobile && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ fontSize: '13px', lineHeight: 1.45 }}>
                        <strong style={{ display: 'block', fontSize: '11.5px', color: '#8430ce' }}>Tech Lead</strong>
                        Grab a slot below — the call&apos;s on us.
                      </motion.div>
                    )}
                  </>
                )}
              </div>

              <div style={{ borderTop: '1px solid #e8eaed', paddingTop: isMobile ? '6px' : '10px' }}>
                {!isMobile && <div style={{ fontSize: '11px', color: '#5f6368', marginBottom: '8px', fontWeight: 500 }}>Reply in chat:</div>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: isMobile ? '4px' : '6px' }}>
                  {(['Brand', 'Website', 'Content', 'Everything'] as ChatOption[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: isMobile ? '4px 9px' : '6px 12px',
                        borderRadius: '999px',
                        fontSize: isMobile ? '10.5px' : '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: selectedOption === opt ? '1px solid #1a73e8' : '1px solid #dadce0',
                        background: selectedOption === opt ? '#e8f0fe' : '#f1f3f4',
                        color: selectedOption === opt ? '#1a73e8' : '#202124',
                      }}
                    >
                      <span>{opt}</span>
                      <Send size={isMobile ? 9 : 11} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Integrated Google Meet Bottom Control Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: isMobile ? '7px 10px' : '11px 22px',
              background: '#202124',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              flexWrap: isMobile ? 'nowrap' : 'wrap',
              gap: isMobile ? '6px' : '12px',
            }}
          >
            {!isMobile && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: '"Inter", sans-serif', fontSize: '13px', color: '#e8eaed', fontWeight: 500 }}>
                <ShieldCheck size={15} color="#81c995" />
                <span>vryks.studio/session</span>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', width: isMobile ? '100%' : 'auto', gap: isMobile ? '6px' : '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: isMobile ? '6px 10px' : '9px 16px',
                  borderRadius: '999px',
                  background: muted ? '#ea4335' : '#3c4043',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: isMobile ? '11px' : '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {muted ? <MicOff size={isMobile ? 13 : 15} /> : <Mic size={isMobile ? 13 : 15} />}
                <span>{muted ? 'Unmute' : 'Mute'}</span>
              </button>
              <button
                type="button"
                onClick={() => setVideoOn((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: isMobile ? '6px 10px' : '9px 16px',
                  borderRadius: '999px',
                  background: videoOn ? '#3c4043' : '#ea4335',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: isMobile ? '11px' : '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {videoOn ? <Video size={isMobile ? 13 : 15} /> : <VideoOff size={isMobile ? 13 : 15} />}
                <span>{videoOn ? 'Video' : 'Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPresenting((s) => !s)}
                title="Present screen"
                style={{
                  width: isMobile ? '30px' : '38px',
                  height: isMobile ? '30px' : '38px',
                  borderRadius: '50%',
                  background: presenting ? '#8ab4f8' : '#3c4043',
                  color: presenting ? '#202124' : '#ffffff',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <MonitorUp size={isMobile ? 13 : 16} />
              </button>
              <button
                type="button"
                onClick={() => setHandRaised((h) => !h)}
                title="Raise hand"
                style={{
                  width: isMobile ? '30px' : '38px',
                  height: isMobile ? '30px' : '38px',
                  borderRadius: '50%',
                  background: handRaised ? '#fde293' : '#3c4043',
                  color: handRaised ? '#202124' : '#ffffff',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Hand size={isMobile ? 13 : 16} />
              </button>
              {!isMobile && (
                <button
                  type="button"
                  onClick={() => setSelectedOption('Everything')}
                  title="Send reaction"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: '#3c4043',
                    color: '#ffffff',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Smile size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={handleLeave}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: isMobile ? '6px 12px' : '9px 20px',
                  borderRadius: '999px',
                  background: '#ea4335',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: isMobile ? '11px' : '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <PhoneOff size={isMobile ? 13 : 15} />
                <span>Leave</span>
              </button>
            </div>

            {!isMobile && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: '#9aa0a6' }}>
                <Info size={16} color="#9aa0a6" />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Users size={15} color="#e8eaed" />
                  <span>4</span>
                </span>
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'rgba(138, 180, 248, 0.16)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageSquare size={15} color="#8ab4f8" />
                </span>
              </div>
            )}
          </div>

          <AnimatePresence>
            {leaveToast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                style={{
                  position: 'absolute',
                  bottom: '74px',
                  left: '24px',
                  background: '#303134',
                  border: '1px solid #eaff00',
                  color: '#ffffff',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  fontFamily: '"Apple Garamond", Georgia, serif',
                  fontStyle: 'italic',
                  fontSize: '15px',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.65)',
                }}
              >
                Nice try. The studio doesn&apos;t let go that easily.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   08 — SELECTED WORKS (100VH CONTINUOUS 3D CURVED WIREFRAME GALLERY TUNNEL)
   ═══════════════════════════════════════════════════════════════════════ */
interface WorkItem {
  client: string;
  scope: string;
  sector: string;
  year: string;
  mount: 'left' | 'right' | 'ceiling';
  accent: string;
  accentSecondary: string;
  metric: string;
  medium: string;
  summary: string;
  artStyle: 'afterglow' | 'topo' | 'prism' | 'pixel' | 'pulse' | 'cloud';
}

const SELECTED_WORKS: WorkItem[] = [
  {
    client: 'Northline Capital',
    scope: 'Brand Architecture & Flagship Web',
    sector: 'Finance',
    year: '2025',
    mount: 'right',
    accent: '#ff8a00',
    accentSecondary: '#f43f5e',
    metric: '+140% Qualified Inbound',
    medium: 'Identity System · WebGL · Flagship Film',
    summary: 'Institutional brand overhaul pairing a custom Three.js flagship with sharp investor narrative.',
    artStyle: 'afterglow',
  },
  {
    client: 'Maison Orro',
    scope: 'Identity & Spatial Campaign',
    sector: 'Luxury',
    year: '2025',
    mount: 'left',
    accent: '#38bdf8',
    accentSecondary: '#a855f7',
    metric: '4.2M Organic Reach',
    medium: 'Editorial Direction · Packaging · Motion',
    summary: 'Sculptural luxury direction uniting tactile product film with an elevated digital flagship.',
    artStyle: 'pixel',
  },
  {
    client: 'Kai Okafor',
    scope: 'Personal Brand & Keynote Stage',
    sector: 'Executive Identity',
    year: '2025',
    mount: 'ceiling',
    accent: '#22d3ee',
    accentSecondary: '#10b981',
    metric: '12 Keynotes Booked',
    medium: 'Narrative System · Live Stage Visuals',
    summary: 'Transformed an executive bio into a high-authority media engine with broadcast-grade stage films.',
    artStyle: 'topo',
  },
  {
    client: 'Halcyon Labs',
    scope: 'Launch Film + Interactive Platform',
    sector: 'Deep Tech',
    year: '2026',
    mount: 'right',
    accent: '#eaff00',
    accentSecondary: '#38bdf8',
    metric: '$28M Seed Oversubscribed',
    medium: '3D Visuals · Launch Site · Narrative',
    summary: 'Complex foundational AI infrastructure distilled into cinema-grade launch visuals and clear product story.',
    artStyle: 'prism',
  },
  {
    client: 'Pulse/9',
    scope: 'Performance Funnel & Launch Film',
    sector: 'D2C Consumer',
    year: '2025',
    mount: 'left',
    accent: '#ff3b5c',
    accentSecondary: '#fb923c',
    metric: '2.8x ROAS Lift',
    medium: 'Direct-Response Film · Funnel CRO',
    summary: 'High-velocity launch film paired with sub-second interactive product pages and creative sprint testing.',
    artStyle: 'pulse',
  },
  {
    client: 'Atelier Sol',
    scope: 'Art Direction & Seasonal Drop',
    sector: 'Fashion',
    year: '2026',
    mount: 'ceiling',
    accent: '#e2e8f0',
    accentSecondary: '#38bdf8',
    metric: 'Sold Out in 14h',
    medium: 'Spatial Lookbook · Cinema Direction',
    summary: 'Atmospheric campaign film and digital exhibition room built to cultivate anticipation pre-drop.',
    artStyle: 'cloud',
  },
];

const TUNNEL_Z_START = 4.2;
const TUNNEL_Z_END = -66;
const PANEL_Z_POSITIONS = [-7.5, -18.5, -29.5, -40.5, -51.5, -62.5];

function sampleTunnelCenter(z: number): THREE.Vector3 {
  const x = Math.sin(z * 0.072) * 3.8 + Math.cos(z * 0.034) * 1.1 - 1.1;
  const y = Math.sin(z * 0.048) * 0.42;
  return new THREE.Vector3(x, y, z);
}

function sampleTunnelFrame(z: number) {
  const pos = sampleTunnelCenter(z);
  const ahead = sampleTunnelCenter(z - 0.6);
  const forward = ahead.clone().sub(pos).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  return { pos, forward, right, up };
}

function createExhibitionArtworkCanvas(work: WorkItem, index: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#07080d';
  ctx.fillRect(0, 0, w, h);

  if (work.artStyle === 'afterglow') {
    const g = ctx.createRadialGradient(w * 0.62, h * 0.48, 20, w * 0.56, h * 0.5, w * 0.6);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.28, work.accent);
    g.addColorStop(0.65, work.accentSecondary);
    g.addColorStop(1, '#090910');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (work.artStyle === 'pixel') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#070914');
    g.addColorStop(0.5, '#1e1b4b');
    g.addColorStop(1, '#090b12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 24; x < w - 24; x += 18) {
      const len = 80 + Math.sin(x * 0.08 + index) * 140 + (x % 5) * 28;
      const top = h * 0.5 - len * 0.5;
      const colG = ctx.createLinearGradient(0, top, 0, top + len);
      colG.addColorStop(0, 'transparent');
      colG.addColorStop(0.5, x % 36 === 0 ? work.accent : work.accentSecondary);
      colG.addColorStop(1, 'transparent');
      ctx.fillStyle = colG;
      ctx.fillRect(x, top, 6, len);
    }
  } else if (work.artStyle === 'topo') {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = work.accent;
    ctx.lineWidth = 2.6;
    for (let row = 0; row < 12; row++) {
      ctx.beginPath();
      const baseY = 36 + row * 31;
      for (let x = 0; x <= w; x += 14) {
        const y = baseY + Math.sin(x * 0.018 + row * 0.6) * 18 + Math.cos(x * 0.032 - row) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.35 + (row % 3) * 0.22;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (work.artStyle === 'prism') {
    const g = ctx.createLinearGradient(0, h, w, 0);
    g.addColorStop(0, '#060812');
    g.addColorStop(0.45, '#0c4a6e');
    g.addColorStop(1, '#060812');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = work.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.16);
    ctx.lineTo(w * 0.28, h * 0.78);
    ctx.lineTo(w * 0.72, h * 0.78);
    ctx.closePath();
    ctx.stroke();
    const beamG = ctx.createLinearGradient(w * 0.1, h * 0.45, w * 0.9, h * 0.45);
    beamG.addColorStop(0, work.accentSecondary);
    beamG.addColorStop(0.5, '#ffffff');
    beamG.addColorStop(1, work.accent);
    ctx.fillStyle = beamG;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(0, h * 0.43, w, h * 0.14);
    ctx.globalAlpha = 1;
  } else if (work.artStyle === 'pulse') {
    const g = ctx.createRadialGradient(w * 0.45, h * 0.5, 10, w * 0.45, h * 0.5, w * 0.55);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.22, work.accent);
    g.addColorStop(0.6, work.accentSecondary);
    g.addColorStop(1, '#08070d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let r = 60; r < 260; r += 44) {
      ctx.beginPath();
      ctx.arc(w * 0.45, h * 0.5, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, w * 0.62);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.35, 'rgba(148,163,184,0.48)');
    g.addColorStop(0.75, 'rgba(30,41,59,0.75)');
    g.addColorStop(1, '#05070d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle architectural corner metadata plate inside artwork
  const fade = ctx.createLinearGradient(0, h * 0.62, 0, h);
  fade.addColorStop(0, 'transparent');
  fade.addColorStop(1, 'rgba(4,5,9,0.78)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`0${index + 1} · ${work.sector.toUpperCase()}`, 26, h - 56);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Space Grotesk", "Helvetica Neue", sans-serif';
  ctx.fillText(work.client, 26, h - 22);

  return canvas;
}

export function SelectedWorksSection({ scrollProgress = 0.5 }: { scrollProgress?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const targetPRef = useRef(clamp01(scrollProgress));
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [selectedWorkIdx, setSelectedWorkIdx] = useState<number | null>(null);
  const [hoveredWorkIdx, setHoveredWorkIdx] = useState<number | null>(null);

  useEffect(() => {
    targetPRef.current = clamp01(scrollProgress);
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(width < height ? 68 : 58, width / Math.max(1, height), 0.1, 140);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 1.6));
    container.appendChild(renderer.domElement);

    // ─── Curved Wireframe Tunnel Mesh (floor, ceiling, walls) ──────────────
    const halfW = 4.9;
    const halfH = 3.1;
    const zSteps = 46;
    const zMin = 6;
    const zMax = -82;
    const hSubdivs = 7;
    const vSubdivs = 5;

    const gridPositions: number[] = [];
    const gridColors: number[] = [];

    const pushSeg = (a: THREE.Vector3, b: THREE.Vector3, alphaA: number, alphaB: number) => {
      gridPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      gridColors.push(alphaA * 0.85, alphaA * 0.92, alphaA, alphaB * 0.85, alphaB * 0.92, alphaB);
    };

    // Precompute perimeter points per slice so adjacent slices connect cleanly into rails & ribs
    const ringPoints = (frame: ReturnType<typeof sampleTunnelFrame>) => {
      const pts: THREE.Vector3[] = [];
      const corner = (lx: number, ly: number) =>
        frame.pos
          .clone()
          .addScaledVector(frame.right, lx)
          .addScaledVector(frame.up, ly);
      for (let i = 0; i < hSubdivs; i++) pts.push(corner(-halfW + (2 * halfW * i) / hSubdivs, halfH));
      for (let i = 0; i < vSubdivs; i++) pts.push(corner(halfW, halfH - (2 * halfH * i) / vSubdivs));
      for (let i = 0; i < hSubdivs; i++) pts.push(corner(halfW - (2 * halfW * i) / hSubdivs, -halfH));
      for (let i = 0; i < vSubdivs; i++) pts.push(corner(-halfW, -halfH + (2 * halfH * i) / vSubdivs));
      return pts;
    };

    const slices: THREE.Vector3[][] = [];
    const sliceFade: number[] = [];
    for (let s = 0; s <= zSteps; s++) {
      const t = s / zSteps;
      const z = zMin + (zMax - zMin) * t;
      slices.push(ringPoints(sampleTunnelFrame(z)));
      const fade = Math.max(0.06, 0.34 * (1 - t * 0.72));
      sliceFade.push(fade);
    }

    for (let s = 0; s <= zSteps; s++) {
      const ring = slices[s];
      const f = sliceFade[s];
      for (let i = 0; i < ring.length; i++) {
        pushSeg(ring[i], ring[(i + 1) % ring.length], f, f);
        if (s < zSteps) {
          pushSeg(ring[i], slices[s + 1][i], f, sliceFade[s + 1]);
        }
      }
    }

    const tunnelGeo = new THREE.BufferGeometry();
    tunnelGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3));
    tunnelGeo.setAttribute('color', new THREE.Float32BufferAttribute(gridColors, 3));
    const tunnelMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tunnelWireframe = new THREE.LineSegments(tunnelGeo, tunnelMat);
    scene.add(tunnelWireframe);

    // ─── Mounted Lightbox Project Panels Integrated Into Tunnel Bays ──────
    const panelMeshes: THREE.Mesh[] = [];
    const panelTextures: THREE.Texture[] = [];
    const panelGeos: THREE.BufferGeometry[] = [];
    const panelMats: THREE.Material[] = [];

    // Shared radial glow texture reused across all panels (GPU texture savings)
    const sharedGlowCanvas = document.createElement('canvas');
    sharedGlowCanvas.width = 96;
    sharedGlowCanvas.height = 96;
    const sgCtx = sharedGlowCanvas.getContext('2d');
    if (sgCtx) {
      const rg = sgCtx.createRadialGradient(48, 48, 4, 48, 48, 48);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)');
      rg.addColorStop(0.48, 'rgba(255,255,255,0.28)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      sgCtx.fillStyle = rg;
      sgCtx.fillRect(0, 0, 96, 96);
    }
    const sharedGlowTex = new THREE.CanvasTexture(sharedGlowCanvas);
    panelTextures.push(sharedGlowTex);

    const bayStrutPositions: number[] = [];
    const bayStrutColors: number[] = [];

    SELECTED_WORKS.forEach((work, idx) => {
      const zPos = PANEL_Z_POSITIONS[idx];
      const frame = sampleTunnelFrame(zPos);
      const artCanvas = createExhibitionArtworkCanvas(work, idx);

      const tex = new THREE.CanvasTexture(artCanvas);
      tex.needsUpdate = true;
      panelTextures.push(tex);

      const panelW = work.mount === 'ceiling' ? 4.1 : 4.35;
      const panelH = work.mount === 'ceiling' ? 2.55 : 2.8;
      const pGeo = new THREE.PlaneGeometry(panelW, panelH, 8, 4);

      // Gently curve the panel surface into the tunnel's cylindrical bay curvature
      const posAttr = pGeo.attributes.position;
      for (let v = 0; v < posAttr.count; v++) {
        const lx = posAttr.getX(v);
        const normX = lx / (panelW * 0.5);
        posAttr.setZ(v, -normX * normX * 0.24);
      }
      pGeo.computeVertexNormals();
      panelGeos.push(pGeo);

      const pMat = new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
      });
      panelMats.push(pMat);

      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.userData = { workIdx: idx };

      // Architectural glowing bay frame attached directly to the panel
      const frameGeo = new THREE.EdgesGeometry(pGeo, 25);
      panelGeos.push(frameGeo);
      const frameMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(work.accent),
        transparent: true,
        opacity: 0.62,
      });
      panelMats.push(frameMat);
      const frameLines = new THREE.LineSegments(frameGeo, frameMat);
      mesh.add(frameLines);

      // Glow spill quad directly behind the panel on the corridor surface
      const gGeo = new THREE.PlaneGeometry(panelW * 1.45, panelH * 1.45);
      panelGeos.push(gGeo);
      const gMat = new THREE.MeshBasicMaterial({
        map: sharedGlowTex,
        color: new THREE.Color(work.accent),
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      panelMats.push(gMat);
      const glowMesh = new THREE.Mesh(gGeo, gMat);

      // Anchor panel cleanly inside left wall, right wall, or ceiling bay angled toward camera
      const basis = new THREE.Matrix4().makeBasis(frame.right, frame.up, frame.forward.clone().negate());
      const basisQuat = new THREE.Quaternion().setFromRotationMatrix(basis);

      let wallAnchorX = 0;
      let wallAnchorY = 0;

      if (work.mount === 'right') {
        wallAnchorX = halfW;
        wallAnchorY = 0.1;
        mesh.position.copy(frame.pos).addScaledVector(frame.right, halfW - 1.15).addScaledVector(frame.up, 0.1);
        mesh.quaternion.copy(basisQuat).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI * 0.28));
        glowMesh.position.copy(mesh.position).addScaledVector(frame.right, 0.12);
        glowMesh.quaternion.copy(mesh.quaternion);
      } else if (work.mount === 'left') {
        wallAnchorX = -halfW;
        wallAnchorY = 0.1;
        mesh.position.copy(frame.pos).addScaledVector(frame.right, -halfW + 1.15).addScaledVector(frame.up, 0.1);
        mesh.quaternion.copy(basisQuat).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.28));
        glowMesh.position.copy(mesh.position).addScaledVector(frame.right, -0.12);
        glowMesh.quaternion.copy(mesh.quaternion);
      } else {
        wallAnchorX = 0;
        wallAnchorY = halfH;
        mesh.position.copy(frame.pos).addScaledVector(frame.up, halfH - 0.82);
        mesh.quaternion.copy(basisQuat).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI * 0.22));
        glowMesh.position.copy(mesh.position).addScaledVector(frame.up, 0.1);
        glowMesh.quaternion.copy(mesh.quaternion);
      }

      // Connect 4 panel corners with structural wireframe struts back to the tunnel ribs
      mesh.updateMatrixWorld(true);
      const accentColor = new THREE.Color(work.accent);
      const corners = [
        new THREE.Vector3(-panelW * 0.5, panelH * 0.5, -0.24),
        new THREE.Vector3(panelW * 0.5, panelH * 0.5, -0.24),
        new THREE.Vector3(panelW * 0.5, -panelH * 0.5, -0.24),
        new THREE.Vector3(-panelW * 0.5, -panelH * 0.5, -0.24),
      ];
      corners.forEach((c) => {
        const worldC = c.clone().applyMatrix4(mesh.matrixWorld);
        const ribZ = work.mount === 'ceiling' ? zPos : zPos + (c.x >= 0 ? 1.2 : -1.2);
        const ribFrame = sampleTunnelFrame(ribZ);
        const anchor = ribFrame.pos
          .clone()
          .addScaledVector(ribFrame.right, work.mount === 'ceiling' ? c.x * 0.95 : wallAnchorX)
          .addScaledVector(ribFrame.up, work.mount === 'ceiling' ? wallAnchorY : Math.max(-halfH, Math.min(halfH, wallAnchorY + c.y * 0.85)));
        bayStrutPositions.push(worldC.x, worldC.y, worldC.z, anchor.x, anchor.y, anchor.z);
        bayStrutColors.push(
          accentColor.r * 0.7,
          accentColor.g * 0.7,
          accentColor.b * 0.7,
          0.35,
          0.42,
          0.55
        );
      });

      scene.add(glowMesh);
      scene.add(mesh);
      panelMeshes.push(mesh);
    });

    const strutGeo = new THREE.BufferGeometry();
    strutGeo.setAttribute('position', new THREE.Float32BufferAttribute(bayStrutPositions, 3));
    strutGeo.setAttribute('color', new THREE.Float32BufferAttribute(bayStrutColors, 3));
    panelGeos.push(strutGeo);
    const strutMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    panelMats.push(strutMat);
    scene.add(new THREE.LineSegments(strutGeo, strutMat));

    // ─── Raycasting & Smooth Spline Camera Glide Loop ───────────────────────
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let smoothP = targetPRef.current;
    let pointerX = 0;
    let pointerY = 0;
    let currentHovered = -1;
    let activeReported = -1;
    let rafId = 0;
    let clockT = 0;

    const handleMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerNdc.set(pointerX, pointerY);
    };

    const handleClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(panelMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.workIdx as number;
        setSelectedWorkIdx(hitIdx);
      }
    };

    container.addEventListener('mousemove', handleMove, { passive: true });
    container.addEventListener('click', handleClick);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      clockT += 0.016;

      // Smooth damped camera glide down the curving tunnel
      smoothP += (targetPRef.current - smoothP) * 0.085;
      const camZ = TUNNEL_Z_START + (TUNNEL_Z_END + 6.5 - TUNNEL_Z_START) * smoothP;
      const curFrame = sampleTunnelFrame(camZ);
      const lookFrame = sampleTunnelFrame(camZ - 11.5);

      camera.position
        .copy(curFrame.pos)
        .addScaledVector(curFrame.right, pointerX * 0.52 + Math.sin(clockT * 0.4) * 0.06)
        .addScaledVector(curFrame.up, pointerY * 0.28 + Math.cos(clockT * 0.35) * 0.05);
      camera.lookAt(
        lookFrame.pos.x + pointerX * 0.85,
        lookFrame.pos.y + pointerY * 0.45,
        lookFrame.pos.z
      );

      // Update closest active artwork HUD readout
      let closestIdx = 0;
      let bestDist = Infinity;
      PANEL_Z_POSITIONS.forEach((pz, i) => {
        const dist = Math.abs(camZ - 6.5 - pz);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = i;
        }
      });
      if (closestIdx !== activeReported) {
        activeReported = closestIdx;
        setActiveWorkIdx(closestIdx);
      }

      // Raycast hover boost
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(panelMeshes, false);
      const hitIdx = hits.length > 0 ? (hits[0].object.userData.workIdx as number) : -1;
      if (hitIdx !== currentHovered) {
        currentHovered = hitIdx;
        setHoveredWorkIdx(hitIdx >= 0 ? hitIdx : null);
      }
      panelMeshes.forEach((m, i) => {
        const targetScale = i === currentHovered ? 1.07 : 1.0;
        m.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.14);
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.fov = nw < nh ? 68 : 58;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.25 : 1.6));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', handleMove);
      container.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      tunnelGeo.dispose();
      tunnelMat.dispose();
      panelGeos.forEach((g) => g.dispose());
      panelMats.forEach((m) => m.dispose());
      panelTextures.forEach((t) => t.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.12);
  const headerP = phase(p, 0.02, 0.16);
  const activeWork = SELECTED_WORKS[activeWorkIdx] ?? SELECTED_WORKS[0];
  const inspectedWork = selectedWorkIdx !== null ? SELECTED_WORKS[selectedWorkIdx] : null;

  return (
    <section
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#000000',
        color: '#f5f5f0',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(12, 20, 42, 0.22) 0%, rgba(0, 0, 0, 0.96) 76%)',
          pointerEvents: 'none',
        }}
      />

      {/* Fullscreen WebGL Three.js Curved Wireframe Exhibition Tunnel */}
      <div
        ref={mountRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          cursor: hoveredWorkIdx !== null ? 'pointer' : 'default',
        }}
      />

      {/* Top Centered Gallery Header HUD */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(4.4rem, 7.6vh, 5.4rem)',
          left: '50%',
          transform: `translateX(-50%) translateY(${(1 - headerP) * 18}px)`,
          zIndex: 10,
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: headerP,
          width: 'min(92vw, 680px)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10.5px',
            fontWeight: 600,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: 'rgba(245, 245, 240, 0.65)',
            marginBottom: '0.3rem',
          }}
        >
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#eaff00' }} />
          <span>Our Works</span>
        </div>
        <h2
          style={{
            fontFamily: '"Apple Garamond", "Space Grotesk", serif',
            fontWeight: 500,
            fontSize: 'clamp(2.1rem, 4.1vw, 3.6rem)',
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
            margin: 0,
            textShadow: '0 6px 26px rgba(0, 0, 0, 0.85)',
          }}
        >
          Proof, curated.
        </h2>
      </div>

      {/* Pinterest-Style Right Edge Vertical Depth Index Ruler */}
      <div
        className="hidden md:flex"
        style={{
          position: 'absolute',
          right: 'clamp(1.2rem, 2.5vw, 2.2rem)',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 12,
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '16px',
        }}
      >
        {SELECTED_WORKS.map((w, idx) => {
          const isActive = idx === activeWorkIdx;
          return (
            <button
              key={w.client}
              type="button"
              onClick={() => {
                setSelectedWorkIdx(idx);
                jumpToScene(0.605 + (idx / SELECTED_WORKS.length) * 0.11);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'transparent',
                border: 'none',
                padding: '2px 0',
                cursor: 'pointer',
                color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.42)',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '9.5px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                transition: 'color 0.2s ease',
              }}
            >
              <span>{w.client}</span>
              <span
                style={{
                  width: isActive ? '26px' : '12px',
                  height: '1.5px',
                  background: isActive ? '#eaff00' : 'rgba(255, 255, 255, 0.28)',
                  transition: 'width 0.25s ease, background 0.25s ease',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Pinterest-Style Bottom-Left Live Piece Title & Micro Metadata Readout */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(4.4rem, 4vh, 2.5rem)',
          left: 'clamp(1rem, 3.4vw, 3rem)',
          right: 'clamp(1rem, 3.4vw, 3rem)',
          zIndex: 10,
          maxWidth: '520px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10.5px',
            letterSpacing: '0.16em',
            color: activeWork.accent,
            marginBottom: '4px',
          }}
        >
          0{activeWorkIdx + 1} / 0{SELECTED_WORKS.length}
        </div>
        <button
          type="button"
          onClick={() => setSelectedWorkIdx(activeWorkIdx)}
          style={{
            pointerEvents: 'auto',
            background: 'transparent',
            border: 'none',
            padding: 0,
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <h3
            style={{
              fontFamily: '"Space Grotesk", "Helvetica Neue", sans-serif',
              fontWeight: 700,
              fontSize: 'clamp(1.8rem, 3.5vw, 3.1rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              margin: '0 0 6px 0',
              textShadow: '0 6px 26px rgba(0, 0, 0, 0.85)',
            }}
          >
            {activeWork.client}
          </h3>
        </button>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(226, 232, 240, 0.72)',
          }}
        >
          {activeWork.sector} · {activeWork.scope} · {activeWork.year}
        </div>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '9px',
            letterSpacing: '0.16em',
            color: 'rgba(255, 255, 255, 0.36)',
            marginTop: '10px',
            textTransform: 'uppercase',
          }}
        >
          SCROLL TO GLIDE THE TUNNEL · CLICK A PIECE TO INSPECT
        </div>
      </div>

      {/* Bottom-Right Direct Action Button */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(1rem, 3.2vh, 2.5rem)',
          right: 'clamp(1rem, 3.4vw, 3rem)',
          zIndex: 12,
        }}
      >
        <button
          type="button"
          onClick={() => jumpToScene(0.56)}
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '11px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '10px 22px',
            borderRadius: '999px',
            background: '#eaff00',
            color: '#050505',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.65)',
          }}
        >
          Start the story →
        </button>
      </div>

      {/* Exhibition Detail Modal — Dark Slate Folder-Glass Window UI inspired by Ref Img 2 */}
      <AnimatePresence>
        {inspectedWork && selectedWorkIdx !== null && (
          <motion.div
            key="work-inspector"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            onClick={() => setSelectedWorkIdx(null)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 40,
              background: 'rgba(3, 5, 10, 0.82)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(1rem, 4vw, 2.5rem)',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 12, opacity: 0, transition: { duration: 0.16 } }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '560px',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                background:
                  'radial-gradient(ellipse at 18% 0%, rgba(37, 99, 235, 0.22) 0%, transparent 52%), radial-gradient(ellipse at 92% 100%, rgba(14, 165, 233, 0.12) 0%, transparent 45%), linear-gradient(175deg, #131823 0%, #0a0d14 100%)',
                boxShadow: '0 34px 90px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                padding: 'clamp(1.2rem, 2.8vw, 1.75rem)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(1rem, 2.2vh, 1.4rem)',
              }}
            >
              {/* Micro Dot Matrix Texture Overlay */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
                  backgroundSize: '11px 11px',
                  maskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.25) 45%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.25) 45%, transparent 100%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Circular Top-Right Close Button */}
              <button
                type="button"
                aria-label="Close exhibition detail"
                onClick={() => setSelectedWorkIdx(null)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  zIndex: 4,
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'rgba(255, 255, 255, 0.78)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, transform 0.2s ease',
                }}
              >
                <X size={14} />
              </button>

              {/* Top Header Row: 3D Tactile Folder Badge + Bold Sans Title & Subtitle */}
              <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '16px', paddingRight: '34px' }}>
                {/* Tactile Glowing Folder-Card Emblem */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    width: '64px',
                    height: '58px',
                    flexShrink: 0,
                  }}
                >
                  {/* Folder Rear Tab */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '32px',
                      height: '14px',
                      borderTopLeftRadius: '8px',
                      borderTopRightRadius: '6px',
                      background: `linear-gradient(180deg, #1d4ed8 0%, ${inspectedWork.accentSecondary} 100%)`,
                      opacity: 0.9,
                    }}
                  />
                  {/* Folder Inner Paper Peek */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '6px',
                      left: '5px',
                      right: '5px',
                      height: '18px',
                      borderRadius: '6px',
                      background: 'linear-gradient(180deg, #f8fafc 0%, #cbd5e1 100%)',
                      opacity: 0.92,
                    }}
                  />
                  {/* Luminous Front Folder Plate */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      insetInline: 0,
                      bottom: 0,
                      borderRadius: '12px',
                      background: `linear-gradient(160deg, #60a5fa 0%, #2563eb 56%, #1e40af 100%)`,
                      borderTop: '1px solid rgba(255, 255, 255, 0.48)',
                      boxShadow: `0 12px 28px -6px rgba(37, 99, 235, 0.65), 0 0 18px ${inspectedWork.accent}28`,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      padding: '6px 8px',
                    }}
                  >
                    <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
                      0{selectedWorkIdx + 1}
                    </span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: inspectedWork.accent, boxShadow: `0 0 6px ${inspectedWork.accent}` }} />
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div style={{ minWidth: 0 }}>
                  <h3
                    style={{
                      fontFamily: '"Space Grotesk", "Inter", sans-serif',
                      fontWeight: 700,
                      fontSize: 'clamp(1.3rem, 2.2vw, 1.7rem)',
                      lineHeight: 1.1,
                      letterSpacing: '-0.025em',
                      color: '#ffffff',
                      margin: '0 0 4px 0',
                    }}
                  >
                    {inspectedWork.client}
                  </h3>
                  <p
                    style={{
                      fontFamily: '"Inter", "Helvetica Neue", sans-serif',
                      fontSize: '12.5px',
                      color: 'rgba(148, 163, 184, 0.86)',
                      margin: 0,
                      lineHeight: 1.35,
                    }}
                  >
                    {inspectedWork.sector} · {inspectedWork.scope} · {inspectedWork.year}
                  </p>
                </div>
              </div>

              {/* Lower Recessed Obsidian Content Well (mirroring Ref Img 2 dropzone well) */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  borderRadius: '16px',
                  background: 'rgba(5, 7, 12, 0.84)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                  boxShadow: 'inset 0 2px 18px rgba(0, 0, 0, 0.65)',
                  padding: 'clamp(1.1rem, 2.5vw, 1.5rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '12px',
                }}
              >
                <p
                  style={{
                    fontFamily: '"Inter", "Helvetica Neue", sans-serif',
                    fontSize: '13.5px',
                    lineHeight: 1.55,
                    color: 'rgba(226, 232, 240, 0.88)',
                    margin: 0,
                    maxWidth: '420px',
                  }}
                >
                  {inspectedWork.summary}
                </p>

                <div
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.07)',
                    fontSize: '11.5px',
                    textAlign: 'left',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9px', color: 'rgba(148, 163, 184, 0.68)', letterSpacing: '0.12em', marginBottom: '2px' }}>
                      MEDIUM
                    </div>
                    <div style={{ color: '#e2e8f0', fontWeight: 500 }}>{inspectedWork.medium}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '9px', color: 'rgba(148, 163, 184, 0.68)', letterSpacing: '0.12em', marginBottom: '2px' }}>
                      OUTCOME
                    </div>
                    <div style={{ color: '#38bdf8', fontWeight: 700 }}>{inspectedWork.metric}</div>
                  </div>
                </div>

                {/* Luminous Blue Central Pill CTA + Subtle Next Trigger */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWorkIdx(null);
                      jumpToScene(0.56);
                    }}
                    style={{
                      padding: '10px 24px',
                      borderRadius: '999px',
                      background: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 65%, #1d4ed8 100%)',
                      border: '1px solid rgba(186, 230, 253, 0.45)',
                      color: '#ffffff',
                      fontFamily: '"Inter", "Helvetica Neue", sans-serif',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 8px 26px rgba(14, 165, 233, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
                      transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
                    }}
                  >
                    Start similar project →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedWorkIdx((selectedWorkIdx + 1) % SELECTED_WORKS.length)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      padding: '9px 15px',
                      borderRadius: '999px',
                      color: 'rgba(226, 232, 240, 0.78)',
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '10px',
                      letterSpacing: '0.1em',
                      cursor: 'pointer',
                      transition: 'background 0.22s ease, color 0.22s ease',
                    }}
                  >
                    NEXT PIECE →
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   09 — MANIFESTO (100VH · "OUR MANIFESTO" AT TOP · SCROLL WORD-BY-WORD)
   ═══════════════════════════════════════════════════════════════════════ */
function VictorianFlourish({ color, flip = false }: { color: string; flip?: boolean }) {
  return (
    <svg width="340" height="28" viewBox="0 0 340 28" fill="none" style={{ transform: flip ? 'scaleY(-1)' : undefined, opacity: 0.78, maxWidth: '80vw' }}>
      <line x1="0" y1="14" x2="122" y2="14" stroke={color} strokeWidth="0.9" />
      <line x1="218" y1="14" x2="340" y2="14" stroke={color} strokeWidth="0.9" />
      <path d="M122 14 C132 14 134 4 144 4 C150 4 152 10 147 13 C143 15 138 11 142 8" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M218 14 C208 14 206 4 196 4 C190 4 188 10 193 13 C197 15 202 11 198 8" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
      <polygon points="170,3 179,14 170,25 161,14" stroke={color} strokeWidth="1.1" fill="none" />
      <circle cx="154" cy="14" r="2" fill={color} />
      <circle cx="186" cy="14" r="2" fill={color} />
    </svg>
  );
}

const MANIFESTO_WORDS: { text: string; italic?: boolean }[] = [
  { text: 'We' }, { text: 'believe' }, { text: 'a' }, { text: 'brand' }, { text: 'is' }, { text: 'a' },
  { text: 'film', italic: true }, { text: 'people' }, { text: 'choose' }, { text: 'to' }, { text: 'keep' },
  { text: 'watching.' }, { text: 'So' }, { text: 'we' }, { text: 'write' }, { text: 'it' }, { text: 'like' },
  { text: 'cinema,', italic: true }, { text: 'design' }, { text: 'it' }, { text: 'like' },
  { text: 'architecture,', italic: true }, { text: 'build' }, { text: 'it' }, { text: 'like' },
  { text: 'software', italic: true }, { text: 'and' }, { text: 'measure' }, { text: 'it' }, { text: 'like' },
  { text: 'a' }, { text: 'funnel.', italic: true }, { text: 'Everything' }, { text: 'else' }, { text: 'is' },
  { text: 'decoration' }, { text: '—' }, { text: 'and' }, { text: "we're" }, { text: 'very' }, { text: 'good' },
  { text: 'at' }, { text: 'decoration', italic: true }, { text: 'too.' },
];

export function ManifestoSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const containerRef = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const spotPosRef = useRef({ x: 0, y: 0 });
  const spotRadiusMV = useMotionValue(0);
  const [textHovered, setTextHovered] = useState(false);

  const applyClipPath = (r: number) => {
    const el = spotRef.current;
    if (!el) return;
    el.style.clipPath = `circle(${r.toFixed(1)}px at ${spotPosRef.current.x.toFixed(1)}px ${spotPosRef.current.y.toFixed(1)}px)`;
  };

  useEffect(() => {
    const unsub = spotRadiusMV.on('change', applyClipPath);
    return () => unsub();
  }, [spotRadiusMV]);

  useEffect(() => {
    const controls = animate(spotRadiusMV, textHovered ? 72 : 0, {
      duration: 0.40,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [textHovered, spotRadiusMV]);

  const syncSpotCoords = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    spotPosRef.current = { x: clientX - rect.left, y: clientY - rect.top };
    applyClipPath(spotRadiusMV.get());
  };

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    syncSpotCoords(e.clientX, e.clientY);
  };

  const enterText = (e: React.MouseEvent<HTMLElement>) => {
    syncSpotCoords(e.clientX, e.clientY);
    setTextHovered(true);
    setCursor('hover');
  };

  const leaveText = () => {
    setTextHovered(false);
    setCursor('explore');
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.12);

  const renderBody = (isInverted: boolean) => {
    const fg = isInverted ? '#050505' : '#ffffff';
    const muted = isInverted ? 'rgba(5,5,5,0.75)' : 'rgba(255,255,255,0.75)';
    const titleP = phase(p, 0.02, 0.16);

    return (
      <div
        style={{
          maxWidth: '960px',
          width: '100%',
          height: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.2rem',
        }}
      >
        {/* Top-pinned Title + Top Victorian Ornament */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <h2
            onMouseEnter={isInverted ? undefined : enterText}
            onMouseMove={isInverted ? undefined : handleMove}
            onMouseLeave={isInverted ? undefined : leaveText}
            style={{
              fontFamily: '"Apple Garamond", "Space Grotesk", serif',
              fontWeight: 500,
              fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)',
              color: fg,
              margin: 0,
              letterSpacing: '-0.02em',
              opacity: titleP,
              transform: `translateY(${(1 - titleP) * 14}px)`,
              cursor: 'default',
            }}
          >
            Our manifesto
          </h2>
          <VictorianFlourish color={muted} />
        </div>

        {/* Word-by-Word Scroll Reveal Body — triggers big highlight strictly on text hover */}
        <div
          onMouseEnter={isInverted ? undefined : enterText}
          onMouseMove={isInverted ? undefined : handleMove}
          onMouseLeave={isInverted ? undefined : leaveText}
          onTouchStart={
            isInverted
              ? undefined
              : (e) => {
                  const t = e.touches[0];
                  if (t) {
                    syncSpotCoords(t.clientX, t.clientY);
                    setTextHovered(true);
                  }
                }
          }
          onTouchEnd={isInverted ? undefined : leaveText}
          style={{
            textAlign: 'center',
            color: fg,
            fontFamily: '"Space Grotesk", "Helvetica Neue", sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(1.32rem, 3.2vw, 2.9rem)',
            lineHeight: 1.24,
            letterSpacing: '-0.025em',
            padding: '0.35em 0.5em',
            cursor: 'default',
          }}
        >
          {MANIFESTO_WORDS.map((w, idx) => {
            const wordStart = 0.08 + (idx / MANIFESTO_WORDS.length) * 0.58;
            const wp = phase(p, wordStart, wordStart + 0.08);
            return (
              <span
                key={idx}
                style={{
                  display: 'inline-block',
                  marginRight: '0.26em',
                  opacity: isInverted ? wp : 0.14 + wp * 0.86,
                  transform: `translateY(${(1 - wp) * 10}px)`,
                  filter: `blur(${(1 - wp) * 3}px)`,
                  fontFamily: w.italic ? '"Apple Garamond", Georgia, serif' : undefined,
                  fontStyle: w.italic ? 'italic' : undefined,
                  fontWeight: w.italic ? 400 : 700,
                  transition: 'opacity 0.08s linear',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Bottom Attribution + Bottom Victorian Ornament */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <div
            onMouseEnter={isInverted ? undefined : enterText}
            onMouseMove={isInverted ? undefined : handleMove}
            onMouseLeave={isInverted ? undefined : leaveText}
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '10px',
              letterSpacing: '0.22em',
              color: muted,
              textTransform: 'uppercase',
              opacity: phase(p, 0.55, 0.72),
              cursor: 'default',
            }}
          >
            — The VRYKS studio, everywhere at once
          </div>
          <VictorianFlourish color={muted} flip />
        </div>
      </div>
    );
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={leaveText}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'radial-gradient(ellipse at 50% 45%, #1936ff 0%, #0e2aff 60%, #0818b8 100%)',
        padding: 'clamp(4.4rem, 6.5vh, 4.5rem) clamp(1.1rem, 4vw, 3rem) clamp(1.5rem, 4vh, 3rem)',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      {renderBody(false)}

      <div
        ref={spotRef}
        aria-hidden="true"
        data-text-hovered={textHovered ? 'true' : 'false'}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'radial-gradient(ellipse at 50% 45%, #f4ff52 0%, #eaff00 70%, #d4eb00 100%)',
          padding: 'clamp(4.4rem, 6.5vh, 4.5rem) clamp(1.1rem, 4vw, 3rem) clamp(1.5rem, 4vh, 3rem)',
          pointerEvents: 'none',
          clipPath: 'circle(0px at 50% 50%)',
          willChange: 'clip-path',
        }}
      >
        {renderBody(true)}
      </div>
    </section>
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

const FLIGHTS: ClientFlight[] = [
  { time: '06:40', flight: 'VK104', client: 'Halcyon Labs', hub: 'SFO', gate: 'A12', status: 'Launched' },
  { time: '07:15', flight: 'VK215', client: 'Maison Orro', hub: 'PAR', gate: 'B34', status: 'Boarding' },
  { time: '08:05', flight: 'VK308', client: 'Northline', hub: 'NYC', gate: 'C56', status: 'On Time' },
  { time: '08:50', flight: 'VK412', client: 'Kai Okafor', hub: 'LON', gate: 'D78', status: 'Departed' },
  { time: '09:30', flight: 'VK501', client: 'Pulse/9', hub: 'SIN', gate: 'E90', status: 'Gate Open' },
  { time: '10:10', flight: 'VK618', client: 'Atelier Sol', hub: 'DXB', gate: 'F12', status: 'Boarding' },
  { time: '11:00', flight: 'VK704', client: 'Orbit Health', hub: 'BER', gate: 'G18', status: 'On Time' },
  { time: '11:45', flight: 'VK745', client: 'Kappa Motors', hub: 'TYO', gate: 'H24', status: 'Launched' },
  { time: '12:20', flight: 'VK820', client: 'Sable & Co', hub: 'DXB', gate: 'J36', status: 'Departed' },
  { time: '13:05', flight: 'VK865', client: 'Verdant Foods', hub: 'BOM', gate: 'K42', status: 'Boarding' },
  { time: '13:50', flight: 'VK910', client: 'Dr. Mira Sen', hub: 'LON', gate: 'L58', status: 'On Time' },
  { time: '14:30', flight: 'VK942', client: 'Arcwave', hub: 'BER', gate: 'M64', status: 'Gate Open' },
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

export function ClienteleSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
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

  useEffect(() => {
    if (hoveredRow) return;
    const id = setInterval(() => setPage((pg) => (pg + 1) % TOTAL_FLIGHT_PAGES), 4800);
    return () => clearInterval(id);
  }, [hoveredRow]);

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.14);
  const headP = phase(p, 0.04, 0.28);
  const tvScale = isMobile ? 1 : 1.06 - 0.06 * phase(p, 0.0, 0.45);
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
        fontFamily: '"Helvetica Neue", "Inter", Arial, sans-serif',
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
              GLOBAL CLIENT TERMINAL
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
              const statusColor = terminalStatusColor(f.status);
              const isRowHot = hoveredRow === f.client;
              return (
                <motion.div
                  key={f.flight}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: rIdx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setHoveredRow(f.client)}
                  onMouseLeave={() => setHoveredRow(null)}
                  style={{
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
                    {f.time}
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
                      {f.flight}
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
                      {f.client}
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
                    {f.gate}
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
                    {f.status}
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
          opacity: headP,
          transform: `translateY(${(1 - headP) * 14}px)`,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'Space Mono, monospace',
            fontSize: '11px',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#dfb757',
            textShadow: '0 2px 16px rgba(0,0,0,0.9)',
          }}
        >
          <motion.span
            animate={{ opacity: [1, 0.25, 1], scale: [1, 1.3, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#dfb757', display: 'inline-block' }}
          />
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
            padding: 'clamp(96px, 14vh, 118px) 12px 24px',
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
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', userSelect: 'none' }}
          />

          <div
            style={{
              position: 'absolute',
              left: '12.6%',
              right: '12.6%',
              top: '26.1%',
              bottom: '22.3%',
              containerType: 'inline-size',
            }}
          >
            {renderTerminalBoard()}
          </div>
        </div>
      )}
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   11 — WORD ON THE STREET (100VH FULL-BLEED CRT EMERALD FELT TABLE)
   ═══════════════════════════════════════════════════════════════════════ */
const INITIAL_HAND = [
  { rank: 'A', suit: '♠', red: false, quote: '"They didn\'t redesign our brand. They re-cast it. Pipeline doubled in a quarter."', author: 'Ananya R.', role: 'CMO, Northline Capital' },
  { rank: 'K', suit: '♥', red: true, quote: '"The only agency where the founder was on every single call. Every one."', author: 'Luca M.', role: 'Founder, Maison Orro' },
  { rank: 'Q', suit: '♦', red: true, quote: '"Our launch film did more for sales than a year of paid ads."', author: 'Sara K.', role: 'Head of Growth, Halcyon Labs' },
  { rank: 'J', suit: '♣', red: false, quote: '"They turned my LinkedIn from a CV into a stage. Keynotes followed."', author: 'Kai O.', role: 'Speaker & Advisor' },
  { rank: '10', suit: '♠', red: false, quote: '"Design, code, content — one team, zero hand-offs. Genuinely rare."', author: 'Dev P.', role: 'COO, Pulse/9' },
];

export function WordOnTheStreetSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [cards, setCards] = useState(INITIAL_HAND);
  const [manualFlips, setManualFlips] = useState<Record<string, boolean>>({});
  const [dealNonce, setDealNonce] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const toggleFlip = (rank: string, currentlyFaceUp: boolean) =>
    setManualFlips((prev) => ({ ...prev, [rank]: !currentlyFaceUp }));

  const shuffleDeal = () => {
    setManualFlips({});
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
    setDealNonce((n) => n + 1);
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.14);
  const headP = phase(p, 0.04, 0.25);

  // Card-game choreography:
  // 0.04..0.24 = Stacked face-down riffle/shuffle
  // 0.22..0.44 = Deal outward into poker hand fan (still face-down)
  // 0.42..0.72 = Sequential card-by-card flip reveal from back to front
  const shuffleWave = Math.sin(phase(p, 0.04, 0.28) * Math.PI * 3);
  const dealP = phase(p, 0.22, 0.44);

  return (
    <section
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 45%, #123624 0%, #091d13 65%, #030a06 100%)',
        color: '#f5f5f0',
        padding: 'clamp(4.2rem, 7.5vh, 5.2rem) clamp(1.2rem, 4vw, 3rem) clamp(1.6rem, 3vh, 2.5rem)',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      {/* Rounded CRT Screen Tube Vignette + Scanlines across 100vh */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '10px',
          borderRadius: '34px',
          boxShadow: 'inset 0 0 110px rgba(0,0,0,0.88), inset 0 1px 18px rgba(255,255,255,0.06), 0 0 0 28px #030604',
          border: '1px solid rgba(255,255,255,0.07)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(to bottom, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 3px)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: '1240px', width: '100%', margin: '0 auto', textAlign: 'center' }}>
        {/* Classic Card-Deck Playing Card Typography: TESTIMONIALS */}
        <div
          style={{
            marginBottom: 'clamp(1.2rem, 3vh, 2.2rem)',
            opacity: headP,
            transform: `translateY(${(1 - headP) * 24}px)`,
          }}
        >
          <div
            style={{
              fontFamily: 'Gazpacho, Georgia, serif',
              fontSize: '12px',
              letterSpacing: '0.28em',
              color: '#f3d88c',
              marginBottom: '6px',
            }}
          >
            TESTIMONIALS
          </div>
          <h2
            style={{
              fontFamily: 'Gazpacho, Georgia, serif',
              fontWeight: 900,
              fontSize: 'clamp(2.3rem, 4.8vw, 4.3rem)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              margin: 0,
              color: '#f7f4ec',
              textShadow: '0 6px 28px rgba(0,0,0,0.65)',
            }}
          >
            Client{' '}
            <span style={{ fontFamily: '"Apple Garamond", Georgia, serif', fontStyle: 'italic', fontWeight: 500, color: '#f3d88c' }}>
              Testimonials.
            </span>
          </h2>
        </div>

        <div
          key={dealNonce}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '10px 0 clamp(18px, 3.6vh, 34px)',
          }}
        >
          {cards.map((c, idx) => {
            // Card reveals face-up sequentially between p=0.42 and p=0.72 unless clicked manually
            const scrollRevealed = p >= 0.42 + idx * 0.06;
            const isFaceUp = manualFlips[c.rank] !== undefined ? manualFlips[c.rank] : scrollRevealed;

            // Stacked center spacing transitioning smoothly out to fanned hand as dealP goes 0 -> 1
            const stackedGap = isMobile ? -86 : -165;
            const fannedGap = isMobile ? -44 : -38;
            const currentMarginLeft = idx === 0 ? 0 : stackedGap + (fannedGap - stackedGap) * dealP;

            // Riffle shuffle motion while cards are stacked back-turned before deal completes
            const riffleX = (1 - dealP) * shuffleWave * (idx % 2 === 0 ? 22 : -22) * (1 - idx * 0.12);
            const riffleRot = (1 - dealP) * shuffleWave * (idx % 2 === 0 ? -4 : 4);

            const fanRot = (([-10, -5, 0, 5, 10][idx] ?? 0) * dealP) + riffleRot;
            const fanY = ([16, 4, 0, 4, 16][idx] ?? 0) * dealP;

            return (
              <div
                key={c.rank + idx}
                style={{
                  perspective: '1200px',
                  marginLeft: `${currentMarginLeft}px`,
                  transform: `translateX(${riffleX}px)`,
                  zIndex: isFaceUp ? idx + 6 : idx + 1,
                }}
              >
                <motion.div
                  drag
                  dragElastic={0.45}
                  dragSnapToOrigin
                  whileHover={{ y: fanY - 22, scale: 1.07, zIndex: 40 }}
                  whileDrag={{ scale: 1.1, zIndex: 50 }}
                  onClick={() => toggleFlip(c.rank, isFaceUp)}
                  animate={{ rotateY: isFaceUp ? 0 : 180, rotate: fanRot, y: [fanY, fanY - 4, fanY] }}
                  transition={{
                    rotateY: { type: 'spring', stiffness: 200, damping: 20 },
                    rotate: { type: 'spring', stiffness: 180, damping: 22 },
                    y: { duration: 3.5 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  style={{ width: isMobile ? 'clamp(108px, 23vw, 150px)' : 'clamp(165px, 15.5vw, 215px)', height: isMobile ? 'clamp(172px, 34vw, 228px)' : 'clamp(245px, 23vw, 315px)', position: 'relative', transformStyle: 'preserve-3d', cursor: 'grab', userSelect: 'none' }}
                >
                  {/* Card Front Face */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      background: '#f7f4ec',
                      color: '#141416',
                      borderRadius: '14px',
                      padding: isMobile ? '9px 10px' : '14px 16px',
                      boxShadow: '-8px 16px 36px rgba(0,0,0,0.55)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      overflow: 'hidden',
                    }}
                  >
                    <div aria-hidden="true" style={{ position: 'absolute', right: '10px', bottom: '28px', fontSize: isMobile ? '48px' : '78px', lineHeight: 1, color: c.red ? 'rgba(220,38,38,0.06)' : 'rgba(20,20,22,0.05)', pointerEvents: 'none' }}>
                      {c.suit}
                    </div>
                    <div style={{ color: c.red ? '#dc2626' : '#141416', fontFamily: 'Gazpacho, serif', fontWeight: 900, fontSize: isMobile ? '13px' : '18px', lineHeight: 1 }}>
                      <div>{c.rank}</div>
                      <div style={{ fontSize: isMobile ? '11px' : '14px' }}>{c.suit}</div>
                    </div>
                    <p style={{ position: 'relative', zIndex: 2, fontFamily: '"Apple Garamond", Georgia, serif', fontStyle: 'italic', fontSize: isMobile ? '10.5px' : 'clamp(13px, 1.05vw, 15.5px)', lineHeight: 1.28, color: '#18181b', margin: '4px 0' }}>
                      {c.quote}
                    </p>
                    <div style={{ position: 'relative', zIndex: 2, borderTop: '1px solid rgba(20,20,22,0.12)', paddingTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <div style={{ fontFamily: 'Gazpacho, Georgia, serif', fontWeight: 700, fontSize: isMobile ? '10px' : '12px', color: c.red ? '#dc2626' : '#141416' }}>{c.author}</div>
                        <div style={{ fontFamily: '"Apple Garamond", Georgia, serif', fontStyle: 'italic', fontSize: isMobile ? '8.5px' : '10.5px', color: 'rgba(20,20,22,0.62)' }}>{c.role}</div>
                      </div>
                      <div style={{ color: c.red ? '#dc2626' : '#141416', fontFamily: 'Gazpacho, serif', fontWeight: 900, fontSize: isMobile ? '11px' : '14px', transform: 'rotate(180deg)', lineHeight: 1 }}>{c.rank}</div>
                    </div>
                  </div>

                  {/* Card Back Face — White VRYKS crest on dark obsidian deck back */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      background: 'radial-gradient(circle at 50% 50%, #171923 0%, #0d0e14 100%)',
                      border: '6px solid #f7f4ec',
                      borderRadius: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '-8px 16px 36px rgba(0,0,0,0.55)',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        inset: '10px',
                        border: '1px solid rgba(255,255,255,0.22)',
                        borderRadius: '7px',
                        pointerEvents: 'none',
                      }}
                    />
                    <span style={{ fontFamily: 'Gazpacho, serif', fontWeight: 900, fontSize: '28px', color: '#ffffff', letterSpacing: '-0.04em' }}>vryks</span>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', opacity: phase(p, 0.25, 0.55) }}>
          <button type="button" onClick={shuffleDeal} style={{ padding: '10px 22px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.22)', color: '#ffffff', fontFamily: 'Gazpacho, Georgia, serif', fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', cursor: 'pointer' }}>
            Shuffle &amp; re-deal
          </button>
        </div>
      </div>
    </section>
  );
}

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
  timeline: ['Sprints ship in 4–8 weeks. Retainers start producing in week 2. First creative draft: 48 hours after kickoff.'],
  pricing: ['Scoped per project after a working session. Sprints are fixed-fee. Retainers are monthly. No surprise invoices. Ever.'],
  process: [
    '01 Diagnose → positioning & funnel audit',
    '02 Direct → story, identity, art direction',
    '03 Build → film, site, content engine',
    '04 Compound → measure, iterate, scale',
  ],
  global: ['Studios & partners across BOM · DXB · LON · NYC. We work in your time zone, not ours.'],
  stack: [
    'Next.js · GSAP · WebGL/Three.js · Figma',
    'Webflow & Framer when speed wins.',
    'HubSpot · GA4 · Meta/Google Ads · Zapier/Make',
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
        fontFamily: '"Apple Garamond", "Space Grotesk", serif',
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
          background: 'linear-gradient(135deg, #cbd5e1 0%, #64748b 45%, #1e293b 95%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 3px 10px rgba(0, 0, 0, 0.92))',
          display: 'inline-block',
        }}
      >
        {display.slice(prefix.length)}
      </span>
    </h2>
  );
}

const MONO_FONT = '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", "Courier New", monospace';

const AI_MODES = ['Normal', 'Creative', 'Strategist', 'Concise'] as const;
const AI_MODELS = ['DeepThink', 'VRYKS-Cinema v4', 'BrandCore-R1', 'Funnel-Pro'] as const;

export function FaqTerminalSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [history, setHistory] = useState<{ cmd: string; meta?: string; out: string[]; unknown?: boolean }[]>([
    { cmd: 'help', meta: 'DeepThink · Normal', out: FAQ_COMMANDS.help },
  ]);
  const [input, setInput] = useState('');
  const [hasEntered, setHasEntered] = useState(false);

  // AI GUI Input Panel state
  const [mode, setMode] = useState<(typeof AI_MODES)[number]>('Normal');
  const [model, setModel] = useState<(typeof AI_MODELS)[number]>('DeepThink');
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
              padding: '10px 18px',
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
              <span style={{ marginLeft: '10px', color: '#f8fafc', fontWeight: 600 }}>vryks@studio: ~/faq</span>
            </div>
            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ color: '#22c55e', fontSize: '11px' }}>
              ● TUI // GUI · {model}
            </motion.span>
          </div>

          <div style={{ position: 'relative', zIndex: 2, padding: 'clamp(12px, 1.8vw, 18px)', fontSize: '12.5px', lineHeight: 1.55 }}>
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
                  padding: '6px 12px',
                  borderBottom: '1px solid rgba(255,255,255,0.09)',
                  fontSize: '10.5px',
                  background: 'rgba(255,255,255,0.025)',
                }}
              >
                <span style={{ color: '#eaff00', fontWeight: 600 }}>
                  ┌─ VRYKS OS // WE ARE ART · PHILOSOPHY · SCIENCE ─┐
                </span>
                <span style={{ color: '#38bdf8' }}>creation-of-adam.ascii</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1fr) clamp(145px, 19%, 200px)', alignItems: 'center', gap: '8px', padding: '6px 10px' }}>
                <motion.pre
                  animate={{ clipPath: `inset(0 0 ${(1 - asciiScanP) * 100}% 0)` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    margin: 0,
                    padding: '4px 6px',
                    fontFamily: MONO_FONT,
                    fontSize: isMobile ? 'clamp(3.6px, 0.92vw, 5.4px)' : 'clamp(5px, 0.76vw, 8.2px)',
                    lineHeight: 1.06,
                    background: 'linear-gradient(135deg, #cbd5e1 0%, #64748b 45%, #1e293b 95%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'brightness(1.32) drop-shadow(0 0 8px rgba(203, 213, 225, 0.24))',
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
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(4, 1fr)' : '1fr 1fr', gap: '3px 6px' }}>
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
                          color: cmd === 'clear' ? 'rgba(248, 113, 113, 0.85)' : '#7dd3fc',
                          fontFamily: MONO_FONT,
                          fontSize: '10.5px',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#eaff00';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = cmd === 'clear' ? 'rgba(248, 113, 113, 0.85)' : '#7dd3fc';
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
                marginBottom: '14px',
                height: 'clamp(112px, 16vh, 160px)',
                overflowY: 'auto',
                paddingRight: '6px',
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
                      <div style={{ color: '#f87171', paddingLeft: '14px', fontSize: '12px' }}>
                        command not found: {entry.cmd} …but we&apos;d still love to hear it →{' '}
                        <a href="mailto:contact@vryks.com" style={{ color: '#eaff00', textDecoration: 'underline', fontWeight: 700, cursor: 'pointer' }}>
                          contact@vryks.com
                        </a>
                      </div>
                    ) : (
                      entry.out.map((line, lIdx) => (
                        <div key={lIdx} style={{ color: 'rgba(241,245,249,0.92)', paddingLeft: '14px', fontSize: '12px' }}>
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
                gradientColors={['#60a5fa', '#c084fc', '#fb923c', '#22d3ee']}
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
                      padding: '12px 14px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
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
                          color: '#7dd3fc',
                          background: 'rgba(56, 189, 248, 0.12)',
                          border: '1px solid rgba(56, 189, 248, 0.35)',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', position: 'relative' }}>
                      <button
                        type="button"
                        onClick={() => setAttachedFile((a) => !a)}
                        title="Attach brief context"
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '50%',
                          background: attachedFile ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                          border: attachedFile ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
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
                            padding: '0 11px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            color: '#e2e8f0',
                            fontFamily: MONO_FONT,
                            fontSize: '11px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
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
                                  padding: '6px 10px',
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
                            padding: '0 11px',
                            borderRadius: '999px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            color: '#e2e8f0',
                            fontFamily: MONO_FONT,
                            fontSize: '11px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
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
                                  padding: '6px 10px',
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
                          gap: '5px',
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

/* ═══════════════════════════════════════════════════════════════════════
   13 — CONTACT (100VH DARK-MODE BENTO FOOTER · GREY-WHITE-BLUE FRACTAL GLASS · IMGS 4-6)
   ═══════════════════════════════════════════════════════════════════════ */
const CITIES = [
  { name: 'Mumbai', tz: 'Asia/Kolkata' },
  { name: 'Dubai', tz: 'Asia/Dubai' },
  { name: 'London', tz: 'Europe/London' },
  { name: 'New York', tz: 'America/New_York' },
];

function VryksLogoMark({ hovered }: { hovered: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '34px',
        height: '34px',
        borderRadius: '10px',
        overflow: 'hidden',
        flexShrink: 0,
        background: '#050508',
        border: hovered ? '1px solid rgba(255,255,255,0.42)' : '1px solid rgba(255,255,255,0.16)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: hovered ? '0 0 22px rgba(139, 92, 246, 0.55)' : '0 4px 14px rgba(0,0,0,0.55)',
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
      }}
    >
      {/* Lime bottom-left -> Violet bottom-right glow (Img 6) rotating smoothly on hover */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-50%',
          background: hovered
            ? 'conic-gradient(from 0deg, #c4f82a 0deg, #38bdf8 120deg, #8b5cf6 240deg, #c4f82a 360deg)'
            : 'radial-gradient(circle at 15% 88%, rgba(196, 248, 42, 0.72) 0%, transparent 56%), radial-gradient(circle at 86% 84%, rgba(124, 58, 237, 0.85) 0%, transparent 60%)',
          animation: hovered ? 'vryks-prism-rotate 2.6s linear infinite' : undefined,
          opacity: hovered ? 0.92 : 0.78,
          transition: 'opacity 0.25s ease',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '1.5px',
          borderRadius: '8.5px',
          background:
            'radial-gradient(circle at 12% 90%, rgba(196, 248, 42, 0.42) 0%, transparent 52%), radial-gradient(circle at 88% 85%, rgba(124, 58, 237, 0.52) 0%, rgba(5, 6, 12, 0.92) 68%)',
        }}
      />
      {/* Crisp Custom Angular V Logo Icon (Img 6 geometry) */}
      <svg
        width="18"
        height="18"
        viewBox="0 0 100 100"
        fill="none"
        style={{ position: 'relative', zIndex: 2 }}
      >
        <defs>
          <linearGradient id="vryksMarkFill" x1="15%" y1="15%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor={hovered ? '#c4f82a' : '#d8b4fe'} />
          </linearGradient>
        </defs>
        <path
          d="M14 20 L48 20 L40 31 L31 31 L48 66 L50 86 Z"
          fill="url(#vryksMarkFill)"
        />
        <path
          d="M52 50 L85 18 L54 78 L45 43 L56 43 L57 54 Z"
          fill="url(#vryksMarkFill)"
        />
      </svg>
    </div>
  );
}

export function ContactFooterSection({ scrollProgress = 1 }: { scrollProgress?: number }) {
  const [now, setNow] = useState(() => new Date());
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const [markHovered, setMarkHovered] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  const p = clamp01(scrollProgress);
  const sceneIn = phase(p, 0.0, 0.14);
  const topP = phase(p, 0.06, 0.36);
  const logoP = phase(p, 0.25, 0.72);

  return (
    <footer
      id="contact-footer"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#000000',
        color: '#ffffff',
        padding: 'clamp(4.4rem, 7.6vh, 5.4rem) clamp(0.9rem, 2.6vw, 2.2rem) clamp(0.9rem, 2vh, 1.4rem)',
        overflowX: 'hidden',
        overflowY: 'auto',
        userSelect: 'none',
        opacity: sceneIn,
      }}
    >
      {/* Inner Dark Bento Card with Optimised Grey-White-Blue Fractal Glass Sheen (Img 4 Architecture) */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          borderRadius: '28px',
          border: '1px solid rgba(186, 230, 253, 0.16)',
          background:
            'linear-gradient(155deg, rgba(226, 232, 240, 0.08) 0%, rgba(148, 163, 184, 0.04) 38%, rgba(56, 189, 248, 0.07) 75%, rgba(15, 23, 42, 0.14) 100%), #07080c',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 24px 60px rgba(0, 0, 0, 0.85)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'clamp(1.4rem, 3.2vh, 2.5rem) clamp(1.4rem, 3.2vw, 3rem) 0',
        }}
      >
        {/* Lightweight Pure-CSS Vertical Fractal Glass Ribs (Grey · White · Blue) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(148,163,184,0.01) 14px, rgba(56,189,248,0.025) 28px, transparent 42px)',
            maskImage: 'radial-gradient(ellipse at 50% 25%, black 15%, transparent 82%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 25%, black 15%, transparent 82%)',
            pointerEvents: 'none',
          }}
        />

        {/* Top 4-Column Dark Bento Info & Actions Row */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'clamp(1.2rem, 2.6vw, 2.4rem)',
            alignItems: 'start',
            opacity: topP,
            transform: `translateY(${(1 - topP) * 20}px)`,
          }}
        >
          {/* Col 1: Studio Brief Statement + Newsletter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2
              style={{
                fontFamily: '"Space Grotesk", "Helvetica Neue", sans-serif',
                fontWeight: 500,
                fontSize: 'clamp(1.3rem, 1.9vw, 1.85rem)',
                lineHeight: 1.25,
                letterSpacing: '-0.02em',
                color: '#ffffff',
                margin: 0,
              }}
            >
              VRYKS is an independent digital &amp; cinema studio for brands that move.
            </h2>

            {joined ? (
              <div style={{ fontFamily: '"Apple Garamond", Georgia, serif', fontStyle: 'italic', fontSize: '16px', color: '#38bdf8' }}>
                You&apos;re in. First dispatch lands soon.
              </div>
            ) : (
              <form onSubmit={handleJoin} style={{ display: 'flex', gap: '6px', maxWidth: '300px' }}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Monthly dispatch..."
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '8px 13px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: '#ffffff',
                    fontSize: '12px',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '8px 15px',
                    borderRadius: '999px',
                    background: '#ffffff',
                    color: '#050505',
                    border: 'none',
                    fontFamily: MONO_FONT,
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Join →
                </button>
              </form>
            )}
          </div>

          {/* Col 2: Explore Navigation */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
                Explore
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  { label: 'Enter', scene: 0.14 },
                  { label: 'Pillars', scene: 0.25 },
                  { label: 'Why us', scene: 0.355 },
                  { label: 'Works', scene: 0.65 },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => jumpToScene(item.scene)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        fontSize: '13.5px',
                        color: 'rgba(255,255,255,0.78)',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease, transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.78)';
                        e.currentTarget.style.transform = 'translateX(0)';
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
                Disciplines
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {['Production', 'Technology', 'Design', 'Branding'].map((lbl) => (
                  <li key={lbl}>
                    <button
                      type="button"
                      onClick={() => jumpToScene(0.25)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        fontSize: '13.5px',
                        color: 'rgba(255,255,255,0.78)',
                        cursor: 'pointer',
                        transition: 'color 0.2s ease, transform 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'rgba(255,255,255,0.78)';
                        e.currentTarget.style.transform = 'translateX(0)';
                      }}
                    >
                      {lbl}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 3: Social Chips + Custom Img-6 V Icon Beside Email Link */}
          <div>
            <div style={{ fontFamily: MONO_FONT, fontSize: '10px', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.16em', marginBottom: '0.7rem', textTransform: 'uppercase' }}>
              Connect
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
              {[
                { label: 'Instagram', href: 'https://instagram.com' },
                { label: 'LinkedIn', href: 'https://linkedin.com' },
                { label: 'Behance', href: 'https://behance.net' },
                { label: 'YouTube', href: 'https://youtube.com' },
              ].map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '5px 11px',
                    borderRadius: '999px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#ffffff',
                    fontSize: '11.5px',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    transition: 'background 0.2s ease, border-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.14)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
                  }}
                >
                  {soc.label}
                </a>
              ))}
            </div>

            {/* Img-6 Geometric V Icon beside clickable contact@vryks.com with rotating gradient hover */}
            <a
              href="mailto:contact@vryks.com"
              onMouseEnter={() => setMarkHovered(true)}
              onMouseLeave={() => setMarkHovered(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '6px 12px 6px 6px',
                borderRadius: '14px',
                background: markHovered ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                border: markHovered ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(255,255,255,0.10)',
                color: '#ffffff',
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'background 0.25s ease, border-color 0.25s ease',
              }}
            >
              <VryksLogoMark hovered={markHovered} />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                <span style={{ fontFamily: MONO_FONT, fontSize: '11.5px', fontWeight: 700, color: '#ffffff' }}>
                  contact@vryks.com
                </span>
                <span style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.52)' }}>
                  Direct studio inbox ↗
                </span>
              </div>
            </a>
          </div>

          {/* Col 4: React Bits SpecularButton ("START A PROJECT") w/ VRYKS Prismatic Gradient Rim on Hover */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
            <SpecularButton
              type="button"
              onClick={() => jumpToScene(0.56)}
              size="md"
              radius={999}
              tint="#080a10"
              tintOpacity={0.94}
              baseColor="#27272a"
              chromatic
              gradientColors={['#eaff00', '#22d3ee', '#2563eb', '#f8fafc']}
              followMouse
              proximity={180}
              shineSize={24}
              shineFade={46}
              thickness={2.0}
              glow={1.5}
              intensity={1.35}
              idleIntensity={0.22}
              style={{
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 700,
                fontSize: '13.5px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '14px 30px',
                cursor: 'pointer',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.72)',
              }}
            >
              START A PROJECT ↗
            </SpecularButton>

            <button
              type="button"
              onClick={() => jumpToScene(0.56)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: 'rgba(255,255,255,0.62)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.62)';
              }}
            >
              30-min working session · No pitch deck →
            </button>
          </div>
        </div>

        {/* Bottom Full-Width Heavy Helvetica VRYKS Wordmark Responsive Across All Screen Sizes */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 'calc(100% + clamp(1.6rem, 4vw, 4rem))',
            marginLeft: 'calc(-1 * clamp(0.8rem, 2vw, 2rem))',
            paddingTop: 'clamp(0.4rem, 1.4vh, 1rem)',
            marginBottom: '-0.6%',
            userSelect: 'none',
            opacity: logoP,
            transform: `translateY(${(1 - logoP) * 28}px)`,
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 1000 254"
            width="100%"
            aria-label="vryks"
            style={{ display: 'block', width: '100%', height: 'auto' }}
          >
            <text
              x="500"
              y="238"
              textAnchor="middle"
              fill="#ffffff"
              style={{
                fontFamily: '"Helvetica Neue Local", "Helvetica Neue", Helvetica, Arial, sans-serif',
                fontWeight: 900,
                fontSize: '408px',
                letterSpacing: '-0.055em',
              }}
            >
              vryks
            </text>
          </svg>
        </div>
      </div>

      {/* Outside Bottom Footer Strip on Pure Black (Img 4 bottom utility bar) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.8rem',
          paddingTop: '0.75rem',
          fontFamily: MONO_FONT,
          fontSize: '10.5px',
          color: 'rgba(255,255,255,0.52)',
        }}
      >
        <span>© 2026 VRYKS Studio · Made with light — and a little obsession.</span>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' }}>
          {CITIES.map((city) => {
            const time = now.toLocaleTimeString('en-GB', { timeZone: city.tz, hour: '2-digit', minute: '2-digit', hour12: false });
            return (
              <span key={city.name}>
                <strong style={{ color: '#ffffff', fontWeight: 600 }}>{city.name}</strong> {time}
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => jumpToScene(0)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.24)',
              color: '#ffffff',
              padding: '5px 12px',
              borderRadius: '999px',
              fontFamily: MONO_FONT,
              fontSize: '10.5px',
              cursor: 'pointer',
            }}
          >
            Re-enter ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
