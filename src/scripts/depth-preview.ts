import {
  FONT_SIZE_PRESETS,
  mountDepthText,
  type DepthTextConfig,
  type FontSizePreset
} from './depth-text';
import {
  DEPTH_TITLE_FACE_COLOR as TITLE_FACE_COLOR,
  DEPTH_TITLE_LETTER_SPACING as TITLE_LETTER_SPACING,
  DEPTH_TITLE_LINE_HEIGHT as TITLE_LINE_HEIGHT,
  DEPTH_TITLE_TEXT as TITLE_TEXT
} from '../config/depth-title';

type PreviewState = {
  depthColor: string;
  gradientDepth: boolean;
  hoverPush: number;
  float: boolean;
  tilt: number;
  smoothing: number;
  orbitSpeed: number;
  pointerTracking: boolean;
  autoOrbit: boolean;
  intro: boolean;
  fontSize: string;
  fontWeight: number;
  layers: number;
  depth: number;
  perspective: number;
  shadow: boolean;
  outline: boolean;
};

const THEME_KEY = 'speed-theme';

const toDepthConfig = (state: PreviewState): DepthTextConfig => {
  const { fontSize, ...rest } = state;
  const preset = FONT_SIZE_PRESETS[fontSize as FontSizePreset] ?? FONT_SIZE_PRESETS.hero;
  return {
    ...rest,
    text: TITLE_TEXT,
    faceColor: TITLE_FACE_COLOR,
    fontSize: preset,
    letterSpacing: TITLE_LETTER_SPACING,
    lineHeight: TITLE_LINE_HEIGHT
  };
};

const formatValue = (key: string, value: number): string => {
  switch (key) {
    case 'tilt':
      return `${Number(value.toFixed(1))}°`;
    case 'smoothing':
    case 'orbitSpeed':
      return Number(value).toFixed(2);
    case 'hoverPush':
      return String(Number(Number(value).toFixed(2)));
    case 'layers':
      return String(Math.round(value));
    case 'depth':
      return `${Number(Number(value).toFixed(1))}px`;
    case 'perspective':
      return `${Math.round(value)}px`;
    default:
      return String(value);
  }
};

const updateFill = (input: HTMLInputElement) => {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const value = Number(input.value);
  const pct = max <= min ? 0 : ((value - min) / (max - min)) * 100;
  input.style.setProperty('--fill', `${Math.min(100, Math.max(0, pct)).toFixed(2)}%`);
};

const clampHex = (raw: string): string | null => {
  const value = raw.trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    const [r, g, b] = value.slice(1).split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
};

const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
};

