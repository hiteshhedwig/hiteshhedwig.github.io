// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import rehypeDemoteH1 from './src/lib/rehype-demote-h1.mjs';

export default defineConfig({
  site: 'https://hitesh.one',
  integrations: [sitemap()],
  markdown: {
    rehypePlugins: [rehypeDemoteH1],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});