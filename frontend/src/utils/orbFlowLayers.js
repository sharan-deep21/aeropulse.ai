export const SPHERE_RADIUS = 1.5;
export const CAMERA_Z = 8;
export const SPHERE_SEGMENTS = 64;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function hexToRgb(color, fallback = 'ffffff') {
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

export function isInteractiveTarget(target) {
  return (
    target instanceof Element &&
    Boolean(
      target.closest(
        "a,button,input,textarea,select,option,[role='button'],[contenteditable='true']"
      )
    )
  );
}

function addPointerForce(p, state, config, mousePull) {
  if (!config.enableMouseInteraction || !state.mouseActive || config.attractRadius <= 0) {
    return [0, 0];
  }
  const mdx = state.mouseX - p.x;
  const mdy = state.mouseY - p.y;
  const mDist = Math.hypot(mdx, mdy);
  if (mDist >= config.attractRadius || mDist <= 0.5) return [0, 0];
  const f = 1 - mDist / config.attractRadius;
  return [(mdx / mDist) * f * mousePull, (mdy / mDist) * f * mousePull];
}

function addBurstForce(p, bursts, pushRadius, clickPush) {
  let fx = 0;
  let fy = 0;
  for (const burst of bursts) {
    const bdx = p.x - burst.x;
    const bdy = p.y - burst.y;
    const bDist = Math.hypot(bdx, bdy);
    if (bDist < pushRadius && bDist > 0.5) {
      const pf = (1 - bDist / pushRadius) * clickPush * burst.life;
      fx += (bdx / bDist) * pf;
      fy += (bdy / bDist) * pf;
    }
  }
  return [fx, fy];
}

function updateParticlePosition(p, state, config, time, deltaTime, forces) {
  const { centerX, centerY, deflR, speedMul, amp1, amp2, amp3, outPush, swirlF, mousePull, clickPush } = forces;
  const dx = p.x - centerX;
  const dy = p.y - centerY;
  const dist = Math.hypot(dx, dy);

  let vx =
    amp1 * Math.sin(0.01 * dx + 0.12 * speedMul * time) * Math.cos(0.01 * dy) +
    amp2 * Math.cos(0.015 * dy - 0.09 * speedMul * time) * Math.sin(0.015 * dx) +
    amp3 * Math.cos(0.004 * dy + 0.06 * speedMul * time) * Math.sin(0.004 * dx);
  let vy =
    -14 * speedMul -
    amp1 * Math.cos(0.01 * dx + 0.12 * speedMul * time) * Math.sin(0.01 * dy) -
    amp2 * Math.sin(0.015 * dy - 0.09 * speedMul * time) * Math.cos(0.015 * dx);

  if (dist > 0.5 && dist < deflR) {
    const force = 1 - dist / deflR;
    const nx = dx / dist;
    const ny = dy / dist;
    vx += nx * force * outPush - ny * force * swirlF;
    vy += ny * force * outPush + nx * force * swirlF;
  }

  const [mx, my] = addPointerForce(p, state, config, mousePull);
  vx += mx;
  vy += my;

  if (config.enableClickEffects && config.pushRadius > 0) {
    const [bx, by] = addBurstForce(p, state.bursts, config.pushRadius, clickPush);
    vx += bx;
    vy += by;
  }

  p.x += (vx + Math.sin(time * 0.7 + p.phase) * 2.1 * speedMul) * deltaTime;
  p.y += (vy + Math.cos(time * 0.6 + p.phase * 1.3) * 2.1 * speedMul) * deltaTime;

  if (p.y > state.height + 40) {
    p.y = -35;
    p.x = Math.random() * state.width;
  } else if (p.y < -40) {
    p.y = state.height + 25;
  }
  if (p.x < -40) p.x = state.width + 25;
  else if (p.x > state.width + 40) p.x = -25;
}

export function drawParticles(ctx, state, config, time, deltaTime, flowRgb) {
  const centerX = state.width / 2;
  const centerY = state.height * 0.36;
  const fadeStart = config.orbRadiusPx * 1.2;
  const fadeEnd = config.orbRadiusPx * 0.85;
  const speedMul = config.floatSpeed;
  const ampMul = config.floatAmplitude / 6;
  const forces = {
    centerX,
    centerY,
    deflR: config.orbRadiusPx * 1.55,
    speedMul,
    amp1: 9 * ampMul * speedMul,
    amp2: 7 * ampMul * speedMul,
    amp3: 3 * (config.driftAmplitude / 0.12) * speedMul,
    outPush: 42 * speedMul,
    swirlF: 34 * speedMul,
    mousePull: 62 * speedMul,
    clickPush: 62 * speedMul * 2.2,
  };

  for (const p of state.particles) {
    updateParticlePosition(p, state, config, time, deltaTime, forces);
    const finalDist = Math.hypot(p.x - centerX, p.y - centerY);
    const opacity =
      finalDist < fadeStart ? clamp((finalDist - fadeEnd) / (fadeStart - fadeEnd), 0, 1) : 1;
    if (opacity <= 0.02) continue;

    ctx.beginPath();
    ctx.arc(p.x, p.y, config.particleSize * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${(0.08 * opacity).toFixed(3)})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, config.particleSize * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${flowRgb[0]}, ${flowRgb[1]}, ${flowRgb[2]}, ${(0.45 * opacity).toFixed(3)})`;
    ctx.fill();
  }
}

function applyPokeDisplacement(lx, ly, lz, lat, ang, sinLat, time, pokes, pokeDur, pokeAmp) {
  const pokeDecayT = Math.max(0.15, pokeDur * 0.32);
  let nextX = lx;
  let nextY = ly;
  let nextZ = lz;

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
    const scale = 1 + disp / SPHERE_RADIUS;
    nextX *= scale;
    nextY *= scale;
    nextZ *= scale;
  }
  return [nextX, nextY, nextZ];
}

export function drawOrbWaveFilaments(ctx, state, config, time, orbRgb) {
  if (!config.showCenterField) return;
  const centerX = state.width / 2;
  const centerY = state.height * 0.36;
  const orbScale = config.orbRadiusPx / SPHERE_RADIUS;
  const rotation = time * config.orbRotationSpeed;
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);
  const pokeAmp = (config.pokeAmplitudePx * SPHERE_RADIUS) / Math.max(50, config.orbRadiusPx);
  const hasPokes = config.enablePokeEffects && state.pokes.length > 0;

  for (let l = 0; l < config.numLatitudeLines; l += 1) {
    const progress = (((time * config.orbPoleSpeed + l / config.numLatitudeLines) % 1) + 1) % 1;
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
      let [lx, ly, lz] = [Math.cos(ang) * circR, baseY, Math.sin(ang) * circR];
      if (hasPokes) {
        [lx, ly, lz] = applyPokeDisplacement(
          lx,
          ly,
          lz,
          lat,
          ang,
          sinLat,
          time,
          state.pokes,
          config.pokeDuration,
          pokeAmp
        );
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

export function drawRipples(ctx, state, config, deltaTime, flowRgb) {
  const { ripples, bursts } = state;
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
