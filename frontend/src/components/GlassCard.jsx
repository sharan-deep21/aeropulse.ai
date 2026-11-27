import { useState, useRef, useEffect, useCallback } from 'react';

const prefersReducedMotionNow = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

function buildContainerStyle(radius, shadow, shouldReduceMotion, style) {
  return {
    position: 'relative',
    borderRadius: radius,
    boxShadow: shadow
      ? '0 24px 54px -18px rgba(0, 0, 0, 0.78), 0 8px 24px -10px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
      : 'none',
    border: '1px solid rgba(255, 255, 255, 0.11)',
    transition: shouldReduceMotion
      ? 'none'
      : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, border-color 0.25s ease',
    ...(style || {}),
  };
}

function readRelativePointer(element, e) {
  const rect = element?.getBoundingClientRect();
  if (!rect) return null;
  const rawX = Number.isFinite(e.clientX) ? e.clientX : rect.left;
  const rawY = Number.isFinite(e.clientY) ? e.clientY : rect.top;
  return { x: rawX - (rect.left || 0), y: rawY - (rect.top || 0), hasMoved: true };
}

function SpecularSheen({ active, mousePos, shouldReduceMotion }) {
  if (!active || !mousePos.hasMoved || shouldReduceMotion) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: 280,
        height: 280,
        borderRadius: '50%',
        left: mousePos.x - 140,
        top: mousePos.y - 140,
        background:
          'radial-gradient(circle closest-side, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.03) 50%, transparent 82%)',
        mixBlendMode: 'screen',
        pointerEvents: 'none',
        transform: 'translate3d(0, 0, 0)',
      }}
    />
  );
}

function usePointerSheen(interactive) {
  const cardRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, hasMoved: false });
  const [shouldReduceMotion, setShouldReduceMotion] = useState(prefersReducedMotionNow);

  useEffect(() => {
    const mediaMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mediaMotion) return undefined;
    const onChange = (e) => setShouldReduceMotion(e.matches);
    mediaMotion.addEventListener?.('change', onChange);
    return () => mediaMotion.removeEventListener?.('change', onChange);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      if (!interactive || shouldReduceMotion) return;
      const next = readRelativePointer(cardRef.current, e);
      if (next) setMousePos(next);
    },
    [interactive, shouldReduceMotion]
  );

  const handlePointerLeave = useCallback(() => {
    setMousePos((prev) => ({ ...prev, hasMoved: false }));
  }, []);

  return { cardRef, mousePos, shouldReduceMotion, handlePointerMove, handlePointerLeave };
}

/**
 * GlassCard — Minimalist Frosted Monochromatic Panel
 * Pointer-tracked specular highlight, subtle edge refraction, and obsidian shadow.
 */
export default function GlassCard({
  children,
  className = '',
  blur = 22,
  radius = 22,
  interactive = true,
  shadow = true,
  specular = true,
  tint = 'rgba(255, 255, 255, 0.038)',
  style,
  ...rest
}) {
  const { cardRef, mousePos, shouldReduceMotion, handlePointerMove, handlePointerLeave } =
    usePointerSheen(interactive);

  const backdropCss = `blur(${blur}px) saturate(160%)`;

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={buildContainerStyle(radius, shadow, shouldReduceMotion, style)}
      {...rest}
    >
      {/* Frosted Substrate Layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: radius,
          backgroundColor: tint,
          backdropFilter: backdropCss,
          WebkitBackdropFilter: backdropCss,
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 0 0 1px rgba(255, 255, 255, 0.04)',
          pointerEvents: 'none',
        }}
      />

      {/* Specular Edge Refraction Outline */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: radius,
          backgroundImage:
            'linear-gradient(135deg, rgba(255, 255, 255, 0.14) 0%, transparent 38%, transparent 62%, rgba(255, 255, 255, 0.06) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Pointer-Tracked Pure White Specular Sheen */}
      <SpecularSheen active={specular} mousePos={mousePos} shouldReduceMotion={shouldReduceMotion} />

      {/* Foreground Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}

export { GlassCard };
