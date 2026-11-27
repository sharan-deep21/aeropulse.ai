import { useRef, useEffect, useCallback, useMemo } from 'react';
import { buildGlobeGeometry } from '../utils/globeMath';
import { renderGlobeFrame } from '../utils/globeRenderer';

function readLocalCoords(canvas, clientX, clientY) {
  const rect = canvas?.getBoundingClientRect();
  if (!rect) return { lx: 0, ly: 0 };
  return { lx: clientX - rect.left, ly: clientY - rect.top };
}

const DEFAULT_GLOBE_PROPS = {
  size: 280,
  isTyping: false,
  isShifting: false,
  thinkingStage: null,
  selectedCity: 'Delhi-NCR, India',
  aqi: 425,
  isInteractive: true,
  isHero: false,
};

/**
 * GlobeOrb3D — Kinetic Interactive 3D Particle Formation Sphere
 */
export default function GlobeOrb3D({ onOrbClick, ...rawProps }) {
  const { size, isTyping, isShifting, thinkingStage, selectedCity, aqi, isInteractive, isHero } = {
    ...DEFAULT_GLOBE_PROPS,
    ...rawProps,
  };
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
    if (!isShifting && !thinkingStage) return;
    pulseWavesRef.current.push({ radius: 0.72, alpha: 0.9 });
    if (pulseWavesRef.current.length > 5) pulseWavesRef.current.shift();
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

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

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

  const handlePointerEnter = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = readLocalCoords(canvasRef.current, e.clientX, e.clientY);
    Object.assign(hoverRef.current, {
      inside: true,
      x: lx,
      y: ly,
      smoothX: lx,
      smoothY: ly,
      targetBlend: 1,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    hoverRef.current.inside = false;
    hoverRef.current.targetBlend = 0;
    dragRef.current.active = false;
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = readLocalCoords(canvasRef.current, e.clientX, e.clientY);
    Object.assign(hoverRef.current, { inside: true, x: lx, y: ly, targetBlend: 1 });
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startRotY: rotYRef.current,
      startRotX: rotXRef.current,
      moved: false,
    };
    e.target.setPointerCapture?.(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
    const { lx, ly } = readLocalCoords(canvasRef.current, e.clientX, e.clientY);
    const hover = hoverRef.current;

    hover.vx = lx - hover.x;
    hover.vy = ly - hover.y;
    Object.assign(hover, { x: lx, y: ly, inside: true, targetBlend: 1 });

    const now = performance.now();
    if (Math.hypot(hover.vx, hover.vy) > 4.5 && now - hover.lastWakeAt > 90) {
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
      onOrbClick?.();
    }
  }, [onOrbClick]);

  const modeLabel = thinkingStage ? ` in ${thinkingStage} mode` : '';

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
        aria-label={`Interactive 3D Atmospheric Particle Globe${modeLabel}`}
        className={`block w-full h-full ${
          isInteractive ? 'cursor-pointer active:cursor-grabbing' : ''
        }`}
        style={{ width: size, height: size, touchAction: 'none' }}
      />
    </div>
  );
}
