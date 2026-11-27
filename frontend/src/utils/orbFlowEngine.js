import {
  clamp,
  hexToRgb,
  isInteractiveTarget,
  drawParticles,
  drawOrbWaveFilaments,
  drawRipples,
} from './orbFlowLayers';

export function mountOrbFlowCanvas(canvas, configRef) {
  let ctx = null;
  try {
    ctx = canvas.getContext('2d', { alpha: true });
  } catch {
    return undefined;
  }
  if (!ctx || typeof ctx.clearRect !== 'function') return undefined;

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

  let dpr = 1;
  let animationFrameId = 0;
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  let paused =
    reducedMotion || (typeof document !== 'undefined' && document.visibilityState === 'hidden');
  const startTime = performance.now();
  let lastFrameTime = startTime;
  let initializedParticleCount = -1;

  function initializeParticles(config) {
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
    initializedParticleCount = total;
  }

  function paintFrame(now, deltaOverride = null) {
    const config = configRef.current;
    const elapsed = (now - startTime) / 1000;
    const deltaTime = deltaOverride ?? clamp((now - lastFrameTime) / 1000, 0, 0.05);
    lastFrameTime = now;

    const expectedCount = Math.min(4000, config.numFlowLines * config.particlesPerLine);
    if (expectedCount !== initializedParticleCount) {
      initializeParticles(config);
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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.width * dpr);
    canvas.height = Math.round(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initializeParticles(configRef.current);
    if (reducedMotion) paintFrame(performance.now(), 0);
  }

  function handlePointerMove(event) {
    if (event.pointerType === 'touch') {
      state.mouseActive = false;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const localY = event.clientY - rect.top;
    if (localX < 0 || localY < 0 || localX > rect.width || localY > rect.height) {
      state.mouseActive = false;
      return;
    }
    state.mouseX = localX;
    state.mouseY = localY;
    state.mouseActive = true;
  }

  function handleClick(event) {
    if (reducedMotion || event.button !== 0 || isInteractiveTarget(event.target)) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    const config = configRef.current;
    const nowSeconds = (performance.now() - startTime) / 1000;

    if (config.enableClickEffects) {
      state.ripples.push({ x, y, radius: 0, life: 1 });
      state.bursts.push({ x, y, life: 1 });
      if (state.ripples.length > 6) state.ripples.shift();
      if (state.bursts.length > 6) state.bursts.shift();
    }

    if (!config.enablePokeEffects || config.maxPokes === 0) return;

    const centerX = state.width / 2;
    const centerY = state.height * 0.36;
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
    state.pokes.push({
      latitude,
      longitude: relativeLongitude + nowSeconds * config.orbRotationSpeed,
      startedAt: nowSeconds,
      strength: 1,
    });
    while (state.pokes.length > config.maxPokes) state.pokes.shift();
  }

  function drawFrame(now) {
    if (paused) return;
    paintFrame(now);
    animationFrameId = window.requestAnimationFrame(drawFrame);
  }

  const handleVisibilityChange = () => {
    if (reducedMotion) return;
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

  if (reducedMotion) paintFrame(performance.now(), 0);
  else if (!paused) animationFrameId = window.requestAnimationFrame(drawFrame);

  return () => {
    window.cancelAnimationFrame(animationFrameId);
    ro?.disconnect();
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('click', handleClick);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}
