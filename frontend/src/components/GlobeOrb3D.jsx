import React, { useRef, useEffect, useCallback, useMemo } from 'react';

/**
 * GlobeOrb3D — Kinetic Interactive 3D Particle Formation Sphere
 * Features:
 * - 1,600 Fibonacci-distributed monochrome particles with smooth morph targets
 * - Cursor-reactive Vortex Lens & Morphing Ribbons: moving the pointer across the orb
 *   transforms the spherical lattice into swirling spiral orbital streams, draws luminous
 *   synapse filaments connecting nearby excited particles, and leaves velocity ripples
 * - Great-circle atmospheric arcs connecting global air-quality hubs with photon packets
 * - Interactive drag-to-rotate with inertia, click shockwave ripples, and agent stages
 */

const CITY_NODES = [
  { key: 'delhi', match: 'delhi', lat: 28.61, lng: 77.21, label: 'Delhi-NCR' },
  { key: 'lahore', match: 'lahore', lat: 31.52, lng: 74.35, label: 'Lahore' },
  { key: 'salt lake', match: 'salt lake', lat: 40.76, lng: -111.89, label: 'Salt Lake City' },
  { key: 'central valley', match: 'central valley', lat: 35.37, lng: -119.02, label: 'Central Valley' },
  { key: 'beijing', match: 'beijing', lat: 39.9, lng: 116.4, label: 'Beijing' },
  { key: 'london', match: 'london', lat: 51.51, lng: -0.13, label: 'London' },
  { key: 'tokyo', match: 'tokyo', lat: 35.68, lng: 139.69, label: 'Tokyo' },
  { key: 'sao paulo', match: 'sao paulo', lat: -23.55, lng: -46.63, label: 'Sao Paulo' },
];

const TELEMETRY_CONNECTIONS = [
  { from: [28.61, 77.21], to: [31.52, 74.35] },
  { from: [28.61, 77.21], to: [39.9, 116.4] },
  { from: [39.9, 116.4], to: [35.68, 139.69] },
  { from: [40.76, -111.89], to: [35.37, -119.02] },
  { from: [51.51, -0.13], to: [28.61, 77.21] },
  { from: [40.76, -111.89], to: [51.51, -0.13] },
  { from: [-23.55, -46.63], to: [40.76, -111.89] },
  { from: [35.68, 139.69], to: [35.37, -119.02] },
];

function latLngToXYZ(lat, lng, radius) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function rotateY(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x * cos + z * sin, y, -x * sin + z * cos];
}

function rotateX(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x, y * cos - z * sin, y * sin + z * cos];
}

