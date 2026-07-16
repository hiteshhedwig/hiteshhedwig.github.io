// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { journalMarkdown } from './src/lib/journal/markdown-config.mjs';

export default defineConfig({
  site: 'https://hitesh.one',
  integrations: [
    sitemap({
      // Internal design-review prototypes — never real public pages.
      filter: (page) => !page.includes('/design-lab/'),
    }),
  ],
  markdown: journalMarkdown,
  vite: {
    plugins: [tailwindcss()],
  },
});