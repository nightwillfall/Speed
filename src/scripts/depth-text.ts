/*
 * DepthText — layered extruded type with pointer parallax.
 * Adapted from React Bits' "Depth Text" (DavidHDev/react-bits) to vanilla
 * TypeScript so the site can use it without React or any new dependency.
 * Behaviour and tuning follow the original component; the only additions are
 * live reconfiguration for the local preview and optional scene-scoped
 * pointer tracking.
 */

export type DepthTextConfig = {
  text: string;
  layers: number;
  depth: number;
  faceColor: string;
  depthColor: string;
  gradientDepth: boolean;
  tilt: number;
  pointerTracking: boolean;
  smoothing: number;
  perspective: number;
  autoOrbit: boolean;
  orbitSpeed: number;
  hoverPush: number;
  float: boolean;
  fontSize: string;
  fontWeight: number | string;
  shadow: boolean;
  outline: boolean;
  intro: boolean;
  /** Site adaptation: keeps the brand title's optical tracking. */
  letterSpacing?: string;
  /** Site adaptation: keeps the brand title's baseline rhythm. */
  lineHeight?: number | string;
};

export const FONT_SIZE_PRESETS = {
  /*
   * React Bits' presets are clamp(2.5rem, 9cqi, 5.5rem) / clamp(3rem, 12cqi, 7rem) /
   * clamp(3.5rem, 15cqi, 8.5rem). "Speed PWC" is a wider wordmark than "Elevate",
   * so the cqi factor and floor are tuned to keep the full title (and its 44px
   * extrusion) inside a 320–390px viewport while preserving a large Hero cap on
   * desktop (128px after the "one size larger" pass; Billboard caps at 144px).
   */
  compact: 'clamp(1.75rem, 8cqi, 5.5rem)',
  hero: 'clamp(1.75rem, 11cqi, 8rem)',
  billboard: 'clamp(1.75rem, 11cqi, 9rem)',
} as const;

export type FontSizePreset = keyof typeof FONT_SIZE_PRESETS;

export const DEPTH_TEXT_DEFAULTS: DepthTextConfig = {
  text: 'Speed PWC',
  layers: 34,
  depth: 2.4,
  faceColor: 'currentColor',
  depthColor: '#7c3aed',
  gradientDepth: false,
  tilt: 7.5,
  pointerTracking: true,
  smoothing: 0.14,
  perspective: 900,
  autoOrbit: true,
  orbitSpeed: 0.35,
  hoverPush: 0,
  float: false,
  fontSize: 'clamp(3rem, 12vw, 7rem)',
  fontWeight: 900,
  shadow: true,
  outline: false,
  intro: true,
  letterSpacing: '-0.065em',
  lineHeight: 0.86
};

const MAX_LAYERS = 64;
const INTRO_MS = 1200;
const PUSH_STIFFNESS = 260;
const PUSH_DAMPING = 17;
const PRESS_EXTRA = 0.25;
const FLOAT_EASE = 0.7;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const getLayerColor = (faceColor: string, depthColor: string, index: number, total: number) => {
  const progress = total <= 1 ? 1 : index / total;
  const eased = progress * progress;
  const faceMix = Math.round((1 - eased) * 72 + 4);
  return `color-mix(in srgb, color-mix(in srgb, ${faceColor} ${faceMix}%, ${depthColor}) 92%, black)`;
};

const getFadeColor = (depthColor: string, index: number, total: number, outline: boolean) => {
  const reach = (layer: number) => Math.pow(clamp(1 - (layer - 0.5) / total, 0, 1), 1.6);
  const here = reach(index);
  const behind = index >= total ? 0 : reach(index + 1);
  const alpha = outline ? here : behind >= 1 ? 1 : 1 - (1 - here) / (1 - behind);
  return `color-mix(in srgb, ${depthColor} ${(clamp(alpha, 0, 1) * 100).toFixed(2)}%, transparent)`;
};

