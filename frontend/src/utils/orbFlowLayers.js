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

export function drawParticles(ctx, state, config, time, deltaTime, flowRgb) {
  const { width, height, particles, mouseX, mouseY, mouseActive, bursts } = state;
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

export function drawOrbWaveFilaments(ctx, state, config, time, orbRgb) {
  if (!config.showCenterField) return;
  const { width, height, pokes } = state;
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
