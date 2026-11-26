import React, { useEffect, useRef } from 'react';

const SPHERE_RADIUS = 1.5;
const CAMERA_Z = 8;
const SPHERE_SEGMENTS = 64;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function hexToRgb(color, fallback = 'ffffff') {
  const normalize = (input) => {
    let val = (input || '').trim().replace(/^#/, '');
    if (/^[\da-f]{3}$/i.test(val)) {
      val = val
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    return /^[\da-f]{6}$/i.test(val) ? val : null;
  };
  const hex = normalize(color) ?? normalize(fallback) ?? 'ffffff';
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ];
}

function isInteractiveTarget(target) {
  return (
    target instanceof Element &&
    Boolean(
      target.closest(
        "a,button,input,textarea,select,option,[role='button'],[contenteditable='true']"
      )
    )
  );
}

/**
 * OrbFlowBackground — Fluid Atmospheric Particle Field & Orbital Wave Engine
 * Renders tangential orbital airflow currents, pointer magnetic attraction,
 * concentric click ripple shockwaves, and deformable meridian waves.
 */
export default function OrbFlowBackground({
  numLatitudeLines = 14,
  numFlowLines = 52,
  particlesPerLine = 4,
  orbRadiusPx = 155,
  orbColor = '#ffffff',
  flowColor = '#d4d4d8',
  orbRotationSpeed = 0.14,
  orbPoleSpeed = 0.045,
  lineWidth = 0.75,
  particleSize = 2.2,
  floatAmplitude = 6,
  floatSpeed = 1.0,
  driftAmplitude = 0.12,
  enableMouseInteraction = true,
  attractRadius = 110,
  pushRadius = 180,
  enableClickEffects = true,
  enablePokeEffects = true,
  pokeAmplitudePx = 10,
  pokeDuration = 2.6,
  maxPokes = 3,
  showCenterField = true,
  className = '',
  style = {},
}) {
  const canvasRef = useRef(null);
  const configRef = useRef({
    numLatitudeLines,
    numFlowLines,
    particlesPerLine,
    orbRadiusPx,
    orbColor,
    flowColor,
    orbRotationSpeed,
    orbPoleSpeed,
    lineWidth,
    particleSize,
    floatAmplitude,
    floatSpeed,
    driftAmplitude,
    enableMouseInteraction,
    attractRadius,
    pushRadius,
    enableClickEffects,
    enablePokeEffects,
    pokeAmplitudePx,
    pokeDuration,
    maxPokes,
    showCenterField,
  });

  configRef.current = {
    numLatitudeLines,
    numFlowLines,
    particlesPerLine,
    orbRadiusPx,
    orbColor,
    flowColor,
    orbRotationSpeed,
    orbPoleSpeed,
    lineWidth,
    particleSize,
    floatAmplitude,
    floatSpeed,
    driftAmplitude,
    enableMouseInteraction,
    attractRadius,
    pushRadius,
    enableClickEffects,
    enablePokeEffects,
    pokeAmplitudePx,
    pokeDuration,
    maxPokes,
    showCenterField,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      return;
    }
    if (!ctx || typeof ctx.clearRect !== 'function') return;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let animationFrameId = 0;
    let paused = typeof document !== 'undefined' && document.visibilityState === 'hidden';

    let mouseX = -9999;
    let mouseY = -9999;
    let mouseActive = false;

    const particles = [];
    const ripples = [];
    const bursts = [];
    const pokes = [];

    const startTime = performance.now();
    let lastFrameTime = startTime;
    let initializedParticleCount = -1;

    function initializeParticles(config) {
      particles.length = 0;
      const total = Math.min(4000, config.numFlowLines * config.particlesPerLine);
      const exclusionRadius = config.orbRadiusPx * 1.15;

      for (let i = 0; i < total; i += 1) {
        let x = width / 2;
        let y = height / 2;
        for (let attempt = 0; attempt < 30; attempt += 1) {
          x = Math.random() * width;
          y = Math.random() * height;
          if (Math.hypot(x - width / 2, y - height / 2) > exclusionRadius) break;
        }
        particles.push({
          x,
          y,
          phase: Math.random() * Math.PI * 2,
        });
      }
      initializedParticleCount = total;
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initializeParticles(configRef.current);
    }

    function handlePointerMove(event) {
      if (event.pointerType === 'touch') {
        mouseActive = false;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      if (localX < 0 || localY < 0 || localX > rect.width || localY > rect.height) {
        mouseActive = false;
        return;
      }
      mouseX = localX;
      mouseY = localY;
      mouseActive = true;
    }

    function handleClick(event) {
      if (event.button !== 0 || isInteractiveTarget(event.target)) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const config = configRef.current;
      const nowSeconds = (performance.now() - startTime) / 1000;

      if (config.enableClickEffects) {
        ripples.push({ x, y, radius: 0, life: 1 });
        bursts.push({ x, y, life: 1 });
        if (ripples.length > 6) ripples.shift();
        if (bursts.length > 6) bursts.shift();
      }

      if (!config.enablePokeEffects || config.maxPokes === 0) return;

      const centerX = width / 2;
      const centerY = height * 0.36;
      const dx = x - centerX;
      const dy = y - centerY;
      if (Math.hypot(dx, dy) >= config.orbRadiusPx * 1.4) return;

      const cosineLatitude = clamp((centerY - y) / Math.max(1, config.orbRadiusPx), -1, 1);
      const latitude = Math.acos(cosineLatitude);
      const sineLatitude = Math.sin(latitude);
      let relativeLongitude = Math.PI / 2;
      if (sineLatitude > 0.02) {
        relativeLongitude = Math.acos(clamp(dx / (sineLatitude * config.orbRadiusPx), -1, 1));
      }
      pokes.push({
        latitude,
        longitude: relativeLongitude + nowSeconds * config.orbRotationSpeed,
        startedAt: nowSeconds,
        strength: 1,
      });
      while (pokes.length > config.maxPokes) pokes.shift();
    }

    function drawParticles(config, time, deltaTime, flowRgb) {
      const centerX = width / 2;
      const centerY = height * 0.36;
      const pSize = config.particleSize;
      const fadeStart = config.orbRadiusPx * 1.2;
      const fadeEnd = config.orbRadiusPx * 0.85;

      const speedMul = config.floatSpeed;
      const ampMul = config.floatAmplitude / 6;
      const baseUp = 14 * speedMul;
      const amp1 = 9 * ampMul * speedMul;
      const amp2 = 7 * ampMul * speedMul;
      const amp3 = 3 * (config.driftAmplitude / 0.12) * speedMul;
      const deflR = config.orbRadiusPx * 1.55;
      const outPush = 42 * speedMul;
      const swirlF = 34 * speedMul;
      const mousePull = 62 * speedMul;
      const clickPush = mousePull * 2.2;

      for (const p of particles) {
        const dx = p.x - centerX;
        const dy = p.y - centerY;
        const dist = Math.hypot(dx, dy);

        let vx = 0;
        let vy = -baseUp;

        vx += amp1 * Math.sin(0.01 * dx + 0.12 * speedMul * time) * Math.cos(0.01 * dy);
        vy -= amp1 * Math.cos(0.01 * dx + 0.12 * speedMul * time) * Math.sin(0.01 * dy);

        vx += amp2 * Math.cos(0.015 * dy - 0.09 * speedMul * time) * Math.sin(0.015 * dx);
        vy -= amp2 * Math.sin(0.015 * dy - 0.09 * speedMul * time) * Math.cos(0.015 * dx);

        vx += amp3 * Math.cos(0.004 * dy + 0.06 * speedMul * time) * Math.sin(0.004 * dx);

        if (dist > 0.5 && dist < deflR) {
          const force = 1 - dist / deflR;
          const nx = dx / dist;
          const ny = dy / dist;
          vx += nx * force * outPush - ny * force * swirlF;
          vy += ny * force * outPush + nx * force * swirlF;
        }

        if (config.enableMouseInteraction && mouseActive && config.attractRadius > 0) {
          const mdx = mouseX - p.x;
          const mdy = mouseY - p.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < config.attractRadius && mDist > 0.5) {
            const f = 1 - mDist / config.attractRadius;
            vx += (mdx / mDist) * f * mousePull;
            vy += (mdy / mDist) * f * mousePull;
          }
        }

        if (config.enableClickEffects && config.pushRadius > 0) {
          for (const burst of bursts) {
            const bdx = p.x - burst.x;
            const bdy = p.y - burst.y;
            const bDist = Math.hypot(bdx, bdy);
            if (bDist < config.pushRadius && bDist > 0.5) {
              const f = 1 - bDist / config.pushRadius;
              const pf = f * clickPush * burst.life;
              vx += (bdx / bDist) * pf;
              vy += (bdy / bDist) * pf;
            }
          }
        }

        vx += Math.sin(time * 0.7 + p.phase) * 2.1 * speedMul;
        vy += Math.cos(time * 0.6 + p.phase * 1.3) * 2.1 * speedMul;

        p.x += vx * deltaTime;
        p.y += vy * deltaTime;

        if (p.y > height + 40) {
          p.y = -35;
          p.x = Math.random() * width;
        } else if (p.y < -40) {
          p.y = height + 25;
        }
        if (p.x < -40) p.x = width + 25;
        else if (p.x > width + 40) p.x = -25;

        const finalDist = Math.hypot(p.x - centerX, p.y - centerY);
        let opacity = 1;
        if (finalDist < fadeStart) {
          opacity = clamp((finalDist - fadeEnd) / (fadeStart - fadeEnd), 0, 1);
        }
        if (opacity <= 0.02) continue;

        ctx.beginPath();
        ctx.arc(p.x, p.y, pSize * 1.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${(0.08 * opacity).toFixed(3)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, pSize * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${(0.45 * opacity).toFixed(3)})`;
        ctx.fill();
      }
    }

    function drawOrbWaveFilaments(config, time, orbRgb) {
      if (!config.showCenterField) return;
      const centerX = width / 2;
      const centerY = height * 0.36;
      const orbScale = config.orbRadiusPx / SPHERE_RADIUS;
      const rotation = time * config.orbRotationSpeed;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const pokeDur = config.pokeDuration;
      const pokeDecayT = Math.max(0.15, pokeDur * 0.32);
      const pokeAmp = (config.pokeAmplitudePx * SPHERE_RADIUS) / Math.max(50, config.orbRadiusPx);

      for (let l = 0; l < config.numLatitudeLines; l += 1) {
        const progress = ((time * config.orbPoleSpeed + l / config.numLatitudeLines) % 1 + 1) % 1;
        const lat = progress * Math.PI;
        const sinLat = Math.sin(lat);
        if (sinLat < 0.04) continue;

        const circR = sinLat * SPHERE_RADIUS * 1.15;
        const baseY = Math.cos(lat) * SPHERE_RADIUS;
        const px = [];
        const py = [];
        const depths = [];

        for (let seg = 0; seg <= SPHERE_SEGMENTS; seg += 1) {
          const ang = (seg / SPHERE_SEGMENTS) * Math.PI * 2;
          let lx = Math.cos(ang) * circR;
          let ly = baseY;
          let lz = Math.sin(ang) * circR;

          if (config.enablePokeEffects && pokes.length > 0) {
            for (const poke of pokes) {
              const age = time - poke.startedAt;
              if (age < 0 || age > pokeDur) continue;
              let dlng = ang - poke.longitude;
              dlng -= Math.PI * 2 * Math.round(dlng / (Math.PI * 2));
              const d = Math.hypot(lat - poke.latitude, dlng * sinLat);
              const disp =
                pokeAmp *
                poke.strength *
                Math.sin(d * 3.5 - age * 9) *
                Math.exp(-age / pokeDecayT) *
                Math.exp(-d / 0.7);
              const s = 1 + disp / SPHERE_RADIUS;
              lx *= s;
              ly *= s;
              lz *= s;
            }
          }

          const rx = lx * cosR + lz * sinR;
          const rz = -lx * sinR + lz * cosR;
          const persp = CAMERA_Z / (CAMERA_Z - rz);
          px.push(centerX + rx * persp * orbScale);
          py.push(centerY - ly * persp * orbScale);
          depths.push(clamp((rz / SPHERE_RADIUS + 1) / 2, 0, 1));
        }

        for (let seg = 0; seg < SPHERE_SEGMENTS; seg += 1) {
          const op = ((depths[seg] + depths[seg + 1]) / 2) * 0.14 + 0.02;
          ctx.strokeStyle = `rgba(${orbRgb[0]}, ${orbRgb[1]}, ${orbRgb[2]}, ${op})`;
          ctx.lineWidth = config.lineWidth;
          ctx.beginPath();
          ctx.moveTo(px[seg], py[seg]);
          ctx.lineTo(px[seg + 1], py[seg + 1]);
          ctx.stroke();
        }
      }
    }

    function drawRipples(config, deltaTime, flowRgb) {
      if (!config.enableClickEffects) {
        ripples.length = 0;
        bursts.length = 0;
        return;
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        ripples[i].radius += 190 * deltaTime;
        ripples[i].life -= 0.9 * deltaTime;
        if (ripples[i].life <= 0) ripples.splice(i, 1);
      }

      for (const r of ripples) {
        if (r.radius < 4) continue;
        ctx.strokeStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${r.life * 0.35})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (r.radius > 28) {
          ctx.strokeStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${r.life * 0.16})`;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius * 0.62, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        bursts[i].life -= 2.4 * deltaTime;
        if (bursts[i].life <= 0) bursts.splice(i, 1);
      }
    }

    function drawFrame(now) {
      if (paused) return;
      const config = configRef.current;
      const elapsed = (now - startTime) / 1000;
      const deltaTime = clamp((now - lastFrameTime) / 1000, 0, 0.05);
      lastFrameTime = now;

      const expectedCount = Math.min(4000, config.numFlowLines * config.particlesPerLine);
      if (expectedCount !== initializedParticleCount) {
        initializeParticles(config);
      }

      for (let i = pokes.length - 1; i >= 0; i -= 1) {
        if (elapsed - pokes[i].startedAt > config.pokeDuration) pokes.splice(i, 1);
      }

      ctx.clearRect(0, 0, width, height);
      const orbRgb = hexToRgb(config.orbColor, 'ffffff');
      const flowRgb = hexToRgb(config.flowColor, 'd4d4d8');

      drawParticles(config, elapsed, deltaTime, flowRgb);
      drawOrbWaveFilaments(config, elapsed, orbRgb);
      drawRipples(config, deltaTime, flowRgb);

      animationFrameId = window.requestAnimationFrame(drawFrame);
    }

    const handleVisibilityChange = () => {
      paused = document.visibilityState === 'hidden';
      if (paused) window.cancelAnimationFrame(animationFrameId);
      else {
        lastFrameTime = performance.now();
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    resizeCanvas();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    if (ro) ro.observe(canvas);
    else window.addEventListener('resize', resizeCanvas);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('click', handleClick);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!paused) animationFrameId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      ro?.disconnect();
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
      style={{ zIndex: -1, ...style }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