const getTransform = (rotateX: number, rotateY: number, lift = 0, roll = 0, sink = 0) =>
  [
    lift ? `translateY(${lift.toFixed(2)}px)` : '',
    roll ? `rotateZ(${roll.toFixed(3)}deg)` : '',
    `rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg)`,
    sink ? `translateZ(${(-sink).toFixed(2)}px)` : ''
  ]
    .filter(Boolean)
    .join(' ');

const normalizeConfig = (input: Partial<DepthTextConfig>, base: DepthTextConfig): DepthTextConfig => {
  const merged = { ...base, ...input };
  return {
    ...merged,
    text: String(merged.text ?? ''),
    layers: clamp(Math.round(Number(merged.layers) || 1), 2, MAX_LAYERS),
    depth: clamp(Number(merged.depth) || 0, 0, 12),
    faceColor: String(merged.faceColor || 'currentColor'),
    depthColor: String(merged.depthColor || '#f97316'),
    gradientDepth: Boolean(merged.gradientDepth),
    tilt: clamp(Number(merged.tilt) || 0, 0, 12),
    pointerTracking: Boolean(merged.pointerTracking),
    smoothing: clamp(Number(merged.smoothing) || 0.14, 0.02, 0.35),
    perspective: clamp(Number(merged.perspective) || 900, 300, 2000),
    autoOrbit: Boolean(merged.autoOrbit),
    orbitSpeed: clamp(Number(merged.orbitSpeed) || 0, 0, 2),
    hoverPush: clamp(Number(merged.hoverPush) || 0, 0, 1),
    float: Boolean(merged.float),
    fontSize: String(merged.fontSize || DEPTH_TEXT_DEFAULTS.fontSize),
    fontWeight: merged.fontWeight ?? 900,
    shadow: Boolean(merged.shadow),
    outline: Boolean(merged.outline),
    intro: Boolean(merged.intro),
    letterSpacing: merged.letterSpacing ? String(merged.letterSpacing) : undefined,
    lineHeight: merged.lineHeight ?? undefined
  };
};

export type DepthTextController = {
  update: (next: Partial<DepthTextConfig>) => void;
  replay: () => void;
  destroy: () => void;
  getConfig: () => DepthTextConfig;
};

const controllers = new WeakMap<HTMLElement, DepthTextController>();

const parseConfig = (root: HTMLElement): Partial<DepthTextConfig> => {
  const raw = root.dataset.depthConfig;
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Partial<DepthTextConfig>;
  } catch {
    return {};
  }
};

