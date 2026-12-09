import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

if (!fs.existsSync(DIST)) {
  console.error('dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

const errors = [];
const warnings = [];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const textAssets = allFiles.filter((f) => /\.(html|css|js|mjs)$/i.test(f));

console.log(`=== P5 Gate 3: Static dist/ Audit (${htmlFiles.length} HTML routes) ===`);

// 1. Required root SEO/deployment files
for (const reqFile of ['robots.txt', 'sitemap-index.xml', '404.html', 'favicon.svg']) {
  if (!fs.existsSync(path.join(DIST, reqFile))) {
    errors.push(`Missing required root file in dist/: ${reqFile}`);
  }
}

// 2. Zero Google Fonts / legacy font references across ALL HTML/CSS/JS
for (const fp of textAssets) {
  const txt = fs.readFileSync(fp, 'utf8');
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com|Barlow Condensed|JetBrains Mono/i.test(txt)) {
    errors.push(`Forbidden font reference found in ${path.relative(DIST, fp)}`);
  }
}

function resolveDistPath(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return path.join(DIST, 'index.html');
  const direct = path.join(DIST, clean);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const asIndex = path.join(DIST, clean, 'index.html');
  if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) return asIndex;
  const asHtml = path.join(DIST, `${clean}.html`);
  if (fs.existsSync(asHtml) && fs.statSync(asHtml).isFile()) return asHtml;
  return null;
}

let checkedLinks = 0;
let checkedImgs = 0;
let checkedJsonLd = 0;
let redirectPages = 0;

for (const fp of htmlFiles) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const html = fs.readFileSync(fp, 'utf8');
  const isRedirect = /<meta\s+http-equiv=["']refresh["']/i.test(html);
  if (isRedirect) {
    redirectPages += 1;
    continue;
  }

  // Default Light theme check
  if (!/<html[^>]*data-theme=["']light["']/i.test(html)) {
    errors.push(`${rel}: missing data-theme="light" default on <html>`);
  }

  // Title & meta description & canonical
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) errors.push(`${rel}: missing or empty <title>`);
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i);
  if (!descMatch || !descMatch[1].trim()) errors.push(`${rel}: missing meta description`);
  if (!/<link\s+rel=["']canonical["']\s+href=["']https?:\/\/[^"']+["']/i.test(html)) {
    errors.push(`${rel}: missing canonical link`);
  }

  // Single H1 per route
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) {
    errors.push(`${rel}: expected exactly 1 <h1>, found ${h1Count}`);
  }

  // Valid JSON-LD blocks
  const jsonLdRe = /<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let jm;
  while ((jm = jsonLdRe.exec(html))) {
    checkedJsonLd += 1;
    try {
      JSON.parse(jm[1]);
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }

  // Check all <img> tags for src existence, alt, width, height
  const imgRe = /<img\b([^>]*)>/gi;
  let im;
  while ((im = imgRe.exec(html))) {
    checkedImgs += 1;
    const attrs = im[1];
    const srcM = attrs.match(/\bsrc=["']([^"']+)["']/i);
    if (srcM && srcM[1].startsWith('/')) {
      if (!resolveDistPath(srcM[1])) {
        errors.push(`${rel}: broken <img src="${srcM[1]}">`);
      }
    }
    if (!/\balt=/i.test(attrs)) errors.push(`${rel}: <img> missing alt attribute (${srcM?.[1] || ''})`);
    if (!/\bwidth=/i.test(attrs) || !/\bheight=/i.test(attrs)) {
      warnings.push(`${rel}: <img> missing explicit width/height (${srcM?.[1] || ''})`);
    }
  }

  // Check all internal href links (<a> and <link>)
  const hrefRe = /<(?:a|link)\b[^>]*\bhref=["'](\/[^"']*)["'][^>]*>/gi;
  let hm;
  while ((hm = hrefRe.exec(html))) {
    const href = hm[1];
    if (href.startsWith('//')) continue;
    checkedLinks += 1;
    if (!resolveDistPath(href)) {
      errors.push(`${rel}: dead internal href="${href}"`);
    }
  }
}

console.log(`  Routes audited:  ${htmlFiles.length} (${redirectPages} redirect stubs)`);
console.log(`  Internal links:  ${checkedLinks} verified`);
console.log(`  Images checked:  ${checkedImgs} verified`);
console.log(`  JSON-LD blocks:  ${checkedJsonLd} valid`);
console.log(`  Warnings:        ${warnings.length}`);
if (warnings.length) {
  warnings.slice(0, 10).forEach((w) => console.log(`  WARN  ${w}`));
}
if (errors.length) {
  console.error(`\nGate 3 FAILED with ${errors.length} error(s):`);
  errors.slice(0, 25).forEach((e) => console.error(`  ERR   ${e}`));
  process.exit(1);
}
console.log('\nGate 3 PASSED (0 errors).');
