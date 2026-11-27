import { rotateX, rotateY, project } from './globeMath';
import {
  renderGyroRings,
  renderTelemetryArcs,
  renderCityNodes,
  renderRipplesAndWaves,
} from './globeOverlayRenderer';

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

export function renderGlobeFrame(canvas, geometry, refs, reducedMotion = false) {
  let ctx = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    return;
  }
  if (!ctx || typeof ctx.clearRect !== 'function') return;

  const {
    isTyping: typing,
    isShifting: shifting,
    thinkingStage: stage,
    selectedCity: cityStr,
    aqi: currentAqi,
    size: curSize,
    isInteractive: interactive,
  } = refs.stateRef.current;

  const isMicro = curSize <= 48;
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
  const w = canvas.clientWidth || curSize;
  const h = canvas.clientHeight || curSize;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) * (isMicro ? 0.39 : 0.36);
  const fov = 560;

  const hover = refs.hoverRef.current;
  hover.blend += (hover.targetBlend - hover.blend) * 0.085;
  if (!hover.inside && hover.blend < 0.01) hover.blend = 0;
  hover.smoothX += (hover.x - hover.smoothX) * 0.18;
  hover.smoothY += (hover.y - hover.smoothY) * 0.18;

  const hoverActive = !isMicro && interactive && hover.blend > 0.01;
  const hb = hover.blend;

  if (!reducedMotion) {
    if (!refs.dragRef.current.active && !isMicro && interactive && hover.inside) {
      const normX = (hover.smoothX - cx) / Math.max(1, radius);
      const normY = (hover.smoothY - cy) / Math.max(1, radius);
      refs.rotXRef.current += (0.28 - normY * 0.36 - refs.rotXRef.current) * 0.06;
      refs.rotYRef.current += 0.0048 + normX * 0.009;
    } else if (!refs.dragRef.current.active) {
      let rotSpeed = 0.0022;
      if (typing) rotSpeed = 0.0075;
      if (shifting) rotSpeed = 0.016;
      if (stage) rotSpeed = stage === 'synthesizing' ? 0.014 : 0.0095;
      refs.rotYRef.current += rotSpeed;
      refs.rotXRef.current += (0.28 - refs.rotXRef.current) * 0.03;
    }

    refs.timeRef.current += stage || hb > 0.2 ? 0.03 : typing ? 0.022 : 0.016;
  }

  const t = refs.timeRef.current;
  ctx.clearRect(0, 0, w, h);

  const haloGrad = ctx.createRadialGradient(
    hoverActive ? hover.smoothX : cx,
    hoverActive ? hover.smoothY : cy,
    radius * 0.25,
    cx,
    cy,
    radius * (1.46 + hb * 0.14)
  );
  haloGrad.addColorStop(
    0,
    `rgba(255, 255, 255, ${(stage || hb > 0.1 ? 0.11 : 0.055).toFixed(3)})`
  );
  haloGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.016)');
  haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = haloGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.beginPath();
  ctx.arc(cx, cy, radius * (1 + hb * 0.045), 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 255, 255, ${(stage ? 0.16 : 0.08 + hb * 0.1).toFixed(3)})`;
  ctx.lineWidth = isMicro ? 0.6 : 1;
  ctx.stroke();

  const ry = refs.rotYRef.current;
  const rx = refs.rotXRef.current;
  const radarAngle = (t * 2.1) % (Math.PI * 2);
  const influenceR = radius * 0.68;
  const excitedParticles = [];
  const { dots, orbitDots } = geometry;

  for (let i = 0; i < dots.length; i += 1) {
    const [dx0, dy0, dz0, phi, theta, streamGroup] = dots[i];
    let radialScale = 1.0;
    let shimmerBoost = 0.0;
    let px = dx0;
    let py = dy0;
    let pz = dz0;

    if (hoverActive) {
      const twist = phi * 3.2 - t * 2.1 + streamGroup * Math.PI * 2;
      const ribbonWave = Math.sin(twist) * 0.11 * hb;
      const vortexSpin = theta + t * 0.65 * hb + Math.cos(phi * 4.0 - t * 2.4) * 0.38 * hb;
      const morphedPhi = phi + Math.sin(theta * 3.0 + t * 1.9) * 0.16 * hb;

      px = dx0 + (Math.cos(vortexSpin) * Math.sin(morphedPhi) - dx0) * hb;
      py = dy0 + (Math.cos(morphedPhi) - dy0) * hb;
      pz = dz0 + (Math.sin(vortexSpin) * Math.sin(morphedPhi) - dz0) * hb;
      radialScale += ribbonWave + 0.03 * hb;
      shimmerBoost += 0.12 * hb;
    }

    if (typing) {
      radialScale += 0.045 * Math.sin(phi * 8.0 - t * 6.5);
      shimmerBoost += 0.16;
    } else if (stage === 'purifying') {
      radialScale += 0.06 * Math.sin(t * 2.6 + phi * 2.0);
      shimmerBoost += 0.2;
    } else if (stage === 'quantifying') {
      radialScale += 0.055 * Math.sin(theta * 5.0 + t * 4.5) * Math.sin(phi);
      shimmerBoost += 0.18;
    } else if (stage === 'synthesizing' || shifting) {
      radialScale += 0.04 * Math.cos(phi * 6.0 + t * 5.0);
      shimmerBoost += 0.22;
    } else if (stage === 'scanning') {
      let angDiff = Math.abs(theta - radarAngle);
      if (angDiff > Math.PI) angDiff = Math.PI * 2 - angDiff;
      if (angDiff < 0.35) {
        const beam = 1 - angDiff / 0.35;
        radialScale += 0.045 * beam;
        shimmerBoost += 0.55 * beam;
      }
    }

    const r = radius * radialScale;
    let [x, y, z] = [px * r, py * r, pz * r];
    [x, y, z] = rotateX(x, y, z, rx);
    [x, y, z] = rotateY(x, y, z, ry);

    if (z > radius * 0.22) continue;

    let [sx, sy] = project(x, y, z, cx, cy, fov);
    const frontness = Math.max(0.08, 1 - (z + radius) / (2 * radius));
    let extraSize = 0;

    if (hoverActive && z < radius * 0.06) {
      const dxCursor = sx - hover.smoothX;
      const dyCursor = sy - hover.smoothY;
      const dist = Math.hypot(dxCursor, dyCursor);

      if (dist < influenceR) {
        const falloff = Math.pow(1 - dist / influenceR, 1.55) * hb;
        const invDist = dist > 0.5 ? 1 / dist : 0;
        sx += dxCursor * invDist * (falloff * 18) - dyCursor * invDist * (falloff * 24);
        sy += dyCursor * invDist * (falloff * 18) + dxCursor * invDist * (falloff * 24);
        shimmerBoost += falloff * 0.65;
        extraSize = falloff * 1.45;
        if (falloff > 0.26 && excitedParticles.length < 28) {
          excitedParticles.push([sx, sy, falloff]);
        }
      }
    }

    const alpha = Math.min(1, frontness * 0.84 + shimmerBoost);
    const dotSize =
      (isMicro ? 0.65 : 0.92) +
      frontness * (isMicro ? 0.55 : 0.86) +
      shimmerBoost * 0.55 +
      extraSize;

    ctx.beginPath();
    ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
    ctx.fill();
  }

  if (hoverActive && excitedParticles.length > 2) {
    renderSynapseFilaments(ctx, excitedParticles, hover, t, hb);
  }

  if (!isMicro) {
    renderGyroRings(ctx, { orbitDots, radius, cx, cy, fov, t, hb, stage });
    renderTelemetryArcs(ctx, { radius, cx, cy, fov, rx, ry, t, hb, stage });
    renderCityNodes(ctx, { radius, cx, cy, fov, rx, ry, t, cityStr, currentAqi, curSize });
    renderRipplesAndWaves(
      ctx,
      refs.cursorRipplesRef.current,
      refs.pulseWavesRef.current,
      cx,
      cy,
      radius
    );
  }
}
