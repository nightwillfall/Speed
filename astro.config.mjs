import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';

const site = process.env.SITE_URL || 'https://speed-pwc-parts.pages.dev';

export default defineConfig({
  site,
  output: 'static',
  integrations: [
    sitemap({
      filter: (url) => {
        if (url.endsWith('/_redirects')) return false;
        // /preview/* are noindex design previews, keep them out of the sitemap
        if (new URL(url).pathname.startsWith('/preview/')) return false;
        const products = JSON.parse(
          fs.readFileSync(new URL('./src/data/products.generated.json', import.meta.url), 'utf8')
        );
        return !products.some(
          (product) => product.redirectTo && new URL(url).pathname === `/products/${product.slug}/`
        );
      },
    }),
  ],
});
