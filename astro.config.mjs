import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import { legacyRedirects } from './src/data/legacy-redirects.mjs';

export default defineConfig({
  site: 'https://enfermerausa.com',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always'
  },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    drafts: true,
    shikiConfig: {
      theme: "github-dark",
    }
  },
  shikiConfig: {
    wrap: true,
    skipInline: false,
    drafts: true
  },
  integrations: [ sitemap({
    // Keep legacy redirect shells out of the sitemap, but keep real pages
    // that only map to themselves (e.g. /validar-enfermeria-en-usa/ → itself).
    // OJO: @astrojs/sitemap pasa a filter la URL COMPLETA
    // (https://enfermerausa.com/<slug>/), así que hay que comparar contra el
    // pathname. La versión anterior comparaba la URL completa contra `/<slug>`
    // y nunca coincidía: el filtro no excluía nada y las 226 shells legacy
    // entraban al sitemap.
    filter: (page) => {
      const pagePath = new URL(page).pathname.replace(/\/+$/, '');
      return !Object.entries(legacyRedirects).some(([slug, target]) => {
        // Excluir SOLO la URL legacy exacta (la shell de redirect).
        const slugPath = `/${slug}`;
        const targetPath = target.replace(/\/+$/, '');
        if (targetPath === slugPath) return false; // página real, no shell
        return pagePath === slugPath;
      });
    },
  }), mdx()],
});
