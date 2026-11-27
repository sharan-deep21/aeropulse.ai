import { rotateX, rotateY, project } from './globeMath';
import {
  renderGyroRings,
  renderTelemetryArcs,
  renderCityNodes,
  renderRipplesAndWaves,
} from './globeOverlayRenderer';

function syncCanvasMetrics(canvas, ctx, curSize) {
  const isMicro = curSize <= 48;
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
  const w = canvas.clientWidth || curSize;
  const h = canvas.clientHeight || curSize;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h, cx: w / 2, cy: h / 2, radius: Math.min(w, h) * (isMicro ? 0.39 : 0.36), isMicro };
}

function stepHoverSmoothing(hover) {
  hover.blend += (hover.targetBlend - hover.blend) * 0.085;
  if (!hover.inside && hover.blend < 0.01) hover.blend = 0;
  hover.smoothX += (hover.x - hover.smoothX) * 0.18;
  hover.smoothY += (hover.y - hover.smoothY) * 0.18;
}

function stepOrbRotation(refs, hover, cx, cy, radius, state, isMicro) {
  if (refs.dragRef.current.active) return;

  const { isTyping, isShifting, thinkingStage, isInteractive } = state;
  if (!isMicro && isInteractive && hover.inside) {
    const normX = (hover.smoothX - cx) / Math.max(1, radius);
    const normY = (hover.smoothY - cy) / Math.max(1, radius);
    refs.rotXRef.current += (0.28 - normY * 0.36 - refs.rotXRef.current) * 0.06;
    refs.rotYRef.current += 0.0048 + normX * 0.009;
    return;
  }

  const baseSpeed = thinkingStage === 'synthesizing' ? 0.014 : thinkingStage ? 0.0095 : 0.0022;
  const rotSpeed = isShifting ? 0.016 : isTyping && !thinkingStage ? 0.0075 : baseSpeed;
  refs.rotYRef.current += rotSpeed;
  refs.rotXRef.current += (0.28 - refs.rotXRef.current) * 0.03;
}

function advanceOrbPhysics(refs, hover, cx, cy, radius, state, isMicro) {
  stepHoverSmoothing(hover);
  stepOrbRotation(refs, hover, cx, cy, radius, state, isMicro);
  const dt = state.thinkingStage || hover.blend > 0.2 ? 0.03 : state.isTyping ? 0.022 : 0.016;
  refs.timeRef.current += dt;
}

