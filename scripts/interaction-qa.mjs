import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { preview } from 'astro';
const server = await preview({ server: { host: '127.0.0.1', port: 4398 } });
const origin = 'http://127.0.0.1:' + server.port;
let browser;
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  const errors = [];
  for (const width of [1440, 390, 320, 768, 1280]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: width <= 768 ? 'reduce' : 'no-preference',
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    p.setDefaultTimeout(4500);
    p.on('pageerror', (e) => errors.push(e.message));
    const go = async (path) => {
      await p.goto(origin + path);
      await p.evaluate(() => document.fonts.ready);
    };
    const check = async (name) => {
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) errors.push([width, name, overflow]);
      if (process.env.SHOTS && [1440, 390].includes(width))
        await p.screenshot({
          path: process.env.SHOTS + '/' + name + width + '.jpg',
          quality: 90,
          fullPage: true,
        });
    };
    await go('/');
    await check('home');
    const center = () => p.locator('.cycling [data-pos="0"] strong').innerText();
    await p.waitForSelector('.cycling');
    assert.equal(await center(), 'Drive Shafts');
    if (width === 1440) {
      await p.mouse.move(2, 2);
      await p.locator('[data-next]').scrollIntoViewIfNeeded();
      await p.waitForSelector('.c1[data-pos="0"]');
      await p.click('[data-pause]');
      await p.waitForTimeout(2750);
      assert.equal(await center(), 'Wear Rings');
      await p.click('[data-prev]');
    }
    if (width === 390) {
      const box = await p.locator('.categories').boundingBox();
      await p.mouse.move(box.x + box.width * 0.65, box.y + 60);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * 0.26, box.y + 60, { steps: 6 });
      await p.mouse.up();
      assert.equal(await center(), 'Wear Rings');
      await p.click('[data-prev]');
    }
    for (let i = 0; i < 5; i++) await p.click('[data-next]');
    assert.equal(await center(), 'Drive Shafts');
    assert.equal(await p.locator('.categories .cat').count(), 5);
    if (width <= 960) {
      await p.click('.menu');
      await p.click('.theme');
    } else await p.click('.night');
    assert.equal(await p.getAttribute('html', 'data-theme'), 'dark');
    await p.fill('.find input', ' 1761 ');
    await p.press('.find input', 'Enter');
    await p.waitForSelector('.result');
    assert.equal(await p.getAttribute('html', 'data-theme'), 'dark');
    if (width <= 960) {
      await p.click('.menu');
      await p.click('.theme');
    } else await p.click('.night');
    await check('results');
    for (const id of ['271001761', '271001923', '1923', '1761']) {
      await p.fill('.qbox input', id);
      assert.equal(await p.locator('.result').count(), 1);
      assert.match(await p.getAttribute('.result a', 'href'), /oem=271002072$/);
    }
    await p.click('.result a');
    await p.waitForSelector('.specinfo dd');
    await check('spec');
    assert.match(await p.innerText('dl'), /457 mm/);
    await p.click('#copy');
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), '271002072');
    await p.click('.ctas button');
    assert.match(await p.inputValue('#quote textarea'), /271002072/);
    await p.fill('#quote textarea', 'Test only');
    assert.match(await p.locator('[data-wa]').first().getAttribute('href'), /Test%20only/);
    await p.keyboard.press('Escape');
    await p.click('#options');
    await p.fill('#choices input', 'zzzz111111');
    assert(await p.isDisabled('#copy'));
    assert(await p.isHidden('.ctas a'));
    assert(await p.isDisabled('.ctas button'));
    await p.click('#clear');
    await p.locator('#variants button').first().click();
    assert(!(await p.isDisabled('#copy')));
    await go('/products/?brand=Sea-Doo&q=6ET-17800-10');
    assert.equal(await p.locator('.result').count(), 0);
    await p.selectOption('select[aria-label=Brand]', 'Yamaha');
    assert.match(await p.locator('.result a').first().getAttribute('href'), /6ET-17800-10$/);
    await p.click('.hits button');
    assert.equal(await p.locator('.families-grid .cat').count(), 16);
    await p.click('.modes button:last-child');
    await p.click('[data-open-drawer]');
    await p.waitForSelector('[data-spec-drawer].is-open');
    await p.keyboard.press('Escape');
    for (const name of [
      'about',
      'support',
      'contact',
      'catalog',
      'brands/yamaha',
      'products/family/gear-unit-assy',
    ]) {
      await go('/' + name + '/');
      await check(name.replaceAll('/', '-'));
    }
    if (width === 1440) {
      await go('/products/?q=6et1780010');
      assert.match(await p.locator('.result a').first().getAttribute('href'), /6ET-17800-10$/);
      const rows = await p.locator('[data-items]').evaluate((el) => JSON.parse(el.dataset.items));
      for (const r of [rows.find((x) => !x.ref), rows.find((x) => x.ref === '271002194')]) {
        assert(r);
        await go('/products/family/' + r.slug + '/?id=' + encodeURIComponent(r.id));
        assert(!(await p.isDisabled('#copy')));
        if (!r.ref) assert.equal(await p.innerText('#copy'), 'Copy part name');
        if (!r.image) {
          assert(await p.isVisible('.missing'));
          assert(await p.isHidden('.studio button'));
        }
        const v = await p
          .locator('[data-variants]')
          .evaluate((el, id) => JSON.parse(el.dataset.variants).find((x) => x.id === id), r.id);
        assert.equal(
          await p.getAttribute('.ctas a', 'href'),
          v.alibabaUrl || 'https://yhspeed.en.alibaba.com/',
        );
      }
      await go('/products/family/drive-shaft/?oem=invalid');
      assert(await p.isDisabled('.ctas button'));
      await go('/');
      await p.fill('.find input', '271002072');
      await p.click('[aria-label="Next image"]');
      assert.equal(await p.inputValue('.find input'), '271002072');
      await p.click('[aria-label="Previous image"]');
      await p.press('.find input', 'Enter');
      await p.waitForSelector('.result');
      assert.match(await p.locator('.result a').first().getAttribute('href'), /271002072$/);
      await p.locator('.result a').first().click();
      await p.click('.back');
      await p.waitForSelector('.result');
      assert.equal(await p.inputValue('.qbox input'), '271002072');
    }
    for (const theme of ['light', 'dark']) {
      await p.evaluate((t) => window.__setSpeedTheme(t, true), theme);
      await go('/products/?q=271002072');
      await check('search-' + theme);
      await go('/products/family/drive-shaft/?oem=271002072');
      await check('selected-' + theme);
    }

    await p.close();
    console.log(width, 'passed');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.stop();
}
