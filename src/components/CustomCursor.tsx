import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

type CursorState = 'default' | 'hover' | 'explore' | 'view' | 'enter';

interface CursorContext {
  state: CursorState;
  label: string;
}

// Global cursor state singleton
let _setCursorContext: ((ctx: CursorContext) => void) | null = null;

export const setCursor = (state: CursorState, label?: string) => {
  const labels: Record<CursorState, string> = {
    default: '',
    hover: '',
    explore: '',
    view: '[view]',
    enter: '[enter ↗]',
  };
  _setCursorContext?.({ state, label: label ?? labels[state] });
};

export function CustomCursor() {
  const reduced = useReducedMotion();
  const [ctx, setCtx] = useState<CursorContext>({ state: 'default', label: '' });

  // Zero-rerender pointer tracking via refs
  const targetPos = useRef({ x: -100, y: -100, moved: false });
  const dotX = useRef(-100);
  const dotY = useRef(-100);
  const dotRef = useRef<HTMLDivElement>(null);

  const ringX = useRef(-100);
  const ringY = useRef(-100);
  const ringRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number>(0);

  useEffect(() => {
    _setCursorContext = setCtx;
    return () => { _setCursorContext = null; };
  }, []);

  useEffect(() => {
    if (reduced) return;

    const handleMove = (e: MouseEvent) => {
      if (!targetPos.current.moved) {
        dotX.current = e.clientX;
        dotY.current = e.clientY;
        ringX.current = e.clientX;
        ringY.current = e.clientY;
        targetPos.current.moved = true;
      }
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
    };

    window.addEventListener('mousemove', handleMove, { passive: true });

    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      if (document.hidden || !targetPos.current.moved) return;

      const tx = targetPos.current.x;
      const ty = targetPos.current.y;

      dotX.current += (tx - dotX.current) * 0.36;
      dotY.current += (ty - dotY.current) * 0.36;

      ringX.current += (tx - ringX.current) * 0.14;
      ringY.current += (ty - ringY.current) * 0.14;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX.current}px, ${dotY.current}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.current}px, ${ringY.current}px, 0) translate(-50%, -50%)`;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [reduced]);

  if (reduced) return null;

  const isExpanded = ctx.state !== 'default';
  const hasLabel = ctx.label.length > 0;
  const ringSize = hasLabel ? 92 : isExpanded ? 48 : 28;

  return (
    <>
      {/* Outer ring */}
      <div
        id="custom-cursor-ring"
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: ringSize,
          height: ringSize,
          borderRadius: '50%',
          background: 'transparent',
          pointerEvents: 'none',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'width 0.34s cubic-bezier(0.22, 1, 0.36, 1), height 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <AnimatePresence mode="wait">
          {hasLabel && (
            <motion.span
              key={ctx.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              style={{
                fontSize: '12px',
                fontWeight: 400,
                color: '#eaff00',
                fontFamily: '"Inter", sans-serif',
                pointerEvents: 'none',
                userSelect: 'none',
                position: 'absolute',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              {ctx.label}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Inner dot */}
      <div
        id="custom-cursor-dot"
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: isExpanded ? 7 : 4,
          height: isExpanded ? 7 : 4,
          borderRadius: '50%',
          background: '#eaff00',
          boxShadow: isExpanded ? '0 0 12px #eaff00' : '0 0 6px #eaff00',
          pointerEvents: 'none',
          zIndex: 100000,
          opacity: 1,
          transition: 'width 0.3s cubic-bezier(0.22, 1, 0.36, 1), height 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease',
        }}
      />
    </>
  );
}