export const initDepthPreview = () => {
  const lab = document.querySelector<HTMLElement>('[data-fx-lab]');
  const titleRoot = document.querySelector<HTMLElement>('[data-depth-text]');
  const tray = document.querySelector<HTMLElement>('[data-fx-tray]');
  if (!lab || !titleRoot || !tray) return;

  const rawBaseline = lab.dataset.previewBaseline;
  if (!rawBaseline) return;

  let baseline: PreviewState;
  try {
    baseline = JSON.parse(rawBaseline) as PreviewState;
  } catch {
    return;
  }

  let state: PreviewState = { ...baseline };
  const controller = mountDepthText(titleRoot, toDepthConfig(state));

  const controls = Array.from(
    lab.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-key]')
  );
  const valueOutputs = new Map<string, HTMLOutputElement>();
  lab.querySelectorAll<HTMLOutputElement>('[data-value-for]').forEach((output) => {
    if (output.dataset.valueFor) valueOutputs.set(output.dataset.valueFor, output);
  });
  const colorInput = lab.querySelector<HTMLInputElement>('input[data-key="depthColor"]');
  const hexInput = lab.querySelector<HTMLInputElement>('[data-hex-for="depthColor"]');
  const resetButton = lab.querySelector<HTMLButtonElement>('[data-reset]');
  const copyButton = lab.querySelector<HTMLButtonElement>('[data-copy]');
  const trayToggle = lab.querySelector<HTMLButtonElement>('[data-tray-toggle]');
  const trayToggleLabel = lab.querySelector<HTMLElement>('[data-tray-toggle-label]');
  const controlsWrap = lab.querySelector<HTMLElement>('[data-fx-controls]');
  const dirtyStatus = lab.querySelector<HTMLElement>('[data-dirty-status]');
  const specLine = lab.querySelector<HTMLElement>('[data-spec]');
  const replayButton = lab.querySelector<HTMLButtonElement>('[data-replay]');
  const motionToggle = lab.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  const themeToggle = lab.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const copyLabel = copyButton?.querySelector<HTMLElement>('[data-copy-label]');
  const liveStatus = lab.querySelector<HTMLElement>('[data-live-status]');
  const orbitSpeedInput = lab.querySelector<HTMLInputElement>('input[data-key="orbitSpeed"]');
  const orbitSpeedField = orbitSpeedInput?.closest<HTMLElement>('.fx-field');

  const announce = (message: string) => {
    if (liveStatus) liveStatus.textContent = message;
  };

  const dirtyKeys = () =>
    (Object.keys(baseline) as Array<keyof PreviewState>).filter(
      (key) => state[key] !== baseline[key]
    );

  const renderSpec = () => {
    if (!specLine) return;
    specLine.textContent = `${state.layers} 层 · ${formatValue('depth', state.depth)} 层距 · ${formatValue(
      'perspective',
      state.perspective
    )} 透视 · ${state.depthColor}`;
  };

  const renderDirty = () => {
    const count = dirtyKeys().length;
    if (dirtyStatus) {
      dirtyStatus.textContent = count ? `已调整 ${count} 项` : '截图参数已应用';
    }
    lab.dataset.dirty = count ? 'true' : 'false';
    if (resetButton) resetButton.disabled = count === 0;
  };

  const syncControl = (input: HTMLInputElement | HTMLSelectElement) => {
    const key = input.dataset.key as keyof PreviewState | undefined;
    if (!key) return;
    if (input instanceof HTMLInputElement && input.type === 'checkbox') {
      input.checked = Boolean(state[key]);
      return;
    }
    input.value = String(state[key]);
    if (input instanceof HTMLInputElement && input.type === 'range') {
      updateFill(input);
      const formatted = formatValue(key, Number(input.value));
      input.setAttribute('aria-valuetext', formatted);
      const output = valueOutputs.get(key);
      if (output) output.textContent = formatted;
    }
  };

  const syncAllControls = () => {
    controls.forEach(syncControl);
    if (colorInput) colorInput.value = state.depthColor;
    if (hexInput) {
      hexInput.value = state.depthColor;
      hexInput.removeAttribute('aria-invalid');
    }
    renderSpec();
    renderDirty();
    syncDependentControls();
    renderMotionToggle();
  };

  const applyState = (patch: Partial<PreviewState>) => {
    state = { ...state, ...patch };
    controller.update(toDepthConfig(state));
    renderDirty();
    renderSpec();
    syncDependentControls();
    renderMotionToggle();
  };

  function syncDependentControls() {
    const locked = !state.autoOrbit;
    if (orbitSpeedInput) orbitSpeedInput.disabled = locked;
    orbitSpeedField?.classList.toggle('is-disabled', locked);
  }

  function renderMotionToggle() {
    if (!motionToggle) return;
    const paused = !state.autoOrbit;
    motionToggle.dataset.paused = String(paused);
    if (prefersReducedMotion) {
      motionToggle.disabled = true;
      motionToggle.setAttribute('aria-label', '系统已开启减少动态效果，自动轨道已停用');
      motionToggle.title = '系统已开启“减少动态效果”，自动轨道已停用';
      return;
    }
    motionToggle.disabled = false;
    const label = paused ? '恢复自动轨道' : '暂停自动轨道';
    motionToggle.setAttribute('aria-label', label);
    motionToggle.title = label;
  }

  /* ---------- parameter bindings ---------- */

  controls.forEach((input) => {
    const key = input.dataset.key as keyof PreviewState | undefined;
    if (!key) return;
    if (input instanceof HTMLInputElement && input.type === 'checkbox') {
      input.addEventListener('change', () => {
        applyState({ [key]: input.checked } as Partial<PreviewState>);
      });
      return;
    }
    if (input instanceof HTMLSelectElement) {
      input.addEventListener('change', () => {
        const value = key === 'fontWeight' ? Number(input.value) : input.value;
        applyState({ [key]: value } as Partial<PreviewState>);
      });
      return;
    }
    if (input.type === 'range') {
      updateFill(input);
      input.addEventListener('input', () => {
        const value = Number(input.value);
        const formatted = formatValue(key, value);
        updateFill(input);
        input.setAttribute('aria-valuetext', formatted);
        const output = valueOutputs.get(key);
        if (output) output.textContent = formatted;
        applyState({ [key]: value } as Partial<PreviewState>);
      });
      return;
    }
    if (input.type === 'color') {
      input.addEventListener('input', () => {
        const value = clampHex(input.value) ?? input.value;
        if (hexInput) {
          hexInput.value = value;
          hexInput.removeAttribute('aria-invalid');
        }
        applyState({ depthColor: value });
      });
    }
  });

  hexInput?.addEventListener('input', () => {
    const value = clampHex(hexInput.value);
    if (!value) {
      hexInput.setAttribute('aria-invalid', 'true');
      return;
    }
    hexInput.removeAttribute('aria-invalid');
    if (colorInput) colorInput.value = value;
    applyState({ depthColor: value });
  });

  hexInput?.addEventListener('blur', () => {
    hexInput.value = state.depthColor;
    hexInput.removeAttribute('aria-invalid');
  });

  hexInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      hexInput.blur();
    }
  });

  /* ---------- reset / replay / copy ---------- */

  resetButton?.addEventListener('click', () => {
    state = { ...baseline };
    syncAllControls();
    controller.update(toDepthConfig(state));
    controller.replay();
    announce('已恢复为截图参数');
  });

  const replayIntro = () => {
    if (prefersReducedMotion) return;
    if (!state.intro) {
      state = { ...state, intro: true };
      controls.forEach((input) => {
        if (input.dataset.key === 'intro') syncControl(input);
      });
      controller.update(toDepthConfig(state));
      renderDirty();
    }
    controller.replay();
    announce('已重播入场动画');
  };

  if (prefersReducedMotion && replayButton) {
    replayButton.disabled = true;
    replayButton.title = '系统已开启“减少动态效果”，入场动画已停用';
    replayButton.setAttribute('aria-label', '系统已开启减少动态效果，入场动画已停用');
  }
  replayButton?.addEventListener('click', replayIntro);

  motionToggle?.addEventListener('click', () => {
    if (prefersReducedMotion) return;
    const next = !state.autoOrbit;
    state = { ...state, autoOrbit: next };
    controls.forEach((input) => {
      if (input.dataset.key === 'autoOrbit') syncControl(input);
    });
    controller.update(toDepthConfig(state));
    renderDirty();
    renderSpec();
    syncDependentControls();
    renderMotionToggle();
    announce(next ? '自动轨道已恢复' : '自动轨道已暂停');
  });

  let copyResetTimer = 0;
  copyButton?.addEventListener('click', async () => {
    const { fontSize, ...rest } = state;
    const payload = {
      text: TITLE_TEXT,
      faceColor: TITLE_FACE_COLOR,
      ...rest,
      fontSize: `Hero (${FONT_SIZE_PRESETS[fontSize as FontSizePreset] ?? FONT_SIZE_PRESETS.hero})`,
      letterSpacing: TITLE_LETTER_SPACING,
      lineHeight: TITLE_LINE_HEIGHT
    };
    const ok = await copyText(JSON.stringify(payload, null, 2));
    if (copyLabel) copyLabel.textContent = ok ? '已复制' : '复制失败';
    announce(ok ? '当前参数已复制到剪贴板' : '复制失败，请手动查看参数');
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      if (copyLabel) copyLabel.textContent = '复制参数';
    }, 1800);
  });

  /* ---------- tray collapse + stage centring ---------- */

  let trayCollapsed = window.innerWidth < 760;

  const measureTray = () => {
    lab.style.setProperty('--fx-tray-h', `${tray.getBoundingClientRect().height.toFixed(1)}px`);
  };

  const applyTrayState = () => {
    lab.dataset.tray = trayCollapsed ? 'collapsed' : 'open';
    if (trayToggle) trayToggle.setAttribute('aria-expanded', String(!trayCollapsed));
    if (trayToggleLabel) trayToggleLabel.textContent = trayCollapsed ? '展开参数' : '收起参数';
    if (controlsWrap) {
      controlsWrap.toggleAttribute('inert', trayCollapsed);
      controlsWrap.setAttribute('aria-hidden', String(trayCollapsed));
    }
    requestAnimationFrame(measureTray);
  };

  trayToggle?.addEventListener('click', () => {
    trayCollapsed = !trayCollapsed;
    applyTrayState();
  });

  if (typeof ResizeObserver !== 'undefined') {
    const trayObserver = new ResizeObserver(measureTray);
    trayObserver.observe(tray);
  }
  window.addEventListener('resize', measureTray, { passive: true });
  applyTrayState();

  /* ---------- theme (shared with the main site) ---------- */

  const applyTheme = (theme: 'light' | 'dark', persist: boolean) => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.getElementById('fx-meta-theme');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#eaf0f7' : '#050b14');
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // storage can be unavailable in private mode
      }
    }
    if (themeToggle) {
      const next = theme === 'light' ? '切换到夜景' : '切换到日景';
      themeToggle.setAttribute('aria-label', next);
      themeToggle.setAttribute('title', next);
    }
  };

  applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark', false);

  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
    announce(next === 'dark' ? '已切换到夜景' : '已切换到日景');
  });

  /* ---------- init ---------- */

  if (typeof document !== 'undefined' && 'fonts' in document) {
    document.fonts.ready.then(() => {
      measureTray();
    });
  }
  syncAllControls();
};
