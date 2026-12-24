import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const DIST = resolve(import.meta.dirname, '../../dist');

/** Every built HTML page except the 404 page, as the URL path it is served at. */
export function builtPages() {
  const urls = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name === 'index.html') urls.push(`/${relative(DIST, dir).split(sep).join('/')}/`.replace('//', '/'));
    }
  };
  walk(DIST);
  return urls.sort();
}

const htmlOf = (url) => readFileSync(join(DIST, url, 'index.html'), 'utf8');
const ENGLISH = /^\/(?!(ja|zh-hans|es|ko)\/)/;

/** The first English section index (a page listing other pages with their badges), or null if there is none yet. */
export function sectionIndexPage() {
  return builtPages().find((url) => url !== '/' && ENGLISH.test(url) && htmlOf(url).includes('class="entry"')) ?? null;
}

/** The English article with the most text, to see how a long page reads. */
export function longestArticle() {
  const articles = builtPages().filter((url) => url !== '/' && ENGLISH.test(url) && !htmlOf(url).includes('class="entry"'));
  return articles.sort((a, b) => htmlOf(b).length - htmlOf(a).length)[0] ?? null;
}

const LANGUAGE_PREFIX = /^\/(ja|zh-hans|es|ko)\//;
const languageOf = (url) => LANGUAGE_PREFIX.exec(url)?.[1] ?? 'en';
const unescape = (value) => value.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** The page names a page shows in its sidebar, its breadcrumb and its previous and next links. */
function pageNames(source) {
  const html = source.replace(/<span lang="en">[^<]*<\/span>|<span class="hint">[^<]*<\/span>/g, '');
  const inside = (open, close) => html.slice(html.indexOf(open) + open.length).split(close)[0];
  const texts = (part, pattern) => [...part.matchAll(pattern)].map((m) => unescape(m[1].trim())).filter((text) => text !== '');
  const hasPart = (open) => html.includes(open);
  const sidebar = hasPart('id="site-nav"') ? inside('id="site-nav"', '</nav>') : '';
  const breadcrumb = hasPart('class="breadcrumb') ? inside('class="breadcrumb', '</nav>') : '';
  return [
    ...texts(sidebar, /<a\b[^>]*>([\s\S]*?)<\/a>/g).map((text) => ({ where: 'sidebar', text })),
    ...texts(breadcrumb, /<a\b[^>]*>([\s\S]*?)<\/a>/g).map((text) => ({ where: 'breadcrumb', text })),
    ...texts(html, /<span class="title">([\s\S]*?)<\/span>/g).map((text) => ({ where: 'previous and next', text })),
  ];
}

/**
 * What the built HTML of a page says about itself, read from the file without a browser: enough for the checks
 * that compare pages with each other and follow every link.
 */
export function pageFacts(url) {
  const html = htmlOf(url);
  // Attribute values may hold ">" (Astro escapes only quotes and ampersands), so values are matched up to the quote.
  return {
    url,
    title: unescape(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ''),
    description: unescape(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''),
    canonical: /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1],
    language: languageOf(url),
    // A page a language shows in English until it is translated; it is not indexed and repeats the English title.
    untranslated: /<meta name="robots" content="noindex"/.test(html),
    alternates: [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], new URL(m[2]).pathname]),
    names: pageNames(html),
    links: [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((m) => unescape(m[1])),
  };
}

/**
 * What a page is made of, as far as its look goes: its kind, its badges and the boxes in its body.
 * Two pages with the same features are drawn from the same parts.
 */
function features(url) {
  const html = htmlOf(url);
  const found = new Set();
  if (url === '/' || /^\/[a-z-]+\/$/.test(url) && LANGUAGE_PREFIX.test(url)) found.add('home');
  if (/\/log\/$/.test(url)) found.add('log');
  for (const [name, pattern] of [
    ['entries', /class="entry"/], ['table', /class="table-wrap"/], ['figure', /class="figure"/], ['notice', /class="notice"/],
    ['contents', /class="page-toc /], ['breadcrumb', /class="breadcrumb/], ['blockquote', /<blockquote/], ['footnotes', /data-footnotes/],
  ]) if (pattern.test(html)) found.add(name);
  for (const m of html.matchAll(/class="badge" data-variant="secondary">([^<]+)</g)) found.add(`type ${m[1]}`);
  for (const m of html.matchAll(/class="evidence" data-level="([a-z]+)"/g)) found.add(`evidence ${m[1]}`);
  for (const m of html.matchAll(/class="language-([\w-]+)/g)) found.add(`code ${m[1]}`);
  return found;
}

/**
 * The fewest pages that, together, show every feature any page of the same language has: the home page, the log,
 * an index, each page type and evidence level, tables, figures, notices, each highlighted code language. Checks that
 * look at the drawn page (accessibility in both themes) run on these, since other pages are built from the same parts.
 */
export function representativePages() {
  const byLanguage = new Map();
  for (const url of builtPages()) byLanguage.set(languageOf(url), [...(byLanguage.get(languageOf(url)) ?? []), url]);
  const chosen = [];
  for (const urls of byLanguage.values()) {
    const left = new Map(urls.map((url) => [url, features(url)]));
    const missing = new Set([...left.values()].flatMap((f) => [...f]));
    while (missing.size > 0) {
      // The page that shows the most features not yet covered; ties go to the first URL, so the choice is stable.
      let best = null;
      let bestCount = 0;
      for (const [url, f] of left) {
        const count = [...f].filter((x) => missing.has(x)).length;
        if (count > bestCount) [best, bestCount] = [url, count];
      }
      chosen.push(best);
      for (const x of left.get(best)) missing.delete(x);
      left.delete(best);
    }
  }
  return chosen.sort();
}

const LANGUAGE_PREFIXES = ['', '/ja', '/zh-hans', '/es', '/ko'];
export const LANGUAGE_ROOTS = LANGUAGE_PREFIXES.map((prefix) => `${prefix}/`);

const insidePart = (html, open, close) => (html.includes(open) ? html.slice(html.indexOf(open) + open.length).split(close)[0] : '');

/** The way a page gets the reader from one page to the next, read from its built HTML: the sidebar, the buttons and lists on the home page, the previous and next links. */
export function navigationOf(url) {
  const html = htmlOf(url);
  const sidebar = insidePart(html, 'id="site-nav"', '</nav>');
  const pager = insidePart(html, 'class="pager"', '</nav>');
  const sections = insidePart(html, 'id="sections-heading"', '</section>');
  const hrefs = (part) => [...part.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((m) => unescape(m[1]));
  return {
    startButton: /<a class="btn" data-size="lg" href="[^"]+"/.test(html),
    sectionGroups: (sections.match(/class="section-group"/g) ?? []).length,
    sectionLinks: hrefs(sections),
    sidebarLinks: hrefs(sidebar).filter((href) => href.startsWith('/')),
    sidebarEnglishOnly: [...sidebar.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter((m) => m[2].includes('class="hint"')).map((m) => unescape(/href="([^"]+)"/.exec(m[1])[1])),
    hasBreadcrumb: html.includes('class="breadcrumb'),
    pagerLinks: hrefs(pager),
    hasContentsButton: html.includes('popovertarget="site-nav"'),
  };
}
