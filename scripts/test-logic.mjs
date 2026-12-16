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
  assert.ok(Array.isArray(products) && products.length > 100, 'Expected >100 records (incl. 301 stubs)');
  const visible = products.filter(isVisibleProduct);
  assert.ok(visible.length >= 90, `Expected >=90 visible products, got ${visible.length}`);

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
    for (const img of p.images || []) {
      if (typeof img === 'string' && img.startsWith('/')) {
        assert.ok(fs.existsSync(path.join(ROOT, 'public', img)), `Missing product image on disk: ${img} (${p.slug})`);
      }
    }
  }

  // 同一产品的多个 OEM 必须并到一张卡：任何产品的别名不得再是另一张可见卡片的主号
  const aliasOwner = new Map();
  for (const p of visible) {
    for (const alias of [...(p.referenceNumbers || []), ...(p.legacyReferences || [])]) {
      const key = normalizeSearch(alias);
      if (key.length >= 6) aliasOwner.set(key, p.slug);
    }
  }
  for (const p of visible) {
    const key = normalizeSearch(p.reference);
    const owner = aliasOwner.get(key);
    if (key.length >= 6 && owner && owner !== p.slug) {
      assert.fail(`OEM ${p.reference} is an alias of ${owner} but is also its own card (${p.slug}) — same product split across cards`);
    }
  }
});

test('known same-product OEM groups stay merged on a single card', () => {
  const products = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src/data/products.generated.json'), 'utf8')
  );
  const visible = products.filter(isVisibleProduct);
  const byRef = (ref) => visible.find((p) => p.reference === ref);

  const whiteRing = byRef('277001741');
  assert.ok(whiteRing, 'White composite wear ring card missing');
  assert.ok(
    (whiteRing.referenceNumbers || []).includes('277002318'),
    '277002318 must be an alias of the 277001741 white wear ring'
  );

  const mount = byRef('67X-44517-10-00');
  assert.ok(mount, 'Yamaha engine mount card missing');
  for (const rev of ['67X-44517-10-5B', '67X-44517-10-8P', '67X-44517-10-94']) {
    assert.ok((mount.referenceNumbers || []).includes(rev), `${rev} must merge into the 67X-44517-10 mount card`);
  }

  // 叶轮与叶轮轴必须是两条独立产品
  const impeller = byRef('6S5-R1321-04-00');
  const shaft = byRef('267000388');
  assert.ok(impeller, 'Impeller card missing');
  assert.ok(shaft, 'Impeller shaft card missing');
  assert.notEqual(impeller.slug, shaft.slug, 'Impeller and impeller shaft must not be the same record');

  // 归档补充的别名
  const blue = byRef('267000419');
  for (const a of ['267000021', '267000104', '271001236']) {
    assert.ok((blue.referenceNumbers || []).includes(a), `${a} alias missing on the 267000419 blue wear ring`);
  }
  const throttle = byRef('6ET-13750-01');
  for (const a of ['6ET-13750-00', '6S5-13750-00', '6S5-13750-10']) {
    assert.ok((throttle.referenceNumbers || []).includes(a), `${a} alias missing on the throttle body`);
  }
  const shaft2212 = byRef('271002212');
  assert.ok((shaft2212.referenceNumbers || []).includes('271002142'), '271002142 alias missing on drive shaft 271002212');

  // 由产品图片整理版补充上架的 14 个产品
  for (const ref of [
    '271002113', '296000455', '295100889', '295100747', '292002113', '295100858', '277002052',
    '295100494', '291004813', '250000709', '250000625', '269502271', '264000145', '291005083',
  ]) {
    assert.ok(byRef(ref), `archive product ${ref} is missing`);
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
