import { DEFAULT_LANGUAGE, SITE_URL } from '../../site.config.mjs';

const prefix = (lang) => (lang === DEFAULT_LANGUAGE ? '' : `/${lang}`);

/**
 * `path` is a bundle path without the extension: 'index', 'log', 'start/what-is-okf', 'start/index'.
 * Pages are served as directories: /start/what-is-okf/ , and index pages as the directory itself: / and /start/ .
 */
export function pageUrl(lang, path) {
  const dir = path === 'index' ? '' : path.replace(/\/index$/, '');
  return `${prefix(lang)}/${dir}${dir === '' ? '' : '/'}`;
}

/** The Markdown source of a page, at the same path it has in the bundle. */
export function markdownUrl(lang, path) {
  return `${prefix(lang)}/${path}.md`;
}

export const absoluteUrl = (url) => new URL(url, SITE_URL).href;

/** Turns a link written in a bundle file into a site URL; returns null when the link is not a link into the bundle. */
export function bundleLinkToUrl(target, fromLang, fromPath) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//') || target.startsWith('#')) return null;
  const match = /^([^?#]*)([?#].*)?$/.exec(target);
  const [, rawPath, suffix = ''] = match;
  if (!rawPath.endsWith('.md')) return null;
  const base = rawPath.startsWith('/') ? '/' : `/${fromPath.replace(/[^/]*$/, '')}`;
  const resolved = new URL(rawPath, `http://bundle.invalid${base}`).pathname.slice(1);
  return pageUrl(fromLang, resolved.replace(/\.md$/, '')) + suffix;
}
