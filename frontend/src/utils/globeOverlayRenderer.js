import {
  CITY_NODES,
  TELEMETRY_CONNECTIONS,
  latLngToXYZ,
  rotateX,
  rotateY,
  project,
} from './globeMath';

export function renderGyroRings(ctx, params) {
  const { orbitDots, radius, cx, cy, fov, t, hb, stage } = params;
  const orbitTiltA = 0.42 + hb * 0.18 * Math.sin(t * 0.7);
  const orbitTiltB = -0.38 - hb * 0.18 * Math.cos(t * 0.6);
  const orbitR = radius * (stage || hb > 0.2 ? 1.18 + hb * 0.12 : 1.15);
  const orbitAlphaBase = stage ? 0.68 : 0.26 + hb * 0.44;
  const showSecondRing = Boolean(stage) || hb > 0.08;

  for (let k = 0; k < orbitDots.length; k += 1) {
    const a1 = orbitDots[k] + t * (stage || hb > 0.2 ? 0.85 : 0.32);
    const ox1 = Math.cos(a1) * orbitR;
    const oz1 = Math.sin(a1) * orbitR;
    const oy1 = oz1 * Math.sin(orbitTiltA);
    const rz1 = oz1 * Math.cos(orbitTiltA);
    const [sx1, sy1] = project(ox1, oy1, rz1, cx, cy, fov);
    const front1 = Math.max(0.08, 1 - (rz1 + orbitR) / (2 * orbitR));

    ctx.beginPath();
    ctx.arc(sx1, sy1, k % 6 === 0 ? 1.85 : 0.95, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${(front1 * orbitAlphaBase).toFixed(2)})`;
    ctx.fill();

    if (showSecondRing) {
      const a2 = -orbitDots[k] + t * 0.62;
      const ox2 = Math.cos(a2) * (orbitR * 1.08);
      const oz2 = Math.sin(a2) * (orbitR * 1.08);
      const oy2 = oz2 * Math.sin(orbitTiltB);
      const rz2 = oz2 * Math.cos(orbitTiltB);
      const [sx2, sy2] = project(ox2, oy2, rz2, cx, cy, fov);
      const front2 = Math.max(0.08, 1 - (rz2 + orbitR) / (2 * orbitR));

      ctx.beginPath();
      ctx.arc(sx2, sy2, 0.95, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(228, 228, 231, ${(front2 * (stage ? 0.48 : hb * 0.5)).toFixed(2)})`;
      ctx.fill();
    }
  }
}

export function renderTelemetryArcs(ctx, params) {
  const { radius, cx, cy, fov, rx, ry, t, hb, stage } = params;
  for (const conn of TELEMETRY_CONNECTIONS) {
    const [lat1, lng1] = conn.from;
    const [lat2, lng2] = conn.to;

    let [x1, y1, z1] = latLngToXYZ(lat1, lng1, radius);
    let [x2, y2, z2] = latLngToXYZ(lat2, lng2, radius);
    [x1, y1, z1] = rotateX(x1, y1, z1, rx);
    [x1, y1, z1] = rotateY(x1, y1, z1, ry);
    [x2, y2, z2] = rotateX(x2, y2, z2, rx);
    [x2, y2, z2] = rotateY(x2, y2, z2, ry);

    if (z1 > radius * 0.28 && z2 > radius * 0.28) continue;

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
    const tx =
      (1 - packetT) * (1 - packetT) * sx1 +
      2 * (1 - packetT) * packetT * scx +
      packetT * packetT * sx2;
    const ty =
      (1 - packetT) * (1 - packetT) * sy1 +
      2 * (1 - packetT) * packetT * scy +
      packetT * packetT * sy2;

    ctx.beginPath();
    ctx.arc(tx, ty, 1.9, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

export function renderCityNodes(ctx, params) {
  const { radius, cx, cy, fov, rx, ry, t, cityStr, currentAqi, curSize } = params;
  const cityLower = (cityStr || '').toLowerCase();
  const placedLabels = [];

  for (const node of CITY_NODES) {
    let [x, y, z] = latLngToXYZ(node.lat, node.lng, radius);
    [x, y, z] = rotateX(x, y, z, rx);
    [x, y, z] = rotateY(x, y, z, ry);

    if (z > radius * 0.12) continue;

    const [sx, sy] = project(x, y, z, cx, cy, fov);
    const isSelected = cityLower.includes(node.match);
    const pulse = Math.sin(t * 2.4 + node.lat) * 0.5 + 0.5;

    let beaconFill = '#ffffff';
    let ringColor = `rgba(255, 255, 255, ${0.22 + pulse * 0.2})`;
    if (isSelected) {
      beaconFill = currentAqi >= 300 ? '#fb7185' : currentAqi >= 150 ? '#fbbf24' : '#34d399';
      ringColor =
        currentAqi >= 300
          ? `rgba(251, 113, 133, ${0.4 + pulse * 0.35})`
          : currentAqi >= 150
          ? `rgba(251, 191, 36, ${0.4 + pulse * 0.35})`
          : `rgba(52, 211, 153, ${0.4 + pulse * 0.35})`;
    }

    ctx.beginPath();
    ctx.arc(sx, sy, (isSelected ? 5.2 : 3.0) + pulse * (isSelected ? 5.5 : 2.8), 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = isSelected ? 1.35 : 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy, isSelected ? 3.0 : 1.9, 0, Math.PI * 2);
    ctx.fillStyle = beaconFill;
    ctx.fill();

    if (curSize >= 180) {
      const tooClose = placedLabels.some(
        ([px2, py2]) => Math.abs(px2 - sx) < 62 && Math.abs(py2 - sy) < 16
      );
      if (isSelected || !tooClose) {
        placedLabels.push([sx, sy]);
        ctx.font = isSelected
          ? "600 10px 'Geist Mono', monospace"
          : "400 9px 'Geist Mono', monospace";
        ctx.fillStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.52)';
        ctx.fillText(node.label, sx + 9, sy + 3);
      }
    }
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
