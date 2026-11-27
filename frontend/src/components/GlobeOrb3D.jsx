import { useRef, useEffect, useCallback, useMemo } from 'react';
import { buildGlobeGeometry } from '../utils/globeMath';
import { renderGlobeFrame } from '../utils/globeRenderer';

/**
 * GlobeOrb3D — Kinetic Interactive 3D Particle Formation Sphere
 */
export default function GlobeOrb3D({
  size = 280,
  isTyping = false,
  isShifting = false,
  thinkingStage = null,
  selectedCity = 'Delhi-NCR, India',
  aqi = 425,
  isInteractive = true,
  isHero = false,
  onOrbClick,
}) {
  const canvasRef = useRef(null);
  const rotYRef = useRef(0.65);
  const rotXRef = useRef(0.28);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startRotY: 0,
    startRotX: 0,
    moved: false,
  });

  const hoverRef = useRef({
    inside: false,
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    vx: 0,
    vy: 0,
    blend: 0,
    targetBlend: 0,
    lastWakeAt: 0,
  });

  const timeRef = useRef(0);
  const pulseWavesRef = useRef([]);
  const cursorRipplesRef = useRef([]);
  const stateRef = useRef({
    isTyping,
    isShifting,
    thinkingStage,
    selectedCity,
    aqi,
    size,
    isInteractive,
  });

  useEffect(() => {
    stateRef.current = {
      isTyping,
      isShifting,
      thinkingStage,
      selectedCity,
      aqi,
      size,
      isInteractive,
    };
  }, [isTyping, isShifting, thinkingStage, selectedCity, aqi, size, isInteractive]);

  const isCompact = size <= 40;
  const geometry = useMemo(() => buildGlobeGeometry(isCompact), [isCompact]);

  useEffect(() => {
    if (isShifting || thinkingStage) {
      pulseWavesRef.current.push({ radius: 0.72, alpha: 0.9 });
      if (pulseWavesRef.current.length > 5) pulseWavesRef.current.shift();
    }
  }, [isShifting, thinkingStage, selectedCity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const refs = {
      stateRef,
      hoverRef,
      dragRef,
      rotXRef,
      rotYRef,
      timeRef,
      cursorRipplesRef,
      pulseWavesRef,
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (reducedMotion) {
      renderGlobeFrame(canvas, geometry, refs, true);
      return undefined;
    }

    let frameId = 0;
    const tick = () => {
      renderGlobeFrame(canvas, geometry, refs, false);
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frameId);
  }, [geometry]);

  const getLocalCoords = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { lx: 0, ly: 0 };
    return {
      lx: e.clientX - rect.left,
      ly: e.clientY - rect.top,
    };
  };

  const handlePointerEnter = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = getLocalCoords(e);
    hoverRef.current.inside = true;
    hoverRef.current.x = lx;
    hoverRef.current.y = ly;
    hoverRef.current.smoothX = lx;
    hoverRef.current.smoothY = ly;
    hoverRef.current.targetBlend = 1;
  }, []);

  const handlePointerLeave = useCallback(() => {
    hoverRef.current.inside = false;
    hoverRef.current.targetBlend = 0;
    dragRef.current.active = false;
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = getLocalCoords(e);
    hoverRef.current.inside = true;
    hoverRef.current.x = lx;
    hoverRef.current.y = ly;
    hoverRef.current.targetBlend = 1;

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startRotY: rotYRef.current,
      startRotX: rotXRef.current,
      moved: false,
    };
    try {
      e.target.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore in test harness
    }
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = getLocalCoords(e);
    const hover = hoverRef.current;

    hover.vx = lx - hover.x;
    hover.vy = ly - hover.y;
    hover.x = lx;
    hover.y = ly;
    hover.inside = true;
    hover.targetBlend = 1;

    const speed = Math.hypot(hover.vx, hover.vy);
    const now = performance.now();
    if (speed > 4.5 && now - hover.lastWakeAt > 90) {
      hover.lastWakeAt = now;
      cursorRipplesRef.current.push({ x: lx, y: ly, r: 4, alpha: 0.42 });
      if (cursorRipplesRef.current.length > 8) cursorRipplesRef.current.shift();
    }

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
    rotYRef.current = dragRef.current.startRotY + dx * 0.006;
    rotXRef.current = Math.max(-1.0, Math.min(1.0, dragRef.current.startRotX + dy * 0.006));
  }, []);

  const handlePointerUp = useCallback(() => {
    const wasClick = !dragRef.current.moved;
    dragRef.current.active = false;
    if (wasClick && stateRef.current.isInteractive) {
      pulseWavesRef.current.push({ radius: 0.72, alpha: 0.95 });
      if (onOrbClick) onOrbClick();
    }
  }, [onOrbClick]);

  return (
    <div
      className={`relative flex items-center justify-center transition-all duration-700 select-none ${
        isHero ? 'scale-100' : ''
      }`}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerLeave}
        role="img"
        aria-label={`Interactive 3D Atmospheric Particle Globe${
          thinkingStage ? ` in ${thinkingStage} mode` : ''
        }`}
        className={`block w-full h-full ${
          isInteractive ? 'cursor-pointer active:cursor-grabbing' : ''
        }`}
        style={{ width: size, height: size, touchAction: 'none' }}
      />
    </div>
  );
}
