import { useEffect, useState } from 'react';
import { motion, useSpring, AnimatePresence } from 'framer-motion';

interface ScrollCounterProps {
  value: number; // 0 to 100 (per-section progress)
  isVisible: boolean;
  stageLabel?: string;
}

export function ScrollCounter({ value, isVisible }: ScrollCounterProps) {
  const [hasMouseMoved, setHasMouseMoved] = useState(false);

  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const cursorX = useSpring(-100, springConfig);
  const cursorY = useSpring(-100, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX + 24);
      cursorY.set(e.clientY + 18);
      if (!hasMouseMoved) setHasMouseMoved(true);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [cursorX, cursorY, hasMouseMoved]);

  const displayValue = Math.min(100, Math.max(0, Math.round(value)));

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayValue / 100) * circumference;

  return (
    <AnimatePresence>
      {isVisible && hasMouseMoved && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 10 }}
          transition={{ type: 'spring', damping: 22, stiffness: 320 }}
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            x: cursorX,
            y: cursorY,
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        >
          {/* Minimal Circular Loader Ring with Chromatic V Emblem + Section 0-100 Progress */}
          <div
            style={{
              position: 'relative',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'rgba(10, 10, 14, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="46" height="46" viewBox="0 0 48 48" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="24"
                cy="24"
                r={radius}
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="2.4"
                fill="transparent"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                stroke="#eaff00"
                strokeWidth="2.4"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 0.14s ease-out',
                  filter: 'drop-shadow(0 0 4px rgba(234, 255, 0, 0.75))',
                }}
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1px',
              }}
            >
              <img
                src="/v-icon.png"
                alt=""
                draggable={false}
                style={{
                  width: displayValue === 0 ? '20px' : '12px',
                  height: displayValue === 0 ? '20px' : '12px',
                  objectFit: 'contain',
                  transition: 'width 0.2s ease, height 0.2s ease',
                }}
              />
              {displayValue > 0 && (
                <span
                  style={{
                    fontFamily: '"Space Mono", monospace',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: '#ffffff',
                    letterSpacing: '-0.02em',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {displayValue}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
