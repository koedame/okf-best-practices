import type { APIRoute } from 'astro';
import { getPages } from '../lib/bundle';
import { LANGUAGES } from '../../site.config.mjs';
import { absoluteUrl, pageUrl } from '../lib/urls.js';
import { PURPOSES, purposePath } from '../lib/purposes';

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Pages that only show the English text under another language's address are left out.
export const GET: APIRoute = async () => {
  const pages = (await getPages()).filter((p) => !p.untranslated);
  const entries = pages.map((page) => {
    const alternates = page.translatedLangs
      .map((dir) => `<xhtml:link rel="alternate" hreflang="${LANGUAGES.find((l) => l.dir === dir)!.htmlLang}" href="${escapeXml(absoluteUrl(pageUrl(dir, page.path)))}"/>`)
      .join('');
    return `<url><loc>${escapeXml(absoluteUrl(page.url))}</loc>${alternates}</url>`;
  });
  // The by-purpose lists exist in every language, each with all its alternates.
  for (const purpose of PURPOSES) {
    const alternates = LANGUAGES.map((l) => `<xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${escapeXml(absoluteUrl(pageUrl(l.dir, purposePath(purpose))))}"/>`).join('');
    for (const l of LANGUAGES) entries.push(`<url><loc>${escapeXml(absoluteUrl(pageUrl(l.dir, purposePath(purpose))))}</loc>${alternates}</url>`);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