function project(x, y, z, cx, cy, fov) {
  const scale = fov / Math.max(100, fov + z);
  return [x * scale + cx, y * scale + cy, scale];
}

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

  // Live hover pointer tracking for cursor-driven particle vortex formation & filaments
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

  const animRef = useRef(0);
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

  stateRef.current = {
    isTyping,
    isShifting,
    thinkingStage,
    selectedCity,
    aqi,
    size,
    isInteractive,
  };

  // Precompute Fibonacci surface lattice + secondary helical ribbon target angles + gyro rings
  const geometry = useMemo(() => {
    const numDots = size <= 40 ? 220 : 1600;
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const dots = [];
    for (let i = 0; i < numDots; i += 1) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / numDots);
      dots.push([
        Math.cos(theta) * Math.sin(phi),
        Math.cos(phi),
        Math.sin(theta) * Math.sin(phi),
        phi,
        theta % (Math.PI * 2),
        (i % 7) / 7, // stream group index for helical hover morphing
      ]);
    }

    const orbitCount = size <= 40 ? 24 : 112;
    const orbitDots = [];
    for (let i = 0; i < orbitCount; i += 1) {
      orbitDots.push((i / orbitCount) * Math.PI * 2);
    }

    return { dots, orbitDots };
  }, [size <= 40]);

  useEffect(() => {
    if (isShifting || thinkingStage) {
      pulseWavesRef.current.push({ radius: 0.72, alpha: 0.9 });
      if (pulseWavesRef.current.length > 5) pulseWavesRef.current.shift();
    }
  }, [isShifting, thinkingStage, selectedCity]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
    } = stateRef.current;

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

    // Smoothly interpolate hover lens state and cursor position
    const hover = hoverRef.current;
    hover.blend += (hover.targetBlend - hover.blend) * 0.085;
    if (!hover.inside && hover.blend < 0.01) hover.blend = 0;
    hover.smoothX += (hover.x - hover.smoothX) * 0.18;
    hover.smoothY += (hover.y - hover.smoothY) * 0.18;

    const hoverActive = !isMicro && interactive && hover.blend > 0.01;
    const hb = hover.blend;

    // Subtle pointer-follow magnetic tilt when cursor is inside the orb
    if (!dragRef.current.active && !isMicro && interactive && hover.inside) {
      const normX = (hover.smoothX - cx) / Math.max(1, radius);
      const normY = (hover.smoothY - cy) / Math.max(1, radius);
      rotXRef.current += (0.28 - normY * 0.36 - rotXRef.current) * 0.06;
      rotYRef.current += 0.0048 + normX * 0.009;
    } else if (!dragRef.current.active) {
      let rotSpeed = 0.0022;
      if (typing) rotSpeed = 0.0075;
      if (shifting) rotSpeed = 0.016;
      if (stage) rotSpeed = stage === 'synthesizing' ? 0.014 : 0.0095;
      rotYRef.current += rotSpeed;
      rotXRef.current += (0.28 - rotXRef.current) * 0.03;
    }

    timeRef.current += stage || hb > 0.2 ? 0.03 : typing ? 0.022 : 0.016;
    const t = timeRef.current;

    ctx.clearRect(0, 0, w, h);

    // Subtle atmospheric obsidian-white halo (brightens delicately under cursor interaction)
    const haloGrad = ctx.createRadialGradient(
      hoverActive ? hover.smoothX : cx,
      hoverActive ? hover.smoothY : cy,
      radius * 0.25,
      cx,
      cy,
      radius * (1.46 + hb * 0.14)
    );
    haloGrad.addColorStop(0, `rgba(255, 255, 255, ${(stage || hb > 0.1 ? 0.11 : 0.055).toFixed(3)})`);
    haloGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.016)');
    haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.fillRect(0, 0, w, h);

    // Crisp outer horizon ring (expands gently during hover morph)
    ctx.beginPath();
    ctx.arc(cx, cy, radius * (1 + hb * 0.045), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(stage ? 0.16 : 0.08 + hb * 0.1).toFixed(3)})`;
    ctx.lineWidth = isMicro ? 0.6 : 1;
    ctx.stroke();

    const ry = rotYRef.current;
    const rx = rotXRef.current;
    const radarAngle = (t * 2.1) % (Math.PI * 2);

    const influenceR = radius * 0.68;
    const excitedParticles = [];

    // Draw 1,600 kinetic particles with Fibonacci <-> Swirling Helical Vortex formation morph
    const { dots, orbitDots } = geometry;
    for (let i = 0; i < dots.length; i += 1) {
      const [dx0, dy0, dz0, phi, theta, streamGroup] = dots[i];

      let radialScale = 1.0;
      let shimmerBoost = 0.0;
      let px = dx0;
      let py = dy0;
      let pz = dz0;

      // Hover morph: morph spherical lattice smoothly into twisted helical streams & expanding waves
      if (hoverActive) {
        const twist = phi * 3.2 - t * 2.1 + streamGroup * Math.PI * 2;
        const ribbonWave = Math.sin(twist) * 0.11 * hb;
        const vortexSpin = theta + t * 0.65 * hb + Math.cos(phi * 4.0 - t * 2.4) * 0.38 * hb;
        const morphedPhi = phi + Math.sin(theta * 3.0 + t * 1.9) * 0.16 * hb;

        const mx = Math.cos(vortexSpin) * Math.sin(morphedPhi);
        const my = Math.cos(morphedPhi);
        const mz = Math.sin(vortexSpin) * Math.sin(morphedPhi);

        px = dx0 + (mx - dx0) * hb;
        py = dy0 + (my - dy0) * hb;
        pz = dz0 + (mz - dz0) * hb;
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

      // Localized Magnetic Cursor Vortex Lens & Particle Bloom
      if (hoverActive && z < radius * 0.06) {
        const dxCursor = sx - hover.smoothX;
        const dyCursor = sy - hover.smoothY;
        const dist = Math.hypot(dxCursor, dyCursor);

        if (dist < influenceR) {
          const falloff = Math.pow(1 - dist / influenceR, 1.55) * hb;
          const invDist = dist > 0.5 ? 1 / dist : 0;
          const radialPush = falloff * 18;
          const swirlPush = falloff * 24;

          // Displace outward radially + whirl tangentially around cursor tip
          sx += (dxCursor * invDist) * radialPush - (dyCursor * invDist) * swirlPush;
          sy += (dyCursor * invDist) * radialPush + (dxCursor * invDist) * swirlPush;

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

    // Draw Gossamer Synapse Constellation Filaments connecting cursor-excited particles
    if (hoverActive && excitedParticles.length > 2) {
      for (let a = 0; a < excitedParticles.length; a += 1) {
        const [x1, y1, f1] = excitedParticles[a];
        // Link to cursor center
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(hover.smoothX, hover.smoothY);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.18 * f1 * hb).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Link to neighboring excited particles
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

      // Luminous Pointer Focus Lens inside the orb
      ctx.beginPath();
      ctx.arc(hover.smoothX, hover.smoothY, 10 + Math.sin(t * 4) * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.35 * hb).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // Dual Counter-Rotating Inclined Gyroscopic Particle Rings (Expand dynamically on hover & thinking)
    if (!isMicro) {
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

    // Great-Circle Atmospheric Telemetry Arcs + Photon Packets
    if (!isMicro) {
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

      // Urban Monitoring Nodes & Selected City Beacon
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
          beaconFill =
            currentAqi >= 300 ? '#fb7185' : currentAqi >= 150 ? '#fbbf24' : '#34d399';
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

      // Pointer Motion Trail Micro-Ripples inside the Orb
      for (let i = cursorRipplesRef.current.length - 1; i >= 0; i -= 1) {
        const cr = cursorRipplesRef.current[i];
        cr.r += 0.9;
        cr.alpha -= 0.025;
        if (cr.alpha <= 0) {
          cursorRipplesRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${cr.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Expanding Radial Echo Shockwaves
      for (let i = pulseWavesRef.current.length - 1; i >= 0; i -= 1) {
        const wave = pulseWavesRef.current[i];
        wave.radius += 0.015;
        wave.alpha -= 0.018;
        if (wave.alpha <= 0) {
          pulseWavesRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(cx, cy, radius * wave.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${wave.alpha * 0.45})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    }

    animRef.current = window.requestAnimationFrame(draw);
  }, [geometry]);

  useEffect(() => {
    animRef.current = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(animRef.current);
  }, [draw]);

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

    // Emit gentle ripple echo along brisk pointer movement across the orb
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
        aria-label={`Interactive 3D Atmospheric Particle Globe${thinkingStage ? ` in ${thinkingStage} mode` : ''}`}
        className={`block w-full h-full ${
          isInteractive ? 'cursor-pointer active:cursor-grabbing' : ''
        }`}
        style={{ width: size, height: size, touchAction: 'none' }}
      />
    </div>
  );
}

