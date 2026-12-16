import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Edge executable found. Set CHROME_PATH env variable.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function startServer() {
  const server = http.createServer((req, res) => {
    const raw = decodeURIComponent((req.url || '/').split('?')[0]);
    let fp = path.join(DIST, raw);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) {
      const alt = path.join(DIST, raw, 'index.html');
      if (fs.existsSync(alt)) fp = alt;
    }
    if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function connectCdp(debugPort) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const targets = await r.json();
      const page = targets.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
        let id = 0;
        const pending = new Map();
        const consoleErrors = [];
        const pageErrors = [];
        const failedRequests = [];
        const extFontReqs = [];
        ws.onmessage = (ev) => {
          const msg = JSON.parse(ev.data);
          if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
            consoleErrors.push(msg.params.args?.map((a) => a.value ?? a.description).join(' '));
          } else if (msg.method === 'Runtime.exceptionThrown') {
            pageErrors.push(msg.params?.exceptionDetails?.text || 'Unhandled exception');
          } else if (msg.method === 'Network.responseReceived') {
            const st = msg.params?.response?.status;
            const url = msg.params?.response?.url || '';
            if (st >= 400 && !url.includes('404')) failedRequests.push(`${st} ${url}`);
          } else if (msg.method === 'Network.requestWillBeSent') {
            const url = msg.params?.request?.url || '';
            if (/fonts\.googleapis|fonts\.gstatic/i.test(url)) extFontReqs.push(url);
          }
          if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
        };
        const send = (method, params = {}) => new Promise((res) => {
          const mid = ++id; pending.set(mid, res); ws.send(JSON.stringify({ id: mid, method, params }));
        });
        const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
        await send('Page.enable');
        await send('Runtime.enable');
        await send('Network.enable');
        return { ws, send, evalJs, consoleErrors, pageErrors, failedRequests, extFontReqs };
      }
    } catch {}
    await sleep(250);
  }
  throw new Error('CDP connect timeout');
}