export const mountDepthText = (
  root: HTMLElement,
  input: Partial<DepthTextConfig> = {}
): DepthTextController => {
  const stage = root.querySelector<HTMLElement>('.depth-text__stage');
  const face = root.querySelector<HTMLElement>('.depth-text__face');
  if (!stage || !face) {
    throw new Error('DepthText: missing .depth-text__stage / .depth-text__face');
  }

  let config = normalizeConfig({ ...parseConfig(root), ...input }, DEPTH_TEXT_DEFAULTS);
  let safe = config;

  let baseX = -safe.tilt * 0.32;
  let baseY = safe.tilt * 0.42;
  const current = { x: baseX, y: baseY };
  let target = { x: baseX, y: baseY };
  let extent = safe.layers * safe.depth;

  const motion = { push: 0, velocity: 0, float: 0 };
  let introProgress = safe.intro ? 0 : 1;
  let frameId = 0;
  let visible = true;
  let activePointer = false;
  let hovered = false;
  let pressed = false;
  let lastTime = 0;
  let orbitPhase = 0;
  let lastNormX = 0;
  let lastNormY = 0;
  let size = root.offsetHeight;

  const startTime = performance.now();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const scene = root.closest<HTMLElement>('[data-depth-track]');

  let trackBound = false;
  let hoverBound = false;

  const canTrack = () => safe.pointerTracking && finePointer && !reducedMotion;
  const listensToHover = () => (safe.hoverPush > 0 || safe.float) && !reducedMotion;
  const sinkAmount = () => clamp(motion.push, -0.25, 1);

  const applyRootVars = () => {
    root.style.setProperty('--depth-text-perspective', `${safe.perspective}px`);
    root.style.setProperty('--depth-text-font-size', safe.fontSize);
    root.style.setProperty('--depth-text-font-weight', String(safe.fontWeight));
    root.style.setProperty('--depth-text-face-color', safe.faceColor);
    root.style.setProperty('--depth-text-letter-spacing', safe.letterSpacing ?? '-0.065em');
    root.style.setProperty('--depth-text-line-height', String(safe.lineHeight ?? 0.86));
    root.style.setProperty(
      '--depth-text-shadow',
      safe.shadow && !safe.gradientDepth
        ? `0 0.18em 0.32em color-mix(in srgb, ${safe.depthColor} 24%, rgba(0, 0, 0, 0.42))`
        : 'none'
    );
    root.style.setProperty(
      '--depth-text-face-shadow',
      safe.shadow ? '0 0.035em 0.07em rgba(0, 0, 0, 0.28)' : 'none'
    );
    root.classList.toggle('depth-text--outline', safe.outline);
  };

  const renderLayers = () => {
    stage.querySelectorAll('.depth-text__layer').forEach((node) => node.remove());
    const fragment = document.createDocumentFragment();
    for (let layerIndex = 0; layerIndex < safe.layers; layerIndex += 1) {
      const index = safe.layers - layerIndex;
      const layer = document.createElement('span');
      layer.className = `depth-text__layer${index === safe.layers ? ' depth-text__layer--back' : ''}`;
      layer.setAttribute('aria-hidden', 'true');
      layer.textContent = safe.text;
      layer.style.color = safe.gradientDepth
        ? getFadeColor(safe.depthColor, index, safe.layers, safe.outline)
        : getLayerColor(safe.faceColor, safe.depthColor, index, safe.layers);
      layer.style.transform = `translateZ(calc(var(--depth-text-grow, 1) * ${(-index * safe.depth).toFixed(2)}px))`;
      fragment.appendChild(layer);
    }
    stage.insertBefore(fragment, face);
    face.textContent = safe.text;
  };

  const applyGrow = () => {
    const grow = introProgress >= 1 ? 1 : 1 - Math.pow(1 - introProgress, 3);
    const value = grow * (1 - sinkAmount());
    stage.style.setProperty('--depth-text-grow', Math.abs(value - 1) < 0.0005 ? '1' : value.toFixed(4));
  };

  const applyTransform = (now: number = performance.now()) => {
    const time = (now - startTime) / 1000;
    const drift = motion.float;
    stage.style.transform = getTransform(
      current.x + (drift ? Math.cos(time * 1.19) * 2 * drift : 0),
      current.y + (drift ? Math.sin(time * 0.86 + 2.1) * 4 * drift : 0),
      drift ? Math.sin(time * 1.43) * size * 0.045 * drift : 0,
      drift ? Math.sin(time * 1.03 + 0.8) * 1.6 * drift : 0,
      sinkAmount() * extent
    );
  };

  const stop = () => {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const tick = (now: number) => {
    const delta = lastTime ? Math.min(now - lastTime, 50) : 16;
    lastTime = now;

    if (introProgress < 1) {
      introProgress = Math.min(1, introProgress + delta / INTRO_MS);
    }

    if ((!canTrack() || !activePointer) && safe.autoOrbit) {
      orbitPhase += (delta / 1000) * safe.orbitSpeed * Math.PI * 2;
      const fallbackAmount = canTrack() ? 0.18 : 0.55;
      target.x = baseX + Math.sin(orbitPhase) * safe.tilt * fallbackAmount;
      target.y = baseY + Math.cos(orbitPhase * 0.85) * safe.tilt * fallbackAmount;
    }

    current.x += (target.x - current.x) * safe.smoothing;
    current.y += (target.y - current.y) * safe.smoothing;

    const pushGoal =
      safe.hoverPush > 0 && (hovered || pressed)
        ? Math.min(1, safe.hoverPush + (pressed ? PRESS_EXTRA : 0))
        : 0;
    let remaining = delta / 1000;
    while (remaining > 0) {
      const step = Math.min(remaining, 1 / 120);
      motion.velocity +=
        (PUSH_STIFFNESS * (pushGoal - motion.push) - PUSH_DAMPING * motion.velocity) * step;
      motion.push += motion.velocity * step;
      remaining -= step;
    }
    const springIdle =
      Math.abs(pushGoal - motion.push) < 0.0005 && Math.abs(motion.velocity) < 0.002;
    if (springIdle) {
      motion.push = pushGoal;
      motion.velocity = 0;
    }

    const floatGoal = safe.float && !hovered && !pressed ? 1 : 0;
    motion.float += (floatGoal - motion.float) * (1 - Math.exp(-delta / 1000 / FLOAT_EASE));
    if (Math.abs(floatGoal - motion.float) < 0.001) motion.float = floatGoal;

    applyGrow();
    applyTransform(now);

    const settled = Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001;
    if (!safe.autoOrbit && motion.float === 0 && settled && springIdle && introProgress >= 1) {
      frameId = 0;
      return;
    }

    frameId = requestAnimationFrame(tick);
  };

  const start = () => {
    if (frameId || !visible || reducedMotion) return;
    lastTime = 0;
    frameId = requestAnimationFrame(tick);
  };

  /* ---------- pointer tracking ---------- */

  const handlePointerMove = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    activePointer = true;
    lastNormX = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.8), -1, 1);
    lastNormY = clamp((event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.8), -1, 1);
    target.x = baseX - lastNormY * safe.tilt;
    target.y = baseY + lastNormX * safe.tilt;
    start();
  };

  const handlePointerLeave = () => {
    activePointer = false;
    target.x = baseX;
    target.y = baseY;
    start();
  };

  const handlePointerOut = (event: PointerEvent) => {
    if (!event.relatedTarget) handlePointerLeave();
  };

  const bindTracking = () => {
    if (trackBound || !canTrack()) return;
    trackBound = true;
    if (scene) {
      scene.addEventListener('pointermove', handlePointerMove, { passive: true });
      scene.addEventListener('pointerleave', handlePointerLeave);
      scene.addEventListener('pointercancel', handlePointerLeave);
    } else {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerout', handlePointerOut);
    }
    window.addEventListener('blur', handlePointerLeave);
  };

  const unbindTracking = () => {
    if (!trackBound) return;
    trackBound = false;
    if (scene) {
      scene.removeEventListener('pointermove', handlePointerMove);
      scene.removeEventListener('pointerleave', handlePointerLeave);
      scene.removeEventListener('pointercancel', handlePointerLeave);
    } else {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerout', handlePointerOut);
    }
    window.removeEventListener('blur', handlePointerLeave);
    activePointer = false;
    target.x = baseX;
    target.y = baseY;
  };

  /* ---------- hover / press spring ---------- */

  const isHoverPointer = (event: PointerEvent) =>
    event.pointerType === 'mouse' || event.pointerType === 'pen';

  const handleEnter = (event: PointerEvent) => {
    if (!isHoverPointer(event)) return;
    hovered = true;
    start();
  };

  const handleLeave = () => {
    hovered = false;
    pressed = false;
    start();
  };

  const handleDown = () => {
    pressed = true;
    start();
  };

  const handleUp = (event: PointerEvent) => {
    pressed = false;
    if (!isHoverPointer(event)) hovered = false;
    start();
  };

  const bindHover = () => {
    if (hoverBound || !listensToHover()) return;
    hoverBound = true;
    root.addEventListener('pointerenter', handleEnter);
    root.addEventListener('pointerleave', handleLeave);
    root.addEventListener('pointerdown', handleDown);
    root.addEventListener('pointerup', handleUp);
    root.addEventListener('pointercancel', handleLeave);
  };

  const unbindHover = () => {
    if (!hoverBound) return;
    hoverBound = false;
    root.removeEventListener('pointerenter', handleEnter);
    root.removeEventListener('pointerleave', handleLeave);
    root.removeEventListener('pointerdown', handleDown);
    root.removeEventListener('pointerup', handleUp);
    root.removeEventListener('pointercancel', handleLeave);
    hovered = false;
    pressed = false;
  };

  /* ---------- observers ---------- */

  const intersectionObserver =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        });
  intersectionObserver?.observe(root);

  const resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          size = root.offsetHeight;
        });
  resizeObserver?.observe(root);

  /* ---------- setup + controller ---------- */

  applyRootVars();
  renderLayers();

  const applyReducedState = () => {
    motion.push = 0;
    motion.velocity = 0;
    motion.float = 0;
    introProgress = 1;
    current.x = baseX;
    current.y = baseY;
    target.x = baseX;
    target.y = baseY;
    applyGrow();
    applyTransform();
  };

  if (reducedMotion) {
    applyReducedState();
  } else {
    bindTracking();
    bindHover();
    applyGrow();
    applyTransform();
    start();
  }

  const controller: DepthTextController = {
    update(next: Partial<DepthTextConfig>) {
      const previous = safe;
      const wasTrack = canTrack();
      const wasHover = listensToHover();
      const nextConfig = normalizeConfig({ ...config, ...next }, DEPTH_TEXT_DEFAULTS);
      config = nextConfig;
      safe = nextConfig;

      baseX = -safe.tilt * 0.32;
      baseY = safe.tilt * 0.42;
      extent = safe.layers * safe.depth;
      if (activePointer) {
        target.x = baseX - lastNormY * safe.tilt;
        target.y = baseY + lastNormX * safe.tilt;
      } else {
        target.x = baseX;
        target.y = baseY;
      }

      const structural =
        previous.text !== safe.text ||
        previous.layers !== safe.layers ||
        previous.depth !== safe.depth ||
        previous.faceColor !== safe.faceColor ||
        previous.depthColor !== safe.depthColor ||
        previous.gradientDepth !== safe.gradientDepth ||
        previous.outline !== safe.outline;

      applyRootVars();
      if (structural) renderLayers();

      if (!previous.intro && safe.intro) {
        introProgress = 0;
      } else if (previous.intro && !safe.intro) {
        introProgress = 1;
      }

      const nowTrack = canTrack();
      if (wasTrack && !nowTrack) unbindTracking();
      if (!wasTrack && nowTrack) bindTracking();

      const nowHover = listensToHover();
      if (wasHover && !nowHover) unbindHover();
      if (!wasHover && nowHover) bindHover();

      if (reducedMotion) {
        applyReducedState();
        return;
      }

      if (!safe.autoOrbit && !activePointer) {
        target.x = baseX;
        target.y = baseY;
      }

      applyGrow();
      applyTransform();
      start();
    },

    replay() {
      if (reducedMotion) return;
      introProgress = 0;
      applyGrow();
      start();
    },

    destroy() {
      stop();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      unbindTracking();
      unbindHover();
      controllers.delete(root);
      delete root.dataset.depthMounted;
    },

    getConfig() {
      return { ...config };
    }
  };

  controllers.set(root, controller);
  root.dataset.depthMounted = '1';
  return controller;
};

export const getDepthTextController = (root: HTMLElement): DepthTextController | undefined =>
  controllers.get(root);

export const initAllDepthText = () => {
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLElement>('[data-depth-text]').forEach((root) => {
    if (root.hasAttribute('data-depth-manual') || root.dataset.depthMounted === '1') return;
    try {
      mountDepthText(root);
    } catch (error) {
      console.error('[DepthText] failed to initialise', error);
    }
  });
};
