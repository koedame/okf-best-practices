import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { bundleLinks } from './plugins/bundle-links.mjs';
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
    // The highlighter writes inline style attributes, which the Content-Security-Policy blocks.
    syntaxHighlight: false,
    processor: satteri({ mdastPlugins: [bundleLinks] }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
