import {
  clamp,
  hexToRgb,
  isInteractiveTarget,
  drawParticles,
  drawOrbWaveFilaments,
  drawRipples,
} from './orbFlowLayers';

function initializeParticles(state, config) {
  state.particles.length = 0;
  const total = Math.min(4000, config.numFlowLines * config.particlesPerLine);
  const exclusionRadius = config.orbRadiusPx * 1.15;

  for (let i = 0; i < total; i += 1) {
    let x = state.width / 2;
    let y = state.height / 2;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      x = Math.random() * state.width;
      y = Math.random() * state.height;
      if (Math.hypot(x - state.width / 2, y - state.height / 2) > exclusionRadius) break;
    }
    state.particles.push({ x, y, phase: Math.random() * Math.PI * 2 });
  }
  return total;
}

function recordOrbPoke(state, x, y, config, nowSeconds) {
  if (!config.enablePokeEffects || config.maxPokes === 0) return;

  const centerX = state.width / 2;
  const centerY = state.height * 0.36;
  const dx = x - centerX;
  const dy = y - centerY;
  if (Math.hypot(dx, dy) >= config.orbRadiusPx * 1.4) return;

  const cosineLatitude = clamp((centerY - y) / Math.max(1, config.orbRadiusPx), -1, 1);
  const latitude = Math.acos(cosineLatitude);
  const sineLatitude = Math.sin(latitude);
  const relativeLongitude =
    sineLatitude > 0.02
      ? Math.acos(clamp(dx / (sineLatitude * config.orbRadiusPx), -1, 1))
      : Math.PI / 2;

  state.pokes.push({
    latitude,
    longitude: relativeLongitude + nowSeconds * config.orbRotationSpeed,
    startedAt: nowSeconds,
    strength: 1,
  });
  while (state.pokes.length > config.maxPokes) state.pokes.shift();
}

function applyClickBurst(state, x, y, config) {
  if (!config.enableClickEffects) return;
  state.ripples.push({ x, y, radius: 0, life: 1 });
  state.bursts.push({ x, y, life: 1 });
  if (state.ripples.length > 6) state.ripples.shift();
  if (state.bursts.length > 6) state.bursts.shift();
}

function createCanvasHandlers(canvas, state, configRef, timing) {
  function handlePointerMove(event) {
    if (event.pointerType === 'touch') {
      state.mouseActive = false;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    const inside = localX >= 0 && localY >= 0 && localX <= rect.width && localY <= rect.height;
    state.mouseActive = inside;
    if (inside) {
      state.mouseX = localX;
      state.mouseY = localY;
    }
  }

  function handleClick(event) {
    if (timing.reducedMotion || event.button !== 0 || isInteractiveTarget(event.target)) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    const config = configRef.current;
    const nowSeconds = (performance.now() - timing.startTime) / 1000;
    applyClickBurst(state, x, y, config);
    recordOrbPoke(state, x, y, config, nowSeconds);
  }

  return { handlePointerMove, handleClick };
}

function safeGet2DContext(canvas) {
  try {
    const ctx = canvas.getContext('2d', { alpha: true });
    return ctx && typeof ctx.clearRect === 'function' ? ctx : null;
  } catch {
    return null;
  }
}

function isReducedMotionPreferred() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

export function mountOrbFlowCanvas(canvas, configRef) {
  const ctx = safeGet2DContext(canvas);
  if (!ctx) return undefined;

  const reducedMotion = isReducedMotionPreferred();
  const isDocHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
  const state = {
    width: 1,
    height: 1,
    mouseX: -9999,
    mouseY: -9999,
    mouseActive: false,
    particles: [],
    ripples: [],
    bursts: [],
    pokes: [],
  };
  const timing = {
    reducedMotion,
    paused: reducedMotion || isDocHidden,
    startTime: performance.now(),
    lastFrameTime: performance.now(),
    initializedCount: -1,
    animationFrameId: 0,
  };

  function paintFrame(now, deltaOverride = null) {
    const config = configRef.current;
    const elapsed = (now - timing.startTime) / 1000;
    const deltaTime = deltaOverride ?? clamp((now - timing.lastFrameTime) / 1000, 0, 0.05);
    timing.lastFrameTime = now;

    const expected = Math.min(4000, config.numFlowLines * config.particlesPerLine);
    if (expected !== timing.initializedCount) {
      timing.initializedCount = initializeParticles(state, config);
    }
    for (let i = state.pokes.length - 1; i >= 0; i -= 1) {
      if (elapsed - state.pokes[i].startedAt > config.pokeDuration) state.pokes.splice(i, 1);
    }

    ctx.clearRect(0, 0, state.width, state.height);
    const orbRgb = hexToRgb(config.orbColor, 'ffffff');
    const flowRgb = hexToRgb(config.flowColor, 'd4d4d8');
    drawParticles(ctx, state, config, elapsed, deltaTime, flowRgb);
    drawOrbWaveFilaments(ctx, state, config, elapsed, orbRgb);
    drawRipples(ctx, state, config, deltaTime, flowRgb);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    state.width = Math.max(1, rect.width || window.innerWidth);
    state.height = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.width * dpr);
    canvas.height = Math.round(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    timing.initializedCount = initializeParticles(state, configRef.current);
    if (reducedMotion) paintFrame(performance.now(), 0);
  }

  function drawFrame(now) {
    if (timing.paused) return;
    paintFrame(now);
    timing.animationFrameId = window.requestAnimationFrame(drawFrame);
  }

  const handleVisibilityChange = () => {
    if (reducedMotion) return;
    timing.paused = document.visibilityState === 'hidden';
    if (timing.paused) window.cancelAnimationFrame(timing.animationFrameId);
    else {
      timing.lastFrameTime = performance.now();
      timing.animationFrameId = window.requestAnimationFrame(drawFrame);
    }
  };

  const { handlePointerMove, handleClick } = createCanvasHandlers(canvas, state, configRef, timing);
  resizeCanvas();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
  if (ro) ro.observe(canvas);
  else window.addEventListener('resize', resizeCanvas);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('click', handleClick);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  if (reducedMotion) paintFrame(performance.now(), 0);
  else if (!timing.paused) timing.animationFrameId = window.requestAnimationFrame(drawFrame);

  return () => {
    window.cancelAnimationFrame(timing.animationFrameId);
    ro?.disconnect();
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('click', handleClick);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
