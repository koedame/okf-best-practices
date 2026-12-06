import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleLinkToUrl } from '../src/lib/urls.js';

const BUNDLE_DIR = fileURLToPath(new URL('../../bundle/', import.meta.url));

/**
 * Rewrites links between bundle pages (`/start/what-is-okf.md`, `../index.md`) into the URLs those
 * pages have on the site. Which language and directory a link is relative to comes from the file being compiled.
 */
export const bundleLinks = ({ fileURL }) => {
  const rel = fileURL ? relative(BUNDLE_DIR, fileURLToPath(fileURL)) : '..';
  if (rel.startsWith('..')) return null;
  const [lang, ...rest] = rel.split(sep);
  const fromPath = rest.join('/');
  return {
    name: 'bundle-links',
    link(node, ctx) {
      const url = bundleLinkToUrl(node.url, lang, fromPath);
      if (url !== null) ctx.setField(node, 'url', url);
    },
  };
};
