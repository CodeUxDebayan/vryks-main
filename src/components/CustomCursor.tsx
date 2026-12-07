import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

type CursorState = 'default' | 'hover' | 'explore' | 'view' | 'enter';

interface CursorContext {
  state: CursorState;
}

// Global cursor state singleton
let _setCursorContext: ((ctx: CursorContext) => void) | null = null;

export const setCursor = (state: CursorState, _label?: string) => {
  _setCursorContext?.({ state });
};

export function CustomCursor() {
  const reduced = useReducedMotion();
  const [ctx, setCtx] = useState<CursorContext>({ state: 'default' });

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

      dotX.current += (tx - dotX.current) * 0.42;
      dotY.current += (ty - dotY.current) * 0.42;

      ringX.current += (tx - ringX.current) * 0.16;
      ringY.current += (ty - ringY.current) * 0.16;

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

  const isExpanded = ctx.state === 'hover' || ctx.state === 'enter' || ctx.state === 'view';
  const ringSize = isExpanded ? 38 : 22;

  return (
    <>
      {/* Outer precision ring */}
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
          border: `1.25px solid ${isExpanded ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.55)'}`,
          background: isExpanded ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 99999,
          transition:
            'width 0.32s cubic-bezier(0.16, 1, 0.3, 1), height 0.32s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.24s ease, background 0.24s ease',
        }}
      />

      {/* Inner precision dot */}
      <div
        id="custom-cursor-dot"
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: isExpanded ? 4 : 5,
          height: isExpanded ? 4 : 5,
          borderRadius: '50%',
          background: '#ffffff',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 100000,
          opacity: 1,
          transition: 'width 0.28s cubic-bezier(0.16, 1, 0.3, 1), height 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </>
  );
}

