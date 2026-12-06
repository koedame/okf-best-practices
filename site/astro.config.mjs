import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { bundleLinks } from './plugins/bundle-links.mjs';
import { contentShape } from './plugins/content.mjs';
import { SITE_URL } from './site.config.mjs';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // The Content-Security-Policy does not allow inline styles, so stylesheets stay separate files.
    inlineStylesheets: 'never',
  },
  markdown: {
    // The built-in highlighter writes inline style attributes, which the Content-Security-Policy blocks.
    // Code is highlighted by contentShape with class names instead, and styled in global.css.
    syntaxHighlight: false,
    processor: satteri({ mdastPlugins: [bundleLinks], hastPlugins: [contentShape] }),
  },
  vite: {
    plugins: [tailwindcss()],
    // Small font subsets would otherwise be inlined as data: URLs, which font-src 'self' blocks.
    build: { assetsInlineLimit: 0 },
  },
});
