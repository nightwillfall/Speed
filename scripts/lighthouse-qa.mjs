import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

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

function startServer() {
  const server = http.createServer((req, res) => {
    const raw = decodeURIComponent((req.url || '/').split('?')[0]);
    let fp = path.join(DIST, raw);
    if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
    if (!fs.existsSync(fp)) {
      const alt = path.join(DIST, raw, 'index.html');
      if (fs.existsSync(alt)) fp = alt;
    }
    if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': raw.startsWith('/_astro/') || raw.startsWith('/fonts/') || raw.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate',
    });
    fs.createReadStream(fp).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const ROUTES = ['/', '/products/', '/products/family/drive-shaft/', '/about/'];

async function main() {
  console.log('=== P6 Lighthouse Mobile Quality Audit ===');
  const server = await startServer();
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'speed-lh-'));
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const results = [];

  try {
    for (const route of ROUTES) {
      const slug = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replace(/\//g, '_');
      const outFile = path.join(outDir, `${slug}.json`);
      const url = `${baseUrl}${route}`;
      await execFileAsync(
        npxCmd,
        [
          '--yes',
          'lighthouse',
          url,
          '--preset=perf',
          '--only-categories=performance,accessibility,best-practices,seo',
          '--output=json',
          `--output-path=${outFile}`,
          '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
          '--quiet',
        ],
        {
          shell: process.platform === 'win32',
          env: {
            ...process.env,
            CHROME_PATH: process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          },
          maxBuffer: 10 * 1024 * 1024,
        }
      );

      const report = JSON.parse(fs.readFileSync(outFile, 'utf8'));
      const cats = report.categories;
      const audits = report.audits;
      const row = {
        route,
        perf: Math.round((cats.performance?.score || 0) * 100),
        a11y: Math.round((cats.accessibility?.score || 0) * 100),
        bp: Math.round((cats['best-practices']?.score || 0) * 100),
        seo: Math.round((cats.seo?.score || 0) * 100),
        lcp: audits['largest-contentful-paint']?.displayValue || '-',
        cls: audits['cumulative-layout-shift']?.displayValue || '-',
        tbt: audits['total-blocking-time']?.displayValue || '-',
        failedA11y: Object.values(audits)
          .filter((a) => a.score !== null && a.score < 1 && cats.accessibility?.auditRefs?.some((r) => r.id === a.id && r.weight > 0))
          .map((a) => a.id),
      };
      results.push(row);
      console.log(
        `  ${route.padEnd(30)} Perf=${String(row.perf).padStart(3)}  A11y=${String(row.a11y).padStart(3)}  BP=${String(row.bp).padStart(3)}  SEO=${String(row.seo).padStart(3)}  LCP=${row.lcp}  CLS=${row.cls}`
      );
      if (row.failedA11y.length) {
        console.log(`    A11y findings: ${row.failedA11y.join(', ')}`);
      }
    }
  } finally {
    server.close();
    try { fs.rmSync(outDir, { recursive: true, force: true }); } catch {}
  }

  const failing = results.filter((r) => r.perf < 90 || r.a11y < 95 || r.seo < 95);
  if (failing.length) {
    console.error('\nLighthouse thresholds not met on:', failing.map((f) => f.route).join(', '));
    process.exit(1);
  }
  console.log('\nP6 Lighthouse PASSED (Perf>=90, A11y>=95, SEO>=95 on all key routes).');
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
