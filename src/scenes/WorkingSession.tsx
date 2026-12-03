import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Mic, MicOff, Video, VideoOff, MonitorUp, Hand, Smile, PhoneOff, MessageSquare, Users, Info, Send, Sparkles } from 'lucide-react';
import { clamp01, phase } from '../lib/math';
import { jumpToScene } from '../experience/stage';
import { KineticText } from '../components/KineticText';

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

export function WorkingSessionScene({ scrollProgress = 1 }: { scrollProgress?: number }) {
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
    { name: 'Ishan', role: 'Creative', accent: '#8ab4f8', avatarBg: '#1a73e8', speaking: activeSpeakerIdx === 0 },
    { name: 'Sagnik', role: 'Strategy & Growth', accent: '#81c995', avatarBg: '#188038', speaking: activeSpeakerIdx === 1 },
    { name: 'Debayan', role: 'Web & Systems', accent: '#c58af9', avatarBg: '#8430ce', speaking: activeSpeakerIdx === 2 },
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
            <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: isMobile ? '1.55rem' : 'clamp(2.1rem, 4.2vw, 3.8rem)', lineHeight: 1.04, letterSpacing: '-0.025em', margin: '0 0 0.2rem 0' }}>
              <KineticText by="char" progress={headerP} parts={[{ text: 'Join a working ' }, { text: 'session.', style: { fontFamily: 'var(--font-serif)', fontStyle: 'italic' } }]} />
            </h2>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: isMobile ? '11.5px' : 'clamp(13px, 1.05vw, 15px)', color: 'rgba(245,245,240,0.72)', margin: 0 }}>
              30 minutes. Real strategy on your real problem.
            </p>
          </div>
          {/* Same button and face as the navbar's "Start a project". */}
          <button type="button" onClick={() => jumpToScene(0.97)} className="vryks-obsidian-lime-btn">
            <span className="vryks-obsidian-lime-btn__core" style={{ fontFamily: 'var(--font-sans)', fontSize: isMobile ? 11 : 12, fontWeight: 600, letterSpacing: '0.01em', padding: isMobile ? '6px 13px' : '6px 16px' }}>
              <span className="vryks-obsidian-lime-btn__text">Book this session ↗</span>
            </span>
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
                        fontFamily: 'var(--font-sans)',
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
                        fontFamily: 'var(--font-sans)',
                        fontSize: isMobile ? '9.5px' : '12px',
                        fontWeight: 500,
                        color: '#ffffff',
                        textShadow: '0 1px 2px rgba(0,0,0,0.6)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {part.name === 'Ishan' && <Sparkles size={isMobile ? 9 : 12} color="#8ab4f8" />}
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
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: isMobile ? '12.5px' : '15px' }}>
                    <MessageSquare size={isMobile ? 13 : 16} color="#1a73e8" />
                    <span>In-call messages</span>
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: isMobile ? '9.5px' : '11px', color: '#d93025', fontWeight: 700 }}>● REC {mm}:{ss}</span>
                </div>

                <div style={{ fontSize: isMobile ? '11.5px' : '13px', lineHeight: 1.35 }}>
                  <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#5f6368', marginRight: isMobile ? '6px' : 0 }}>Ishan{isMobile ? ':' : ''}</strong>
                  Hey — welcome to the studio.
                </div>

                <div style={{ fontSize: isMobile ? '11.5px' : '13px', lineHeight: 1.35 }}>
                  <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#5f6368', marginRight: isMobile ? '6px' : 0 }}>Sagnik{isMobile ? ':' : ''}</strong>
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
                      <strong style={{ display: isMobile ? 'inline' : 'block', fontSize: isMobile ? '11px' : '11.5px', color: '#188038', marginRight: isMobile ? '5px' : 0 }}>Sagnik{isMobile ? ':' : ''}</strong>
                      {OPTION_REPLIES[selectedOption]}
                    </motion.div>
                    {!isMobile && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={{ fontSize: '13px', lineHeight: 1.45 }}>
                        <strong style={{ display: 'block', fontSize: '11.5px', color: '#8430ce' }}>Debayan</strong>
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
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#e8eaed', fontWeight: 500 }}>
                <ShieldCheck size={15} color="#81c995" />
                <span>vryks.com</span>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'center' : 'flex-start', width: isMobile ? '100%' : 'auto', gap: isMobile ? '6px' : '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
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
                  gap: '4px',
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
                  gap: '4px',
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
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#9aa0a6' }}>
                <Info size={16} color="#9aa0a6" />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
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
                  padding: '12px 20px',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-serif)',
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
