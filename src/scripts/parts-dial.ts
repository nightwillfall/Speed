export interface DialVariantPreview {
  id: string;
  oem: string;
  rawOem: string;
  hasOem: boolean;
  label: string;
  sizeBadge: string;
  brand: string;
  image: string;
  hasOwnImage: boolean;
  alibabaUrl?: string;
  hasDirectAlibabaUrl: boolean;
}

export interface DialFamilyData {
  slug: string;
  name: string;
  subtitle: string;
  system: string;
  heroMetric: string;
  dialTelemetry: string;
  coverImage: string;
  brands: string[];
  variantCount: number;
  variants: DialVariantPreview[];
}

const SCRAMBLE_CHARS = '0123456789ABCDEFMMTØ/-·';

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function copyTextReliable(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function initPartsDial(stage: HTMLElement, items: DialFamilyData[], defaultAlibabaUrl: string) {
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-dial-canvas]');
  const hudEl = stage.querySelector<HTMLElement>('[data-dial-hud]');
  const titleEl = stage.querySelector<HTMLElement>('[data-dial-title]');
  const subEl = stage.querySelector<HTMLElement>('[data-dial-sub]');
  const chipsEl = stage.querySelector<HTMLElement>('[data-dial-chips]');
  const countNumEl = stage.querySelector<HTMLElement>('[data-dial-count]');
  const idxNumEl = stage.querySelector<HTMLElement>('[data-dial-index]');
  const progressFill = stage.querySelector<HTMLElement>('[data-dial-progress]');
  const telemetryEl = stage.querySelector<HTMLElement>('[data-dial-telemetry]');
  const openDrawerBtn = stage.querySelector<HTMLButtonElement>('[data-open-drawer]');
  const fullPageLink = stage.querySelector<HTMLAnchorElement>('[data-dial-full-link]');
  const cardsTrack = stage.querySelector<HTMLElement>('[data-dial-cards]');
  const dotsWrap = stage.querySelector<HTMLElement>('[data-dial-dots]');
  const hintEl = stage.querySelector<HTMLElement>('[data-dial-hint]');

  // Drawer elements
  const drawer = stage.querySelector<HTMLElement>('[data-spec-drawer]');
  const drawerTitle = stage.querySelector<HTMLElement>('[data-drawer-title]');
  const drawerSub = stage.querySelector<HTMLElement>('[data-drawer-sub]');
  const drawerImg = stage.querySelector<HTMLImageElement>('[data-drawer-img]');
  const drawerNoImg = stage.querySelector<HTMLElement>('[data-drawer-no-img]');
  const drawerList = stage.querySelector<HTMLElement>('[data-drawer-list]');
  const drawerAlibaba = stage.querySelector<HTMLAnchorElement>('[data-drawer-alibaba]');
  const drawerCopy = stage.querySelector<HTMLButtonElement>('[data-drawer-copy]');
  const drawerFull = stage.querySelector<HTMLAnchorElement>('[data-drawer-full]');
  const drawerClose = stage.querySelector<HTMLButtonElement>('[data-drawer-close]');
  const drawerLive = stage.querySelector<HTMLElement>('[data-drawer-live]');

  if (!canvas || !cardsTrack || !items.length) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AUTO_INTERVAL_MS = 2000;
  let activeIdx = 0;
  let currentPos = 0; // continuous floating index for silky infinite loop
  let targetPos = 0;
  let wheelLock = false;
  let isDragging = false;
  let isPaused = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let scrambleTimer = 0;
  let autoTimer = 0;
  let selectedCopyValue = '';
  let selectedHasOem = false;
  let lastTrigger: HTMLElement | null = null;

  const marks = ['Ø140', 'Ø155', 'Ø159', 'Ø161', '·', '451MM', '457MM', '529.5MM', '591.5MM', '631MM', '·', '18T', '22T', '28T', '·', 'SEA-DOO', 'YAMAHA', 'KAWASAKI'];

  // Create DOM cards for arc items (initially hide far-side cards from tab order)
  cardsTrack.innerHTML = items
    .map((item, i) => {
      let initD = i;
      if (initD > items.length / 2) initD -= items.length;
      const initVisible = Math.abs(initD) < 2.2;
      return `
      <button type="button" class="dial-arc-item" data-arc-idx="${i}" tabindex="${initVisible ? 0 : -1}" aria-hidden="${initVisible ? 'false' : 'true'}" aria-label="Select ${escapeHtml(item.name)}">
        <span class="vf vf-tl" aria-hidden="true"></span>
        <span class="vf vf-tr" aria-hidden="true"></span>
        <span class="vf vf-bl" aria-hidden="true"></span>
        <span class="vf vf-br" aria-hidden="true"></span>
        <span class="dial-plate"><img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.name)}" width="360" height="248" loading="eager" /></span>
        <span class="dial-item-label">${escapeHtml(item.name)}</span>
        <span class="dial-click-pill">● VIEW ${item.variantCount} SPECS</span>
      </button>
    `;
    })
    .join('');

  const arcEls = [...cardsTrack.querySelectorAll<HTMLButtonElement>('[data-arc-idx]')];

  if (dotsWrap) {
    dotsWrap.innerHTML = items
      .map(
        (item, i) =>
          `<button type="button" class="dial-dot" data-dot-idx="${i}" aria-label="Go to ${item.name}"></button>`
      )
      .join('');
  }
  const dotEls = dotsWrap ? [...dotsWrap.querySelectorAll<HTMLButtonElement>('[data-dot-idx]')] : [];

  function scrambleText(el: HTMLElement | null, finalStr: string) {
    if (!el) return;
    window.clearInterval(scrambleTimer);
    let step = 0;
    const total = 10;
    scrambleTimer = window.setInterval(() => {
      step += 1;
      if (step >= total) {
        el.textContent = finalStr;
        window.clearInterval(scrambleTimer);
        return;
      }
      const revealed = Math.floor((step / total) * finalStr.length);
      let out = finalStr.slice(0, revealed);
      for (let i = revealed; i < finalStr.length; i++) {
        out += finalStr[i] === ' ' ? ' ' : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      el.textContent = out;
    }, 28);
  }

  function updateCopy(index: number) {
    const item = items[index];
    if (!item) return;
    if (idxNumEl) idxNumEl.textContent = String(index + 1).padStart(2, '0');
    if (progressFill) progressFill.style.width = `${((index + 1) / items.length) * 100}%`;
    if (titleEl) {
      titleEl.classList.remove('is-swap');
      void titleEl.offsetWidth;
      titleEl.textContent = item.name;
      titleEl.classList.add('is-swap');
    }
    if (subEl) subEl.textContent = `${item.brands.join(' · ')} — ${item.subtitle}`;
    if (chipsEl) {
      chipsEl.innerHTML = [
        `${item.variantCount} VERIFIED SPECS`,
        item.heroMetric,
        item.system,
      ]
        .map((c) => `<span class="dial-chip">${c}</span>`)
        .join('');
    }
    if (countNumEl) countNumEl.textContent = String(item.variantCount);
    if (fullPageLink) fullPageLink.href = `/products/family/${item.slug}/`;
    scrambleText(telemetryEl, item.dialTelemetry);

    dotEls.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
  }

  function openDrawer(index: number, trigger?: HTMLElement | null) {
    const item = items[index];
    if (!drawer || !item || !drawerList) return;
    lastTrigger = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (drawerTitle) drawerTitle.textContent = item.name;
    if (drawerSub) drawerSub.textContent = `${item.variantCount} sizes & OEM variants · Click any row to preview`;
    if (drawerFull) drawerFull.href = `/products/family/${item.slug}/`;

    const selectRow = (vIdx: number) => {
      const v = item.variants[vIdx] || item.variants[0];
      if (!v) return;
      selectedHasOem = v.hasOem;
      selectedCopyValue = v.hasOem ? v.rawOem : v.label;

      if (drawerImg && drawerNoImg) {
        if (v.hasOwnImage && v.image) {
          drawerImg.hidden = false;
          drawerNoImg.hidden = true;
          drawerImg.src = v.image;
          drawerImg.alt = `${item.name} ${v.hasOem ? v.rawOem : v.label}`;
        } else {
          drawerImg.hidden = true;
          drawerNoImg.hidden = false;
        }
      }

      const setBtnLabel = (el: HTMLElement | null, text: string) => {
        if (!el) return;
        const fx = el.querySelector('.lg-fx');
        if (fx) {
          let labelNode = Array.from(el.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
          if (!labelNode) {
            labelNode = document.createTextNode(text);
            el.insertBefore(labelNode, fx);
          } else {
            labelNode.textContent = text;
          }
        } else {
          el.textContent = text;
        }
      };

      if (drawerFull) drawerFull.href = `/products/family/${item.slug}/?` + new URLSearchParams(v.hasOem ? {oem:v.rawOem} : {id:v.id});
      if (drawerAlibaba) {
        drawerAlibaba.href = v.alibabaUrl || defaultAlibabaUrl;
        setBtnLabel(
          drawerAlibaba,
          v.hasDirectAlibabaUrl ? 'Check Price & MOQ on Alibaba ↗' : 'Visit Alibaba Store ↗'
        );
      }
      if (drawerCopy) {
        setBtnLabel(drawerCopy, v.hasOem ? `Copy OEM ${v.rawOem}` : 'Copy Part Name');
      }
      drawerList.querySelectorAll<HTMLElement>('[data-dvar]').forEach((row, idx) => {
        row.classList.toggle('is-selected', idx === vIdx);
        row.setAttribute('aria-pressed', idx === vIdx ? 'true' : 'false');
      });
    };

    drawerList.innerHTML = item.variants
      .map(
        (v, idx) => `
        <button type="button" class="drawer-var-row ${idx === 0 ? 'is-selected' : ''}" data-dvar="${idx}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
          <span class="drawer-var-left">
            <strong class="mono">${escapeHtml(v.oem)}</strong>
            <small>${escapeHtml(v.label)}</small>
          </span>
          <span class="drawer-var-badge mono">${escapeHtml(v.sizeBadge)}</span>
        </button>
      `
      )
      .join('');

    drawerList.querySelectorAll<HTMLButtonElement>('[data-dvar]').forEach((btn) => {
      btn.addEventListener('click', () => selectRow(Number(btn.dataset.dvar)));
    });

    selectRow(0);
    drawer.inert = false;
    drawer.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    stage.scrollLeft = 0;
    stage.scrollTop = 0;
    requestAnimationFrame(() => {
      stage.scrollLeft = 0;
      drawerClose?.focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    const focusWasInside = drawer.contains(document.activeElement);
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    stage.scrollLeft = 0;
    if (focusWasInside && lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
  }

  function resetAutoTimer() {
    window.clearInterval(autoTimer);
    if (reduceMotion || items.length < 2) return;
    autoTimer = window.setInterval(() => {
      if (
        isPaused ||
        isDragging ||
        document.hidden ||
        stage.hidden ||
        stage.offsetParent === null ||
        drawer?.classList.contains('is-open')
      ) {
        return;
      }
      stepForward();
    }, AUTO_INTERVAL_MS);
  }

  function stepForward() {
    targetPos += 1;
    activeIdx = (activeIdx + 1) % items.length;
    updateCopy(activeIdx);
  }

  function goTo(idx: number, userTriggered = true) {
    const wrapped = ((idx % items.length) + items.length) % items.length;
    // Shortest modular step for continuous infinite circular wheel rotation
    let diff = wrapped - activeIdx;
    if (diff > items.length / 2) diff -= items.length;
    if (diff < -items.length / 2) diff += items.length;
    targetPos += diff;
    activeIdx = wrapped;
    updateCopy(activeIdx);
    if (userTriggered) resetAutoTimer();
  }

  // Pause auto-rotation while hovering interactive HUD/cards/dots or focusing inside stage
  const pauseTargets = [hudEl, dotsWrap, ...arcEls].filter(Boolean) as HTMLElement[];
  pauseTargets.forEach((el) => {
    el.addEventListener('pointerenter', () => { isPaused = true; });
    el.addEventListener('pointerleave', () => { isPaused = false; });
  });
  stage.addEventListener('focusin', () => { isPaused = true; });
  stage.addEventListener('focusout', (e) => {
    if (!stage.contains(e.relatedTarget as Node | null)) {
      isPaused = false;
    }
  });

  // Click on arc cards (center opens drawer, neighbors rotate to center)
  arcEls.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (i === activeIdx) openDrawer(i, btn);
      else goTo(i, true);
    });
  });

  dotEls.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i, true));
  });

  openDrawerBtn?.addEventListener('click', () => openDrawer(activeIdx, openDrawerBtn));
  drawerClose?.addEventListener('click', () => {
    closeDrawer();
    resetAutoTimer();
  });

  drawerCopy?.addEventListener('click', async () => {
    if (!selectedCopyValue) return;
    const ok = await copyTextReliable(selectedCopyValue);
    const labelNode = Array.from(drawerCopy.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
    const prev = labelNode ? labelNode.textContent || '' : drawerCopy.textContent || '';
    const msg = ok ? (selectedHasOem ? `Copied ${selectedCopyValue}` : 'Copied part name') : 'Copy unavailable';
    const nextTxt = ok ? 'Copied ✓' : 'Copy failed';
    if (labelNode) labelNode.textContent = nextTxt;
    else drawerCopy.textContent = nextTxt;
    if (drawerLive) drawerLive.textContent = msg;
    setTimeout(() => {
      if (labelNode) labelNode.textContent = prev;
      else drawerCopy.textContent = prev;
    }, 1500);
  });

  stage.querySelector('[data-dial-prev]')?.addEventListener('click', () => goTo(activeIdx - 1, true));
  stage.querySelector('[data-dial-next]')?.addEventListener('click', () => goTo(activeIdx + 1, true));

  // Horizontal wheel/trackpad rotates the dial continuously in an infinite loop
  stage.addEventListener(
    'wheel',
    (e) => {
      if (drawer?.classList.contains('is-open')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        goTo(activeIdx + (e.deltaX > 0 ? 1 : -1), true);
        setTimeout(() => {
          wheelLock = false;
        }, 380);
      }
    },
    { passive: false }
  );

  // Horizontal drag to spin the dial
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button, a, input, [data-spec-drawer]')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartPos = targetPos;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    targetPos = dragStartPos - dx / 240;
  });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    const snapped = Math.round(targetPos);
    targetPos = snapped;
    const wrapped = ((snapped % items.length) + items.length) % items.length;
    if (wrapped !== activeIdx) {
      activeIdx = wrapped;
      updateCopy(activeIdx);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (stage.hidden || stage.offsetParent === null) return;
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closeDrawer();
      return;
    }
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (drawer?.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') goTo(activeIdx + 1);
    if (e.key === 'ArrowLeft') goTo(activeIdx - 1);
  });

  function drawDial(angleOffsetDeg: number, w: number, h: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const isLight = document.documentElement.dataset.theme === 'light';
    const isMobile = w <= 940;
    const cx = isMobile ? w * 0.5 : w * 0.62;
    const R = Math.max(540, w * 0.56);
    const cy = (isMobile ? h * 0.78 : h * 0.6) + R * 0.94;

    // Machined metallic disc (Brushed Obsidian in dark mode, CNC Brushed Titanium in light mode)
    const grad = ctx.createRadialGradient(cx, cy - R * 0.45, R * 0.15, cx, cy, R + 30);
    if (isLight) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, '#e7eff8');
      grad.addColorStop(1, '#cfdce9');
    } else {
      grad.addColorStop(0, '#1d222c');
      grad.addColorStop(0.58, '#12151c');
      grad.addColorStop(1, '#090b0f');
    }
    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Concentric lathe grooves
    for (let r = R - 180; r < R - 12; r += 5) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = isLight ? 'rgba(15,32,54,0.055)' : 'rgba(255,255,255,0.032)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Outer metallic specular edge
    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI * 1.04, Math.PI * 1.96);
    ctx.strokeStyle = isLight ? 'rgba(15,32,54,0.24)' : 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating knurled degree ticks
    const stepDeg = 1;
    for (let deg = -68; deg <= 68; deg += stepDeg) {
      const worldDeg = deg + angleOffsetDeg;
      const a = -Math.PI / 2 + (deg * Math.PI) / 180;
      const snappedTick = Math.round(worldDeg);
      const major = snappedTick % 5 === 0;
      const nearCenter = Math.abs(deg) < 6;
      const r1 = R - (major ? 22 : 11);
      const r2 = R - 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.strokeStyle = major
        ? nearCenter
          ? '#ea580c'
          : isLight
            ? 'rgba(15,32,54,0.52)'
            : 'rgba(255,255,255,0.48)'
        : isLight
          ? 'rgba(15,32,54,0.18)'
          : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.stroke();
    }

    // Engraved rim telemetry labels
    ctx.font = '600 13px "Poppins", sans-serif';
    ctx.textAlign = 'center';
    marks.forEach((txt, i) => {
      const wrapOffset = ((angleOffsetDeg % 65) + 65) % 65;
      const baseDeg = -54 + i * 6.5 - wrapOffset;
      if (baseDeg < -62 || baseDeg > 62) return;
      const a = -Math.PI / 2 + (baseDeg * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * (R - 44), cy + Math.sin(a) * (R - 44));
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = Math.abs(baseDeg) < 9
        ? isLight ? '#c2410c' : '#ff8b4d'
        : isLight ? 'rgba(20,38,60,0.55)' : 'rgba(203,213,225,0.52)';
      ctx.fillText(txt, 0, 0);
      ctx.restore();
    });
  }

  let width = 1200;
  let height = 740;
  const resize = () => {
    const rect = stage.getBoundingClientRect();
    width = Math.max(rect.width, 320);
    if (width <= 940 && hudEl) {
      const cardH = Math.max(240, ...arcEls.map((el) => el.offsetHeight || 0));
      const needed = Math.ceil(hudEl.offsetTop + hudEl.offsetHeight + cardH + 56);
      const targetH = Math.max(820, needed);
      stage.style.height = `${targetH}px`;
      height = targetH;
    } else {
      stage.style.height = '';
      height = Math.max(stage.getBoundingClientRect().height, 560);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  updateCopy(0);
  resize();
  resetAutoTimer();
  window.addEventListener('resize', resize);

  const tick = () => {
    requestAnimationFrame(tick);
    if (stage.hidden || stage.offsetParent === null) return;

    currentPos += (targetPos - currentPos) * (reduceMotion ? 0.35 : 0.11);
    const velocity = Math.abs(targetPos - currentPos);
    drawDial(currentPos * 14, width, height);

    const isMobile = width <= 940;
    const centerX = isMobile ? width * 0.5 : width * 0.62;
    const activeCardH = arcEls[activeIdx]?.offsetHeight || 240;
    const hudBottom = isMobile && hudEl ? hudEl.offsetTop + hudEl.offsetHeight : 0;
    if (isMobile && hudBottom + activeCardH + 44 > height) {
      resize();
    }
    const centerY = isMobile
      ? Math.max(height * 0.72, hudBottom + activeCardH * 0.5 + 24)
      : height * 0.5;
    const arcRadiusX = Math.min(430, width * (isMobile ? 0.48 : 0.34));
    const arcDropY = isMobile ? 86 : 128;

    const modPos = ((currentPos % items.length) + items.length) % items.length;
    arcEls.forEach((el, i) => {
      // Shortest signed modular distance from currentPos (works cleanly in both directions forever)
      let d = i - modPos;
      if (d > items.length / 2) d -= items.length;
      if (d < -items.length / 2) d += items.length;

      const absD = Math.abs(d);
      const visible = absD < 2.2;
      el.style.pointerEvents = visible ? 'auto' : 'none';
      el.tabIndex = visible ? 0 : -1;
      el.setAttribute('aria-hidden', visible ? 'false' : 'true');

      const x = centerX + d * arcRadiusX;
      const y = centerY + Math.pow(absD, 1.55) * arcDropY;
      const rot = d * 15;
      const scale = Math.max(0.56, 1 - absD * 0.25);
      const opacity = visible ? Math.max(0.14, 1 - absD * 0.52) : 0;
      const blur = reduceMotion ? 0 : absD > 0.25 ? Math.min(4, absD * 1.4) : Math.min(3, velocity * 2.5);

      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      el.style.zIndex = String(Math.round(20 - absD * 5));
      el.classList.toggle('is-active', absD < 0.28);
    });
  };

  requestAnimationFrame(tick);
}
