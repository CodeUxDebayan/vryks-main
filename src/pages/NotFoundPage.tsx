import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { setCursor } from '../components/CustomCursor';

export function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <main
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100dvh',
        height: '100dvh',
        backgroundColor: '#050508',
        color: '#f5f5f0',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(1.25rem, 3vw, 2.25rem) clamp(1.25rem, 4vw, 3rem)',
      }}
    >
      {/* Full-Bleed Looping 404 Video Background */}
      <video
        src="/404.webm"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          filter: 'brightness(0.68) contrast(1.08) saturate(1.05)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />

      {/* Cinematic Atmospheric Vignette + Subtle Scanlines */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(5, 5, 10, 0.22) 0%, rgba(4, 4, 8, 0.72) 72%, rgba(3, 3, 6, 0.92) 100%), linear-gradient(to bottom, rgba(4, 4, 8, 0.64) 0%, rgba(4, 4, 8, 0.14) 48%, rgba(4, 4, 8, 0.84) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.028) 0px, rgba(255, 255, 255, 0.028) 1px, transparent 1px, transparent 3px)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Navigation Chrome */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          onMouseEnter={() => setCursor('hover')}
          onMouseLeave={() => setCursor('explore')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '14px',
            background: 'transparent',
            border: 'none',
            padding: 0,
            color: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontFamily: 'Gazpacho, Georgia, serif',
              fontWeight: 900,
              fontSize: 'clamp(1.6rem, 2.4vw, 2.1rem)',
              lineHeight: 0.88,
              letterSpacing: '-0.05em',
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
              }}
            />
            <span>ryks</span>
          </span>
          <span
            style={{
              fontFamily: '"Helvetica Neue", Arial, sans-serif',
              fontSize: '11px',
              letterSpacing: '0.14em',
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            2026
          </span>
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            borderRadius: '999px',
            background: 'rgba(8, 10, 16, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            fontFamily: '"JetBrains Mono", Space Mono, monospace',
            fontSize: '10.5px',
            letterSpacing: '0.14em',
            color: 'rgba(248, 250, 252, 0.85)',
          }}
        >
          <motion.span
            animate={{ opacity: [1, 0.25, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#eaff00',
              boxShadow: '0 0 8px #eaff00',
            }}
          />
          <span>ERR_404 · OFF ROUTE</span>
        </div>
      </header>

      {/* Main Centered Typographic Composition Over 404 Video */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: '780px',
          width: '100%',
          margin: '0 auto',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'clamp(0.75rem, 2vh, 1.35rem)',
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", Space Mono, monospace',
            fontSize: 'clamp(4.4rem, 14vw, 9.2rem)',
            fontWeight: 700,
            lineHeight: 0.88,
            letterSpacing: '-0.06em',
            background: 'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.72) 55%, rgba(234, 255, 0, 0.65) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 14px 40px rgba(0, 0, 0, 0.85))',
            userSelect: 'none',
          }}
        >
          404
        </div>

        <h1
          style={{
            fontFamily: '"Apple Garamond", "Space Grotesk", Georgia, serif',
            fontWeight: 500,
            fontSize: 'clamp(2.1rem, 5.2vw, 4.3rem)',
            lineHeight: 1.02,
            letterSpacing: '-0.025em',
            color: '#ffffff',
            margin: 0,
            textShadow: '0 8px 34px rgba(0, 0, 0, 0.9)',
          }}
        >
          You wandered{' '}
          <span style={{ fontStyle: 'italic', color: '#eaff00' }}>off the script.</span>
        </h1>

        <p
          style={{
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            fontSize: 'clamp(13.5px, 1.15vw, 16px)',
            lineHeight: 1.55,
            color: 'rgba(226, 232, 240, 0.82)',
            maxWidth: '520px',
            margin: 0,
            textShadow: '0 2px 16px rgba(0, 0, 0, 0.9)',
          }}
        >
          The frame at{' '}
          <code
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '0.88em',
              color: '#eaff00',
              background: 'rgba(234, 255, 0, 0.1)',
              border: '1px solid rgba(234, 255, 0, 0.28)',
              padding: '2px 8px',
              borderRadius: '6px',
            }}
          >
            {location.pathname}
          </code>{' '}
          was cut in edit, moved, or never shot.
        </p>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.85rem',
            marginTop: '0.4rem',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            onMouseEnter={() => setCursor('enter')}
            onMouseLeave={() => setCursor('explore')}
            className="vryks-obsidian-lime-btn"
          >
            <span
              className="vryks-obsidian-lime-btn__core"
              style={{
                padding: '12px 28px',
                fontFamily: '"Varela Round", "Inter", sans-serif',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              <span className="vryks-obsidian-lime-btn__text" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <span>Return to Studio</span>
                <ArrowUpRight size={15} color="#eaff00" />
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            onMouseEnter={() => setCursor('hover')}
            onMouseLeave={() => setCursor('explore')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '13px 22px',
              borderRadius: '999px',
              background: 'rgba(10, 12, 18, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              color: 'rgba(248, 250, 252, 0.9)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              fontFamily: '"JetBrains Mono", Space Mono, monospace',
              fontSize: '11px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'background 0.25s ease, border-color 0.25s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <ArrowLeft size={13} />
            <span>Go Back</span>
          </button>
        </div>
      </motion.section>

      {/* Bottom Utility Telemetry Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontFamily: '"JetBrains Mono", Space Mono, monospace',
          fontSize: '10px',
          letterSpacing: '0.16em',
          color: 'rgba(245, 245, 240, 0.45)',
          textTransform: 'uppercase',
        }}
      >
        <span>VRYKS // SIGNAL ARCHIVE</span>
        <span>BOM · DXB · LON · NYC</span>
      </footer>
    </main>
  );
}

export default NotFoundPage;
