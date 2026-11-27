import {
  CITY_NODES,
  TELEMETRY_CONNECTIONS,
  latLngToXYZ,
  rotateX,
  rotateY,
  project,
} from './globeMath';

function drawRingParticle(ctx, angle, orbitR, tilt, cx, cy, fov, size, colorRgb, alphaScale) {
  const ox = Math.cos(angle) * orbitR;
  const oz = Math.sin(angle) * orbitR;
  const oy = oz * Math.sin(tilt);
  const rz = oz * Math.cos(tilt);
  const [sx, sy] = project(ox, oy, rz, cx, cy, fov);
  const front = Math.max(0.08, 1 - (rz + orbitR) / (2 * orbitR));

  ctx.beginPath();
  ctx.arc(sx, sy, size, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${colorRgb}, ${(front * alphaScale).toFixed(2)})`;
  ctx.fill();
}

export function renderGyroRings(ctx, params) {
  const { orbitDots, radius, cx, cy, fov, t, hb, stage } = params;
  const orbitTiltA = 0.42 + hb * 0.18 * Math.sin(t * 0.7);
  const orbitTiltB = -0.38 - hb * 0.18 * Math.cos(t * 0.6);
  const isBoosted = Boolean(stage) || hb > 0.2;
  const orbitR = radius * (isBoosted ? 1.18 + hb * 0.12 : 1.15);
  const orbitAlphaBase = stage ? 0.68 : 0.26 + hb * 0.44;
  const showSecondRing = Boolean(stage) || hb > 0.08;
  const speedA = isBoosted ? 0.85 : 0.32;
  const alphaB = stage ? 0.48 : hb * 0.5;

  for (let k = 0; k < orbitDots.length; k += 1) {
    drawRingParticle(
      ctx,
      orbitDots[k] + t * speedA,
      orbitR,
      orbitTiltA,
      cx,
      cy,
      fov,
      k % 6 === 0 ? 1.85 : 0.95,
      '255, 255, 255',
      orbitAlphaBase
    );
    if (showSecondRing) {
      drawRingParticle(
        ctx,
        -orbitDots[k] + t * 0.62,
        orbitR * 1.08,
        orbitTiltB,
        cx,
        cy,
        fov,
        0.95,
        '228, 228, 231',
        alphaB
      );
    }
  }
}

function drawConnectionArc(ctx, conn, params) {
  const { radius, cx, cy, fov, rx, ry, t, hb, stage } = params;
  const [lat1, lng1] = conn.from;
  const [lat2, lng2] = conn.to;

  let [x1, y1, z1] = latLngToXYZ(lat1, lng1, radius);
  let [x2, y2, z2] = latLngToXYZ(lat2, lng2, radius);
  [x1, y1, z1] = rotateY(...rotateX(x1, y1, z1, rx), ry);
  [x2, y2, z2] = rotateY(...rotateX(x2, y2, z2, rx), ry);

  if (z1 > radius * 0.28 && z2 > radius * 0.28) return;

  const [sx1, sy1] = project(x1, y1, z1, cx, cy, fov);
  const [sx2, sy2] = project(x2, y2, z2, cx, cy, fov);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const midZ = (z1 + z2) / 2;
  const midLen = Math.hypot(midX, midY, midZ) || 1;
  const arcHeight = radius * (1.26 + hb * 0.08);
  const [scx, scy] = project(
    (midX / midLen) * arcHeight,
    (midY / midLen) * arcHeight,
    (midZ / midLen) * arcHeight,
    cx,
    cy,
    fov
  );

  ctx.beginPath();
  ctx.moveTo(sx1, sy1);
  ctx.quadraticCurveTo(scx, scy, sx2, sy2);
  ctx.strokeStyle =
    stage || hb > 0.2 ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 255, 255, 0.13)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const packetT = (Math.sin(t * 1.35 + lat1 * 0.12) + 1) / 2;
  const invT = 1 - packetT;
  const tx = invT * invT * sx1 + 2 * invT * packetT * scx + packetT * packetT * sx2;
  const ty = invT * invT * sy1 + 2 * invT * packetT * scy + packetT * packetT * sy2;

  ctx.beginPath();
  ctx.arc(tx, ty, 1.9, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

export function renderTelemetryArcs(ctx, params) {
  for (const conn of TELEMETRY_CONNECTIONS) {
    drawConnectionArc(ctx, conn, params);
  }
}

function getSelectedBeaconColors(aqi, pulse) {
  const ringAlpha = (0.4 + pulse * 0.35).toFixed(3);
  if (aqi >= 300) return { fill: '#fb7185', ring: `rgba(251, 113, 133, ${ringAlpha})` };
  if (aqi >= 150) return { fill: '#fbbf24', ring: `rgba(251, 191, 36, ${ringAlpha})` };
  return { fill: '#34d399', ring: `rgba(52, 211, 153, ${ringAlpha})` };
}

function drawBeaconLabel(ctx, label, sx, sy, isSelected, placedLabels) {
  const tooClose = placedLabels.some(([px, py]) => Math.abs(px - sx) < 62 && Math.abs(py - sy) < 16);
  if (!isSelected && tooClose) return;

  placedLabels.push([sx, sy]);
  ctx.font = isSelected ? "600 10px 'Geist Mono', monospace" : "400 9px 'Geist Mono', monospace";
  ctx.fillStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.52)';
  ctx.fillText(label, sx + 9, sy + 3);
}

export function renderCityNodes(ctx, params) {
  const { radius, cx, cy, fov, rx, ry, t, cityStr, currentAqi, curSize } = params;
  const cityLower = (cityStr || '').toLowerCase();
  const placedLabels = [];

  for (const node of CITY_NODES) {
    let [x, y, z] = latLngToXYZ(node.lat, node.lng, radius);
    [x, y, z] = rotateY(...rotateX(x, y, z, rx), ry);
    if (z > radius * 0.12) continue;

    const [sx, sy] = project(x, y, z, cx, cy, fov);
    const isSelected = cityLower.includes(node.match);
    const pulse = Math.sin(t * 2.4 + node.lat) * 0.5 + 0.5;
    const colors = isSelected
      ? getSelectedBeaconColors(currentAqi, pulse)
      : { fill: '#ffffff', ring: `rgba(255, 255, 255, ${(0.22 + pulse * 0.2).toFixed(3)})` };

    ctx.beginPath();
    ctx.arc(sx, sy, (isSelected ? 5.2 : 3.0) + pulse * (isSelected ? 5.5 : 2.8), 0, Math.PI * 2);
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = isSelected ? 1.35 : 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy, isSelected ? 3.0 : 1.9, 0, Math.PI * 2);
    ctx.fillStyle = colors.fill;
    ctx.fill();

    if (curSize >= 180) drawBeaconLabel(ctx, node.label, sx, sy, isSelected, placedLabels);
  }
}

export function renderRipplesAndWaves(ctx, cursorRipples, pulseWaves, cx, cy, radius) {
  for (let i = cursorRipples.length - 1; i >= 0; i -= 1) {
    const cr = cursorRipples[i];
    cr.r += 0.9;
    cr.alpha -= 0.025;
    if (cr.alpha <= 0) {
      cursorRipples.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${cr.alpha.toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  for (let i = pulseWaves.length - 1; i >= 0; i -= 1) {
    const wave = pulseWaves[i];
    wave.radius += 0.015;
    wave.alpha -= 0.018;
    if (wave.alpha <= 0) {
      pulseWaves.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, radius * wave.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${wave.alpha * 0.45})`;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
}