function drawAtmosphereAndHorizon(ctx, metrics, hover, hoverActive, stage) {
  const { w, h, cx, cy, radius, isMicro } = metrics;
  const hb = hover.blend;
  const haloGrad = ctx.createRadialGradient(
    hoverActive ? hover.smoothX : cx,
    hoverActive ? hover.smoothY : cy,
    radius * 0.25,
    cx,
    cy,
    radius * (1.46 + hb * 0.14)
  );
  const centerAlpha = stage || hb > 0.1 ? 0.11 : 0.055;
  haloGrad.addColorStop(0, `rgba(255, 255, 255, ${centerAlpha.toFixed(3)})`);
  haloGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.016)');
  haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = haloGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.beginPath();
  ctx.arc(cx, cy, radius * (1 + hb * 0.045), 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 255, 255, ${(stage ? 0.16 : 0.08 + hb * 0.1).toFixed(3)})`;
  ctx.lineWidth = isMicro ? 0.6 : 1;
  ctx.stroke();
}

function computeStageModulation(stage, typing, shifting, phi, theta, radarAngle, t) {
  if (typing) return { radial: 0.045 * Math.sin(phi * 8.0 - t * 6.5), shimmer: 0.16 };
  if (stage === 'purifying') return { radial: 0.06 * Math.sin(t * 2.6 + phi * 2.0), shimmer: 0.2 };
  if (stage === 'quantifying') {
    return { radial: 0.055 * Math.sin(theta * 5.0 + t * 4.5) * Math.sin(phi), shimmer: 0.18 };
  }
  if (stage === 'synthesizing' || shifting) {
    return { radial: 0.04 * Math.cos(phi * 6.0 + t * 5.0), shimmer: 0.22 };
  }
  if (stage === 'scanning') {
    let angDiff = Math.abs(theta - radarAngle);
    if (angDiff > Math.PI) angDiff = Math.PI * 2 - angDiff;
    if (angDiff < 0.35) {
      const beam = 1 - angDiff / 0.35;
      return { radial: 0.045 * beam, shimmer: 0.55 * beam };
    }
  }
  return { radial: 0, shimmer: 0 };
}

function morphDotOnHover(dot, t, hb) {
  const [dx0, dy0, dz0, phi, theta, streamGroup] = dot;
  const twist = phi * 3.2 - t * 2.1 + streamGroup * Math.PI * 2;
  const vortexSpin = theta + t * 0.65 * hb + Math.cos(phi * 4.0 - t * 2.4) * 0.38 * hb;
  const morphedPhi = phi + Math.sin(theta * 3.0 + t * 1.9) * 0.16 * hb;
  return {
    px: dx0 + (Math.cos(vortexSpin) * Math.sin(morphedPhi) - dx0) * hb,
    py: dy0 + (Math.cos(morphedPhi) - dy0) * hb,
    pz: dz0 + (Math.sin(vortexSpin) * Math.sin(morphedPhi) - dz0) * hb,
    radial: Math.sin(twist) * 0.11 * hb + 0.03 * hb,
    shimmer: 0.12 * hb,
  };
}

function applyCursorVortex(sx, sy, hover, influenceR, hb, excitedParticles) {
  const dxCursor = sx - hover.smoothX;
  const dyCursor = sy - hover.smoothY;
  const dist = Math.hypot(dxCursor, dyCursor);
  if (dist >= influenceR) return { sx, sy, shimmer: 0, extraSize: 0 };

  const falloff = Math.pow(1 - dist / influenceR, 1.55) * hb;
  const invDist = dist > 0.5 ? 1 / dist : 0;
  const nextX = sx + dxCursor * invDist * (falloff * 18) - dyCursor * invDist * (falloff * 24);
  const nextY = sy + dyCursor * invDist * (falloff * 18) + dxCursor * invDist * (falloff * 24);

  if (falloff > 0.26 && excitedParticles.length < 28) {
    excitedParticles.push([nextX, nextY, falloff]);
  }
  return { sx: nextX, sy: nextY, shimmer: falloff * 0.65, extraSize: falloff * 1.45 };
}

function renderSynapseFilaments(ctx, excitedParticles, hover, t, hb) {
  for (let a = 0; a < excitedParticles.length; a += 1) {
    const [x1, y1, f1] = excitedParticles[a];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(hover.smoothX, hover.smoothY);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.18 * f1 * hb).toFixed(3)})`;
    ctx.lineWidth = 0.7;
    ctx.stroke();

    for (let b = a + 1; b < excitedParticles.length; b += 1) {
      const [x2, y2, f2] = excitedParticles[b];
      const pairDist = Math.hypot(x2 - x1, y2 - y1);
      if (pairDist < 42) {
        const pairAlpha = (1 - pairDist / 42) * Math.min(f1, f2) * 0.42 * hb;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${pairAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }
  }

  ctx.beginPath();
  ctx.arc(hover.smoothX, hover.smoothY, 10 + Math.sin(t * 4) * 2.5, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 * hb).toFixed(3)})`;
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

function renderParticleDots(ctx, dots, renderCtx) {
  const { metrics, state, rx, ry, t, hover, hoverActive, fov } = renderCtx;
  const { cx, cy, radius, isMicro } = metrics;
  const { isTyping: typing, isShifting: shifting, thinkingStage: stage } = state;
  const radarAngle = (t * 2.1) % (Math.PI * 2);
  const influenceR = radius * 0.68;
  const excitedParticles = [];
  const hb = hover.blend;

  for (let i = 0; i < dots.length; i += 1) {
    const dot = dots[i];
    const base = hoverActive
      ? morphDotOnHover(dot, t, hb)
      : { px: dot[0], py: dot[1], pz: dot[2], radial: 0, shimmer: 0 };
    const mod = computeStageModulation(stage, typing, shifting, dot[3], dot[4], radarAngle, t);
    const r = radius * (1.0 + base.radial + mod.radial);

    const [x, y, z] = rotateY(...rotateX(base.px * r, base.py * r, base.pz * r, rx), ry);
    if (z > radius * 0.22) continue;

    let [sx, sy] = project(x, y, z, cx, cy, fov);
    let shimmerBoost = base.shimmer + mod.shimmer;
    let extraSize = 0;

    if (hoverActive && z < radius * 0.06) {
      const vortex = applyCursorVortex(sx, sy, hover, influenceR, hb, excitedParticles);
      sx = vortex.sx;
      sy = vortex.sy;
      shimmerBoost += vortex.shimmer;
      extraSize = vortex.extraSize;
    }

    const frontness = Math.max(0.08, 1 - (z + radius) / (2 * radius));
    const alpha = Math.min(1, frontness * 0.84 + shimmerBoost);
    const dotSize = (isMicro ? 0.65 : 0.92) + frontness * (isMicro ? 0.55 : 0.86) + shimmerBoost * 0.55 + extraSize;

    ctx.beginPath();
    ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    ctx.fill();
  }

  return excitedParticles;
}

function safeGet2DContext(canvas) {
  try {
    const ctx = canvas.getContext('2d');
    return ctx && typeof ctx.clearRect === 'function' ? ctx : null;
  } catch {
    return null;
  }
}

export function renderGlobeFrame(canvas, geometry, refs, reducedMotion = false) {
  const ctx = safeGet2DContext(canvas);
  if (!ctx) return;

  const state = refs.stateRef.current;
  const metrics = syncCanvasMetrics(canvas, ctx, state.size);
  const hover = refs.hoverRef.current;

  if (!reducedMotion) {
    advanceOrbPhysics(refs, hover, metrics.cx, metrics.cy, metrics.radius, state, metrics.isMicro);
  }

  const hoverActive = !metrics.isMicro && state.isInteractive && hover.blend > 0.01;
  const t = refs.timeRef.current;
  const fov = 560;

  ctx.clearRect(0, 0, metrics.w, metrics.h);
  drawAtmosphereAndHorizon(ctx, metrics, hover, hoverActive, state.thinkingStage);

  const rx = refs.rotXRef.current;
  const ry = refs.rotYRef.current;
  const excitedParticles = renderParticleDots(ctx, geometry.dots, {
    metrics,
    state,
    rx,
    ry,
    t,
    hover,
    hoverActive,
    fov,
  });

  if (hoverActive && excitedParticles.length > 2) {
    renderSynapseFilaments(ctx, excitedParticles, hover, t, hover.blend);
  }
  if (metrics.isMicro) return;

  const overlayParams = {
    orbitDots: geometry.orbitDots,
    radius: metrics.radius,
    cx: metrics.cx,
    cy: metrics.cy,
    fov,
    rx,
    ry,
    t,
    hb: hover.blend,
    stage: state.thinkingStage,
    cityStr: state.selectedCity,
    currentAqi: state.aqi,
    curSize: state.size,
  };
  renderGyroRings(ctx, overlayParams);
  renderTelemetryArcs(ctx, overlayParams);
  renderCityNodes(ctx, overlayParams);
  renderRipplesAndWaves(
    ctx,
    refs.cursorRipplesRef.current,
    refs.pulseWavesRef.current,
    metrics.cx,
    metrics.cy,
    metrics.radius
  );
}