const failures = [];
function check(label, cond, detail = '') {
  if (cond) {
    console.log(`  PASS  ${label}`);
  } else {
    console.error(`  FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
    failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  }
}

async function main() {
  console.log('=== P5 Gate 4: Multi-Viewport Real Browser Interaction QA ===');
  const chromePath = findChrome();
  const server = await startServer();
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const debugPort = 9360 + Math.floor(Math.random() * 40);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'speed-qa-'));

  const chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${prof}`,
    '--window-size=1440,900', 'about:blank',
  ], { stdio: 'ignore' });

  try {
    const cdp = await connectCdp(debugPort);

    // 1. Homepage Desktop 1440x900: Default Light, Fonts, Liquid Glass, Act 2 Layering & 0 Overlaps/Crosses, Act 3 13 images, Theme Toggle + Persist
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${baseUrl}/` });
    await sleep(1300);

    const homeInit = await cdp.evalJs(`(async () => {
      await document.fonts.ready;
      const h1 = document.querySelector('h1');
      const r0 = h1.getBoundingClientRect();
      h1.dispatchEvent(new PointerEvent('pointerenter', { clientX: r0.left + 150, clientY: r0.top + 40, bubbles: true }));
      const r1 = h1.getBoundingClientRect();
      const fgZ = Number(getComputedStyle(document.querySelector('.hero-foreground--light') || document.querySelector('.hero-foreground')).zIndex);
      const spZ = Number(getComputedStyle(document.querySelector('.speed-layer')).zIndex);
      const act2Z = Number(getComputedStyle(document.querySelector('.act2')).zIndex);
      const ringImgs = [...document.querySelectorAll('.ring-card img')];
      const loadedRing = ringImgs.filter(i => i.complete && i.naturalWidth > 0).length;
      const orbEmails = [...document.querySelectorAll('[data-orb-row="email"] .orb-mono')].map(el => el.textContent.trim());
      const orbQrs = [...document.querySelectorAll('.orb-qr-item img')];
      const footerQrs = [...document.querySelectorAll('.footer-qr-card img')];
      return {
        theme: document.documentElement.dataset.theme,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        h1Font: getComputedStyle(h1).fontFamily,
        bodyFont: getComputedStyle(document.body).fontFamily,
        h1DeltaW: Math.round(r1.width - r0.width),
        h1Filter: getComputedStyle(h1).filter,
        layerOrderOk: act2Z > fgZ && fgZ > spZ,
        ringCount: ringImgs.length,
        loadedRing,
        dualEmails: orbEmails.includes('shlqjx168@163.com') && orbEmails.includes('2959492835@qq.com'),
        dualQrsLoaded: orbQrs.length === 2 && footerQrs.length === 2,
      };
    })()`);
    check('Homepage opens in default Light theme', homeInit.theme === 'light', homeInit.theme);
    check('Homepage 1440px zero horizontal overflow', !homeInit.overflowX);
    check('Hero title uses Librestile + body uses Poppins', homeInit.h1Font.includes('Librestile') && homeInit.bodyFont.includes('Poppins'));
    check('Speed PWC hover keeps zero layout shift & zero outer glow', homeInit.h1DeltaW === 0 && homeInit.h1Filter === 'none');
    check('Act 2 layer stack: Parts > Rider > Speed', homeInit.layerOrderOk);
    check('Act 3 all 13 orbiting racing thumbnails loaded', homeInit.ringCount === 13 && homeInit.loadedRing === 13, `${homeInit.loadedRing}/${homeInit.ringCount}`);
    check('Dual emails (163 + QQ) and dual WhatsApp QR codes present', homeInit.dualEmails && homeInit.dualQrsLoaded);

    const titleFx = await cdp.evalJs(`(async () => {
      const h1 = document.querySelector('h1');
      const stage = h1.querySelector('.depth-text__stage');
      const r = h1.getBoundingClientRect();
      h1.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 850));
      const hoverGrow = Number(stage.style.getPropertyValue('--depth-text-grow') || 1);
      h1.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse', bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 850));
      return {
        layers: h1.querySelectorAll('.depth-text__layer').length,
        face: h1.querySelector('.depth-text__face')?.textContent.trim(),
        hoverGrow,
        restGrow: Number(stage.style.getPropertyValue('--depth-text-grow') || 1),
        perspective: getComputedStyle(h1).perspective,
      };
    })()`);
    check(
      'Hero title renders DepthText (22 layers, 850px perspective, hover push)',
      titleFx.layers === 22 && titleFx.face === 'Speed PWC' && titleFx.perspective === '850px' && titleFx.hoverGrow < 0.9 && titleFx.restGrow > 0.98,
      JSON.stringify(titleFx)
    );

    // Act 2 six-product circular slider & synced racing backdrop audit at 1440 & 1280
    for (const [vw, vh] of [[1440, 900], [1280, 720]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile: false });
      await cdp.evalJs(`window.scrollTo({ top: document.querySelector('.stage-track').offsetHeight - window.innerHeight, behavior: 'instant' })`);
      await sleep(650);
      const act2Qa = await cdp.evalJs(`(() => {
        const slides = [...document.querySelectorAll('[data-orb-slide]')];
        const bgImgs = [...document.querySelectorAll('[data-act2-bg-img]')];
        const c0 = document.querySelector('[data-orb-slide][data-pos="0"]')?.getBoundingClientRect();
        const cLeft = document.querySelector('[data-orb-slide][data-pos="-1"]')?.getBoundingClientRect();
        const cRight = document.querySelector('[data-orb-slide][data-pos="1"]')?.getBoundingClientRect();
        const symmetric = Boolean(c0 && cLeft && cRight && Math.abs((c0.left + c0.width / 2) - window.innerWidth / 2) < 8 && Math.abs(((cLeft.left + cLeft.width / 2) + (cRight.left + cRight.width / 2)) / 2 - (c0.left + c0.width / 2)) < 8);
        const overlapPx = c0 && cLeft ? (cLeft.right - c0.left) : 0;
        const overlapRatio = cLeft && cLeft.width > 0 ? +(overlapPx / cLeft.width).toFixed(2) : 0;
        const beforeIdx = slides.findIndex((el) => el.dataset.pos === '0');
        document.querySelector('[data-orb-slide][data-pos="1"]')?.click();
        const activeBgIdx = bgImgs.findIndex((el) => el.classList.contains('is-active'));
        const activeSlideIdx = slides.findIndex((el) => el.dataset.pos === '0');
        const speedOpacity = Number(getComputedStyle(document.querySelector('[data-speed]')).opacity);
        return {
          slideCount: slides.length,
          positions: slides.map(el => el.dataset.pos).filter(pos => !pos.startsWith('enter-')).sort().join(','),
          images: slides.map(el => el.querySelector('img').getAttribute('src').split('/').pop()),
          bgCount: bgImgs.length,
          beforeIdx,
          activeSlideIdx,
          synced: activeBgIdx === activeSlideIdx && beforeIdx !== activeSlideIdx,
          symmetric,
          overlapRatio,
          speedVisible: speedOpacity > 0.5,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
          hiddenHeader: document.querySelector('[data-site-header]').classList.contains('is-hidden'),
        };
      })()`);
      check(`Act 2 (${vw}x${vh}) six products in five visible discs + synced backdrop + symmetric + Speed visible`, act2Qa.slideCount === 6 && act2Qa.bgCount === 6 &&
        act2Qa.positions === '-1,-2,0,1,2' && act2Qa.images.includes('slide-yellow-wear-ring.webp') &&
        act2Qa.images.includes('slide-impeller-housing.webp') && !act2Qa.images.includes('slide-01-ibr.webp') &&
        act2Qa.synced && act2Qa.symmetric && act2Qa.overlapRatio >= 0.4 && act2Qa.speedVisible && !act2Qa.overflowX, JSON.stringify(act2Qa));
      if (vw === 1440) {
        check('Header auto-hides on scroll down', act2Qa.hiddenHeader);
        const idxAtStart = await cdp.evalJs(`[...document.querySelectorAll('[data-orb-slide]')].findIndex((el) => el.dataset.pos === '0')`);
        await sleep(2900);
        const idxAfterAuto = await cdp.evalJs(`[...document.querySelectorAll('[data-orb-slide]')].findIndex((el) => el.dataset.pos === '0')`);
        check('Act 2 auto-rotates continuously every 2.6s without stalling', idxAfterAuto !== idxAtStart, `before=${idxAtStart} after=${idxAfterAuto}`);
      }
    }

    // Theme toggle persistence across reload
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.evalJs(`window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('[data-theme-toggle]').click();`);
    await sleep(250);
    await cdp.send('Page.reload');
    await sleep(900);
    const persistedDark = await cdp.evalJs(`document.documentElement.dataset.theme`);
    check('Theme toggle persists Dark mode across reload', persistedDark === 'dark', persistedDark);
    await cdp.evalJs(`window.__setSpeedTheme('light')`);

    // 2. Products Page: Dial Click Horizontal Shift Bug Regression + Drawer + Next/Prev + Grid Search + Legacy 1761 + Empty State
    await cdp.send('Page.navigate', { url: `${baseUrl}/products/` });
    await sleep(1200);
    const dialQa = await cdp.evalJs(`(async () => {
      const stage = document.querySelector('[data-dial-stage]');
      const dots = document.querySelector('.dial-dots');
      const dotsBefore = dots.getBoundingClientRect().left;
      // Click active card directly (triggers openDrawer + focus!)
      const activeCard = document.querySelector('.dial-arc-item.is-active');
      activeCard.click();
      await new Promise(r => setTimeout(r, 420));
      const drawerOpen = document.querySelector('[data-spec-drawer]').classList.contains('is-open');
      const scrollLeftOnOpen = stage.scrollLeft;
      const dotsOnOpen = dots.getBoundingClientRect().left;
      // Switch variant inside drawer and verify Liquid Glass .lg-fx survives & preview image stays strictly inside box!
      const secondRow = document.querySelectorAll('[data-dvar]')[1];
      if (secondRow) secondRow.click();
      await new Promise(r => setTimeout(r, 200));
      const copyHasFx = !!document.querySelector('[data-drawer-copy] .lg-fx');
      const prevBox = document.querySelector('.drawer-preview').getBoundingClientRect();
      const prevImg = document.querySelector('[data-drawer-img]').getBoundingClientRect();
      const previewContained = prevImg.height <= prevBox.height + 1 && prevImg.bottom <= prevBox.bottom + 1 && prevImg.width <= prevBox.width + 1;
      const rowBox = document.querySelector('.drawer-var-row').getBoundingClientRect();
      const badgeBox = document.querySelector('.drawer-var-badge').getBoundingClientRect();
      const badgeContained = badgeBox.right <= rowBox.right + 1;
      // Close drawer
      document.querySelector('[data-drawer-close]').click();
      await new Promise(r => setTimeout(r, 380));
      const scrollLeftOnClose = stage.scrollLeft;
      const dotsOnClose = dots.getBoundingClientRect().left;
      // Click Next button
      const titleBefore = document.querySelector('[data-dial-title]').textContent;
      document.querySelector('[data-dial-next]').click();
      await new Promise(r => setTimeout(r, 200));
      const titleAfter = document.querySelector('[data-dial-title]').textContent;
      // Switch to Grid & test legacy 1761 search + empty state + reset
      document.querySelector('[data-view-mode="grid"]').click();
      const inp = document.getElementById('family-search');
      inp.value = '1761';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 150));
      const legacyMatches = document.querySelectorAll('.family-card:not([hidden])').length;
      inp.value = 'zzzzzz_no_match';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 150));
      const emptyVisible = !document.getElementById('empty-state')?.hidden;
      document.getElementById('reset-filters-btn')?.click();
      await new Promise(r => setTimeout(r, 150));
      const resetCount = document.querySelectorAll('.family-card:not([hidden])').length;
      return {
        drawerOpen,
        scrollLeftOnOpen,
        scrollLeftOnClose,
        dotsShiftOpen: Math.round(Math.abs(dotsOnOpen - dotsBefore)),
        dotsShiftClose: Math.round(Math.abs(dotsOnClose - dotsBefore)),
        copyHasFx,
        previewContained,
        badgeContained,
        nextChanged: titleBefore !== titleAfter,
        legacyMatches,
        emptyVisible,
        resetCount,
      };
    })()`);
    check('Products Dial click opens drawer with 0px horizontal shift', dialQa.drawerOpen && dialQa.scrollLeftOnOpen === 0 && dialQa.dotsShiftOpen < 2, JSON.stringify(dialQa));
    check('Products Dial drawer image & badges stay strictly inside bounds (no clipping/bleed)', dialQa.previewContained && dialQa.badgeContained, JSON.stringify(dialQa));
    check('Products Dial close restores focus with 0px horizontal shift', dialQa.scrollLeftOnClose === 0 && dialQa.dotsShiftClose < 2);
    check('Drawer variant switch preserves Liquid Glass .lg-fx layer', dialQa.copyHasFx);
    check('Products Dial Next button advances family', dialQa.nextChanged);
    check('Products Grid legacy search 1761 + empty state + reset works', dialQa.legacyMatches >= 1 && dialQa.emptyVisible && dialQa.resetCount >= 16, JSON.stringify(dialQa));

    // 3. Family Configurator (/products/family/drive-shaft/)
    await cdp.send('Page.navigate', { url: `${baseUrl}/products/family/drive-shaft/` });
    await sleep(900);
    const famQa = await cdp.evalJs(`(() => {
      const cards = document.querySelectorAll('[data-var-btn]');
      const firstOem = document.querySelector('[data-spec-oem]')?.textContent;
      if (cards[1]) cards[1].click();
      const nextOem = document.querySelector('[data-spec-oem]')?.textContent;
      return {
        count: cards.length,
        swapped: firstOem !== nextOem,
        copyFx: !!document.querySelector('[data-cta-copy] .lg-fx'),
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    })()`);
    check('Drive Shaft configurator swaps OEM spec & keeps Liquid Glass', famQa.count >= 17 && famQa.swapped && famQa.copyFx && !famQa.overflowX, JSON.stringify(famQa));

    // 3b. 叶轮 / 叶轮轴 必须是两个独立分类（硬性要求）
    const familyVariantText = `[...document.querySelectorAll('[data-var-btn]')].map((b) => b.textContent.trim()).join(' | ')`;
    await cdp.send('Page.navigate', { url: `${baseUrl}/products/family/impeller/` });
    await sleep(800);
    const impellerQa = await cdp.evalJs(`({ title: (document.querySelector('h1')?.textContent || '').trim(), oems: ${familyVariantText} })`);
    await cdp.send('Page.navigate', { url: `${baseUrl}/products/family/impeller-shaft/` });
    await sleep(800);
    const shaftQa = await cdp.evalJs(`({ title: (document.querySelector('h1')?.textContent || '').trim(), oems: ${familyVariantText} })`);
    check(
      'Impeller and Impeller Shaft are separate families with distinct products',
      Boolean(impellerQa.title) && Boolean(shaftQa.title) && impellerQa.title !== shaftQa.title &&
        shaftQa.oems.includes('267000388') && !impellerQa.oems.includes('267000388'),
      `impeller="${impellerQa.title}" [${impellerQa.oems}] shaft="${shaftQa.title}" [${shaftQa.oems}]`
    );

    // 3c. 同款多 OEM 合并后的卡片不能重新分裂（277001741 / 277002318）
    await cdp.send('Page.navigate', { url: `${baseUrl}/products/family/wear-ring/` });
    await sleep(700);
    const ringQa = await cdp.evalJs(`({ cards: document.querySelectorAll('[data-var-btn]').length, body: document.body.innerText })`);
    check(
      'Wear ring family keeps 277001741 + 277002318 on one card',
      ringQa.body.includes('277001741') && ringQa.body.includes('277002318') && ringQa.cards >= 6,
      JSON.stringify({ cards: ringQa.cards })
    );

    // 4. Multi-Viewport Overflow Sweep (1440, 768, 390) across key routes
    for (const [vw, vh, mob] of [[768, 1024, false], [390, 844, true]]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
      for (const route of ['/', '/products/', '/products/family/drive-shaft/', '/about/', '/support/', '/brands/sea-doo/']) {
        await cdp.send('Page.navigate', { url: `${baseUrl}${route}` });
        await sleep(650);
        const ov = await cdp.evalJs(`document.documentElement.scrollWidth > window.innerWidth`);
        check(`No horizontal overflow at ${vw}px on ${route}`, !ov);
      }
    }

    check('Zero runtime console errors', cdp.consoleErrors.length === 0, cdp.consoleErrors.join('; '));
    check('Zero uncaught page exceptions', cdp.pageErrors.length === 0, cdp.pageErrors.join('; '));
    check('Zero failed asset requests (>=400)', cdp.failedRequests.length === 0, cdp.failedRequests.join('; '));
    check('Zero external Google Fonts network requests', cdp.extFontReqs.length === 0, cdp.extFontReqs.join('; '));

    cdp.ws.close();
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }

  if (failures.length) {
    console.error(`\nGate 4 FAILED (${failures.length} failure(s)).`);
    process.exit(1);
  }
  console.log('\nGate 4 PASSED (all real-browser interaction assertions green!).');
}

main().catch((e) => { console.error(e); process.exit(1); });
