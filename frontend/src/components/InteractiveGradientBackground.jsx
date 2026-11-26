import React, { useEffect, useRef } from 'react';

/**
 * InteractiveGradientBackground — Pure Obsidian & White Luxury Silk Backdrop
 * Renders a deep obsidian velvet canvas with pointer-tracked silver-white illumination,
 * gentle horizon glow, deep vignette, and subtle fractal film grain texture.
 */
export default function InteractiveGradientBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;

    let targetX = typeof window !== 'undefined' ? window.innerWidth / 2 : 600;
    let targetY = typeof window !== 'undefined' ? window.innerHeight * 0.3 : 300;
    let currentX = targetX;
    let currentY = targetY;

    let time = 0;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const render = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      time += 0.006;

      ctx.clearRect(0, 0, width, height);

      // Deep Obsidian Base
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, width, height);

      if (typeof ctx.createRadialGradient !== 'function') {
        return;
      }

      // Upper Silken Horizon Illumination
      const topArcX = width * 0.5 + Math.sin(time * 0.65) * (width * 0.08);
      const topArcY = -80 + Math.cos(time * 0.45) * 30;
      const topRadius = Math.max(width * 0.72, 720);
      const topGradient = ctx.createRadialGradient(topArcX, topArcY, 0, topArcX, topArcY, topRadius);
      topGradient.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
      topGradient.addColorStop(0.38, 'rgba(228, 228, 231, 0.02)');
      topGradient.addColorStop(0.75, 'rgba(161, 161, 170, 0.005)');
      topGradient.addColorStop(1, 'transparent');

      ctx.fillStyle = topGradient;
      ctx.fillRect(0, 0, width, height);

      // Pointer-Tracked Monochrome Specular Aura
      const pointerRadius = Math.min(Math.max(width * 0.45, 480), 820);
      const pointerGradient = ctx.createRadialGradient(
        currentX,
        currentY,
        0,
        currentX,
        currentY,
        pointerRadius
      );
      pointerGradient.addColorStop(0, 'rgba(255, 255, 255, 0.075)');
      pointerGradient.addColorStop(0.35, 'rgba(244, 244, 245, 0.025)');
      pointerGradient.addColorStop(0.7, 'rgba(212, 212, 216, 0.008)');
      pointerGradient.addColorStop(1, 'transparent');

      ctx.fillStyle = pointerGradient;
      ctx.fillRect(0, 0, width, height);

      // Subtle Vignette Framing
      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.35,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9
      );
      vignette.addColorStop(0, 'transparent');
      vignette.addColorStop(0.75, 'rgba(0, 0, 0, 0.35)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.82)');

      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -2,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: '#050508',
      }}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Monochrome Fractal Film Grain Finish */}
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.14,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      >
        <filter id="obsidian-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#obsidian-film-grain)" />
      </svg>
    </div>
  );
}
