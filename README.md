# Speed PWC Parts — Official Website (`cool-3d-v3`)

Static B2B catalog and brand showcase for **Yuhuan Speed Technology Co., Ltd.** — precision personal watercraft (PWC) replacement hardware for Sea-Doo, Yamaha, and Kawasaki.

## Key Features
- **3-Act Interactive Homepage**:
  - **Act 1**: Full-width retouched `#33` race-craft hero with spacious headroom, trademark-matched `Speed PWC` display title with internal Apple Liquid Glass prismatic refraction (zero outer glow), and animated scroll prompt.
  - **Act 2**: Depth-layered anatomy map (`Parts > Rider > Speed > Ocean`) with 7 floating part pods, collision-free leader lines, hover orange expansion (`Specs · Select Size →`), and direct links to each family configurator.
  - **Act 3**: Brightened sunset POV video backdrop with 13 smoothly orbiting WebP racing thumbnails (`480×318` optimized).
  - **Responsive reading flow**: At 960px and below, the hero and anatomy follow normal page scrolling over a shared full-screen background. Seven part links form a readable two-column layout (one column in narrow containers) with visible spec counts, followed by factory information and the full-catalog CTA. Desktop retains the pinned anatomy map and leader lines. Phone contact actions share one bottom row with panels positioned above them.
- **Interactive Products Dial & 20-Family Catalog**:
  - Continuous 2-second auto-looping precision parts dial (pauses on hover/focus/drawer) with slide-out Quick Spec Drawer and 1-click OEM copy.
  - Full-catalog search (including legacy OEM code mapping `1761 / 1923 → 271002072`), brand/system filters, and interactive size/OEM configurators across **95 products in 20 families** and **178 static pages**.
  - Product photos come from the official `产品图片 整理版 20261216` set (multi-angle studio shots, `public/assets/products/`); all products are linked to every OEM number that cross-references them.
- **Light-First Dual Theme & Liquid Glass UI**:
  - Defaults to Light Mode with instant Dark Mode toggle persisted in `localStorage` (`speed-theme`).
  - Apple Liquid Glass floating navbar with spring-sliding active capsule (`Home / Products / About / Support`), auto-hide on scroll down, and translucent brand-orange Liquid Glass buttons with diagonal specular sweep and unclipped outer glow.
- **100% Self-Hosted Typography (Zero Google Fonts)**:
  - Display headings: `Librestile Extended Bold / Oblique` (SIL OFL v1.1, `public/fonts/librestile/`).
  - Body, navigation, UI labels & specs: `Poppins` 400–700 (SIL OFL, `public/fonts/poppins/`).
  - Homepage descriptions use 16–18px text, with a shared 16/24/32px spacing rhythm and 20–24px compact-screen gutters. The showroom prioritizes its heading and description before supporting proof.

## Commands

Run inside `d:\文档\speed\speed-test\cool-3d-v3`:

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start local Astro dev server (`http://localhost:4323`) |
| `npm run build` | Build production static site into `dist/` (191 routes + sitemap + robots.txt) |
| `npm run preview` | Preview built `dist/` locally (`http://localhost:4321`) |
| `npm run test:logic` | Run Gate 1 data & search logic unit tests |
| `npm run audit:dist` | Run Gate 3 static audit across all 191 HTML routes (SEO, single H1, JSON-LD, links, assets, 0 Google Fonts) |
| `npm run qa:interact` | Run Gate 4 real-browser Chrome multi-viewport interaction & geometry QA (`1440 / 1280 / 768 / 390`) |
| `npm run verify` | Run all 4 P5 quality gates sequentially (`test:logic` → `build` → `audit:dist` → `qa:interact`) |
| `npm run lighthouse` | Run Lighthouse Mobile Performance / Accessibility / Best Practices / SEO audit on key routes |

## Static Deployment (Cloudflare Pages / Vercel / Netlify)
- **Root directory**: `speed-test/cool-3d-v3` (or deploy `dist/` directly)
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Optional environment variable**: `SITE_URL` (defaults to `https://speed-pwc-parts.pages.dev` in `astro.config.mjs`)
- **`_redirects`**: Already included in `public/_redirects` for legacy SKU URL redirects on Cloudflare Pages / Netlify.
