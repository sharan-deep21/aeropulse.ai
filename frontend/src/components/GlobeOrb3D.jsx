import React, { useRef, useEffect, useCallback, useMemo } from 'react';

/**
 * GlobeOrb3D — Kinetic 3D Urban Telemetry Globe & Particle Shader Sphere
 * Features:
 * - 1,400 Fibonacci-distributed surface particles in pure monochrome contrast
 * - Great-circle atmospheric arcs connecting global air-quality hubs with photon packets
 * - Interactive pointer-drag rotation with inertia and click shockwave ripple
 * - Multi-state procedural particle choreography:
 *   * `idle`: Steady telemetry rotation + hotspot radar rings
 *   * `typing`: Acoustic latitude harmonic waves ripple through all particles
 *   * `shifting`: Smooth camera spin + spherical horizon echo pulse
 *   * `scanning` | `modeling` | `purifying` | `quantifying` | `synthesizing`:
 *     Meridian scanner beams, inclined orbital particle gyros, and laminar breathing waves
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
  const animRef = useRef(0);
  const timeRef = useRef(0);
  const pulseWavesRef = useRef([]);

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

  // Precompute 1,400 Fibonacci sphere coordinates + orbital ring coordinates
  const geometry = useMemo(() => {
    const numDots = size <= 40 ? 220 : 1400;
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
      ]);
    }

    const orbitCount = size <= 40 ? 24 : 96;
    const orbitDots = [];
    for (let i = 0; i < orbitCount; i += 1) {
      const ang = (i / orbitCount) * Math.PI * 2;
      orbitDots.push(ang);
    }

    return { dots, orbitDots };
  }, [size <= 40]);

  // Trigger pulse ripple on lifestyle/city switch or thinking stage transitions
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

    // Velocity profile per interaction state
    let rotSpeed = 0.0022;
    if (typing) rotSpeed = 0.0075;
    if (shifting) rotSpeed = 0.016;
    if (stage) {
      rotSpeed = stage === 'synthesizing' ? 0.014 : 0.0095;
    }

    if (!dragRef.current.active) {
      rotYRef.current += rotSpeed;
    }

    timeRef.current += stage ? 0.028 : typing ? 0.022 : 0.016;
    const t = timeRef.current;

    ctx.clearRect(0, 0, w, h);

    // Subtle monochrome atmospheric halo
    const haloGrad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.48);
    haloGrad.addColorStop(0, stage ? 'rgba(255, 255, 255, 0.09)' : 'rgba(255, 255, 255, 0.055)');
    haloGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.015)');
    haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = haloGrad;
    ctx.fillRect(0, 0, w, h);

    // Crisp outer horizon ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = stage ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = isMicro ? 0.6 : 1;
    ctx.stroke();

    const ry = rotYRef.current;
    const rx = rotXRef.current;

    // Radar scan angle for scanning / synthesizing states
    const radarAngle = (t * 2.1) % (Math.PI * 2);

    // Draw 1,400 kinetic Fibonacci surface particles
    const { dots, orbitDots } = geometry;
    for (let i = 0; i < dots.length; i += 1) {
      const [dx0, dy0, dz0, phi, theta] = dots[i];

      // State-specific radial particle wave modulation
      let radialScale = 1.0;
      let shimmerBoost = 0.0;

      if (typing) {
        // Acoustic latitude ripple moving equator -> poles
        radialScale += 0.045 * Math.sin(phi * 8.0 - t * 6.5);
        shimmerBoost = 0.16;
      } else if (stage === 'purifying') {
        // Calm laminar inhalation/exhalation breathing
        radialScale += 0.06 * Math.sin(t * 2.6 + phi * 2.0);
        shimmerBoost = 0.2;
      } else if (stage === 'quantifying') {
        // Meridian standing harmonic waves
        radialScale += 0.055 * Math.sin(theta * 5.0 + t * 4.5) * Math.sin(phi);
        shimmerBoost = 0.18;
      } else if (stage === 'synthesizing' || shifting) {
        radialScale += 0.04 * Math.cos(phi * 6.0 + t * 5.0);
        shimmerBoost = 0.22;
      } else if (stage === 'scanning') {
        let angDiff = Math.abs(theta - radarAngle);
        if (angDiff > Math.PI) angDiff = Math.PI * 2 - angDiff;
        if (angDiff < 0.35) {
          const beam = 1 - angDiff / 0.35;
          radialScale += 0.045 * beam;
          shimmerBoost = 0.55 * beam;
        }
      }

      const r = radius * radialScale;
      let [x, y, z] = [dx0 * r, dy0 * r, dz0 * r];
      [x, y, z] = rotateX(x, y, z, rx);
      [x, y, z] = rotateY(x, y, z, ry);

      // Cull deepest rear hemisphere slightly for clean transparency contrast
      if (z > radius * 0.22) continue;

      const [sx, sy] = project(x, y, z, cx, cy, fov);
      const frontness = Math.max(0.08, 1 - (z + radius) / (2 * radius));
      const alpha = Math.min(1, frontness * 0.86 + shimmerBoost);
      const dotSize = (isMicro ? 0.65 : 0.95) + frontness * (isMicro ? 0.55 : 0.9) + shimmerBoost * 0.7;

      ctx.beginPath();
      ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.fill();
    }

    // Dual Counter-Rotating Inclined Gyroscopic Particle Rings (Visible during reasoning / hero)
    if (!isMicro) {
      const orbitTiltA = 0.42;
      const orbitTiltB = -0.38;
      const orbitR = radius * (stage === 'modeling' || stage === 'synthesizing' ? 1.24 : 1.15);
      const orbitAlphaBase = stage ? 0.68 : 0.28;

      for (let k = 0; k < orbitDots.length; k += 1) {
        const a1 = orbitDots[k] + t * (stage ? 0.75 : 0.32);
        const ox1 = Math.cos(a1) * orbitR;
        const oz1 = Math.sin(a1) * orbitR;
        const oy1 = oz1 * Math.sin(orbitTiltA);
        const rz1 = oz1 * Math.cos(orbitTiltA);
        const [sx1, sy1] = project(ox1, oy1, rz1, cx, cy, fov);
        const front1 = Math.max(0.08, 1 - (rz1 + orbitR) / (2 * orbitR));

        ctx.beginPath();
        ctx.arc(sx1, sy1, k % 6 === 0 ? 1.8 : 0.95, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(front1 * orbitAlphaBase).toFixed(2)})`;
        ctx.fill();

        if (stage) {
          const a2 = -orbitDots[k] + t * 0.55;
          const ox2 = Math.cos(a2) * (orbitR * 1.08);
          const oz2 = Math.sin(a2) * (orbitR * 1.08);
          const oy2 = oz2 * Math.sin(orbitTiltB);
          const rz2 = oz2 * Math.cos(orbitTiltB);
          const [sx2, sy2] = project(ox2, oy2, rz2, cx, cy, fov);
          const front2 = Math.max(0.08, 1 - (rz2 + orbitR) / (2 * orbitR));

          ctx.beginPath();
          ctx.arc(sx2, sy2, 0.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(228, 228, 231, ${(front2 * 0.48).toFixed(2)})`;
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
        const arcHeight = radius * 1.26;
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
        ctx.strokeStyle = stage ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Traveling monochrome light packet along arc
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

        // Calibrated subtle semantic dot only for selected active city AQI state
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

        // Only draw crisp non-overlapping labels on hero/large spheres (never on compact 92px orbs)
        if (curSize >= 180) {
          const tooClose = placedLabels.some(
            ([px, py]) => Math.abs(px - sx) < 62 && Math.abs(py - sy) < 16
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

  const handlePointerDown = useCallback((e) => {
    if (!stateRef.current.isInteractive) return;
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
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={`Interactive 3D Atmospheric Particle Globe${thinkingStage ? ` in ${thinkingStage} mode` : ''}`}
        className={`block w-full h-full ${
          isInteractive ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{ width: size, height: size, touchAction: 'none' }}
      />
    </div>
  );
}
