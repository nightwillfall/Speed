import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hasOEM,
  isLegacySearch,
  isSupportedBrand,
  isVisibleProduct,
  matchesSearch,
  normalizeSearch,
  searchText,
} from '../src/lib/product-search.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('=== P5 Gate 1: Logic & Data Integrity Tests ===');

test('isSupportedBrand accepts Sea-Doo, Yamaha, Kawasaki and rejects unknown', () => {
  assert.equal(isSupportedBrand('Sea-Doo'), true);
  assert.equal(isSupportedBrand('Yamaha'), true);
  assert.equal(isSupportedBrand('Kawasaki'), true);
  assert.equal(isSupportedBrand('Honda'), false);
  assert.equal(isSupportedBrand(''), false);
});

test('hasOEM validates real alphanumeric OEM codes and rejects Chinese/blank strings', () => {
  assert.equal(hasOEM({ reference: '271002072' }), true);
  assert.equal(hasOEM({ reference: '6ET-17800-10' }), true);
  assert.equal(hasOEM({ reference: '' }), false);
  assert.equal(hasOEM({ reference: '传动轴' }), false);
  assert.equal(hasOEM({ reference: 'OEM-无编号' }), false);
  assert.equal(hasOEM({ reference: 'NoNumber' }), false);
});

test('normalizeSearch strips dashes/spaces and lowercases consistently', () => {
  assert.equal(normalizeSearch('6S5-W1783-20-00'), '6s5w17832000');
  assert.equal(normalizeSearch('  27100-2072  '), '271002072');
});

test('isLegacySearch and matchesSearch resolve legacy drive-shaft codes 1761/1923 to canonical', () => {
  for (const code of ['1761', '1923', '271001761', '271001923', '27100-1761']) {
    assert.equal(isLegacySearch(code), true, `Expected legacy match for ${code}`);
    assert.equal(matchesSearch('unrelated text', code, true), true);
    assert.equal(matchesSearch('unrelated text', code, false), false);
  }
  assert.equal(isLegacySearch('271002072'), false);
  assert.equal(matchesSearch('Sea-Doo Drive Shaft 271002072', '27100-2072', false), true);
});

test('products.generated.json has valid visible products, unique slugs, and valid references', () => {
  const products = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/products.generated.json'), 'utf8')
  );
  assert.ok(Array.isArray(products) && products.length > 100, 'Expected >100 products');
  const visible = products.filter(isVisibleProduct);
  assert.ok(visible.length >= 130, `Expected >=130 visible products, got ${visible.length}`);

  const slugs = new Set();
  for (const p of visible) {
    assert.ok(p.slug && typeof p.slug === 'string', 'Missing slug');
    assert.equal(slugs.has(p.slug), false, `Duplicate slug: ${p.slug}`);
    slugs.add(p.slug);
    assert.ok(p.name && p.name.trim().length > 0, `Empty name for ${p.slug}`);
    assert.ok(searchText(p).length > 0, `Empty searchText for ${p.slug}`);
    if (p.alibabaUrl) {
      assert.ok(p.alibabaUrl.startsWith('https://'), `Invalid Alibaba URL for ${p.slug}`);
    }
    if (p.image && p.image.startsWith('/')) {
      const fp = path.join(ROOT, 'public', p.image);
      assert.ok(fs.existsSync(fp), `Missing product image on disk: ${p.image}`);
    }
  }
});

test('image-manifest.json racing/hero/video assets all exist in public/', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/image-manifest.json'), 'utf8')
  );
  const checkUrl = (url, label) => {
    if (!url || typeof url !== 'string' || !url.startsWith('/')) return;
    const fp = path.join(ROOT, 'public', url);
    assert.ok(fs.existsSync(fp), `Missing manifest asset (${label}): ${url}`);
  };
  checkUrl(manifest.hero, 'hero');
  for (const [k, v] of Object.entries(manifest.racing || {})) {
    checkUrl(typeof v === 'string' ? v : v?.url, `racing.${k}`);
    if (k !== 'factory-logo-orange') {
      const thumbPath = path.join(ROOT, 'public/assets/racing/thumbs', `${k}.webp`);
      assert.ok(fs.existsSync(thumbPath), `Missing Act 3 thumbnail: ${thumbPath}`);
    }
  }
  for (const [k, v] of Object.entries(manifest.video || {})) {
    checkUrl(typeof v === 'string' ? v : v?.url, `video.${k}`);
  }
});

test('Self-hosted WOFF2 fonts exist in public/fonts/ (Librestile + Poppins)', () => {
  const required = [
    'public/fonts/librestile/librestile-ext-bold.woff2',
    'public/fonts/librestile/librestile-ext-bold-oblique.woff2',
    'public/fonts/poppins/poppins-400-latin.woff2',
    'public/fonts/poppins/poppins-500-latin.woff2',
    'public/fonts/poppins/poppins-600-latin.woff2',
    'public/fonts/poppins/poppins-700-latin.woff2',
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing self-hosted font: ${rel}`);
  }
});

if (process.exitCode) {
  console.error(`\nGate 1 FAILED.`);
  process.exit(1);
}
console.log(`\nGate 1 PASSED (${passed} tests).`);
