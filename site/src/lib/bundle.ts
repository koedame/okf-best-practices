import { getCollection } from 'astro:content';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../site.config.mjs';
import { firstHeading, parseIndex } from './nav.js';
import { mergeNav } from './merge-nav.js';
import { absoluteUrl, bundleLinkToPath, bundleLinkToUrl, markdownUrl, pageUrl } from './urls.js';
import { ui } from '../i18n.js';
import { isPublishable } from './publishable.js';

// `astro build` runs from site/, and the bundle sits next to it.
const BUNDLE_DIR = resolve(process.cwd(), '../bundle');

/** `text` is the short name for lists of pages (`x-okfbp-nav-title`, else the link text); `title` is the link text as written in the index. */
export interface NavItem { text: string; title: string; url: string; path: string | null; description?: string; children: NavItem[]; englishOnly?: boolean }
export interface NavGroup { heading: string | null; items: NavItem[]; headingEnglish?: boolean }

export interface Page {
  lang: string;
  /** Bundle path without extension: 'index', 'start/what-is-okf'. */
  path: string;
  url: string;
  /** Rendered entry: the translation if there is one, otherwise the English original. */
  entry: any;
  /** Language the shown text is in. */
  contentLang: string;
  untranslated: boolean;
  stale: boolean;
  title: string;
  /** The title without the site name, for links. */
  shortTitle: string;
  description: string;
  type?: string;
  evidence?: string;
  /** OKF version the page was written against (`x-okfbp-okf-version`). */
  okfVersion?: string;
  /** Day the shown file was last changed, from git (YYYY-MM-DD); null when the history is not available. */
  updated: string | null;
  published: string | null;
  /** URL of the Markdown source of what is shown. */
  markdownUrl: string;
  /** URL of the page this one declares as canonical. */
  canonicalUrl: string;
  /** Languages that have a real (not fallback) page at this path. */
  translatedLangs: string[];
}

// A shallow clone knows only its newest commit, which would give every page the same date.
// Then no date is shown rather than a wrong one.
const gitHistory = (() => {
  try {
    return execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'false';
  } catch {
    return false;
  }
})();

const changed = new Map<string, string | null>();
function lastChanged(file: string): string | null {
  if (!gitHistory) return null;
  if (!changed.has(file)) {
    let day: string | null = null;
    try {
      day = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim() || null;
    } catch { /* not in the history: no date */ }
    changed.set(file, day);
  }
  return changed.get(file)!;
}

const added = new Map<string, string | null>();
function firstCommitted(file: string): string | null {
  if (!gitHistory) return null;
  if (!added.has(file)) {
    let day: string | null = null;
    try {
      day = execFileSync('git', ['log', '--diff-filter=A', '--format=%cs', '--', file], { encoding: 'utf8' }).trim().split('\n').at(-1) || null;
    } catch { /* not in the history: no date */ }
    added.set(file, day);
  }
  return added.get(file)!;
}

const sha256 = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
const sourceFile = (lang: string, path: string) => join(BUNDLE_DIR, lang, `${path}.md`);

let cache: Promise<{ pages: Page[]; entries: Map<string, any> }> | undefined;

async function load() {
  const entries = new Map<string, any>();
  for (const entry of await getCollection('bundle')) {
    // A file without frontmatter is not a concept (OKF v0.3 §3.2), so it gets no page, sitemap entry, Markdown copy or MCP data.
    const lang = entry.id.split('/')[0];
    const path = entry.id.slice(lang.length + 1);
    if (!isPublishable(`${path}.md`, readFileSync(sourceFile(lang, path), 'utf8'))) {
      console.log(`[bundle] not published, no frontmatter: ${lang}/${path}.md`);
      continue;
    }
    entries.set(entry.id, entry);
  }

  const pathsOf = (lang: string) =>
    [...entries.keys()].filter((id) => id.startsWith(`${lang}/`)).map((id) => id.slice(lang.length + 1));
  const englishPaths = pathsOf(DEFAULT_LANGUAGE);

  const siteName = (lang: string) =>
    (entries.get(`${lang}/index`) ?? entries.get(`${DEFAULT_LANGUAGE}/index`)).data.title as string;

  const pages: Page[] = [];
  for (const { dir: lang } of LANGUAGES) {
    const paths = new Set([...englishPaths, ...pathsOf(lang)]);
    for (const path of paths) {
      const own = entries.get(`${lang}/${path}`);
      const source = entries.get(`${DEFAULT_LANGUAGE}/${path}`);
      const entry = own ?? source;
      const untranslated = !own;
      const contentLang = untranslated ? DEFAULT_LANGUAGE : lang;
      const stale =
        !!own && lang !== DEFAULT_LANGUAGE && !!source &&
        // Files without frontmatter (log.md) cannot record which English version they follow; no notice for them.
        typeof own.data['x-okfbp-source-sha256'] === 'string' &&
        own.data['x-okfbp-source-sha256'] !== sha256(sourceFile(DEFAULT_LANGUAGE, path));

      const name = siteName(lang);
      const isRoot = path === 'index';
      const baseTitle = entry.data.title ?? firstHeading(entry.body ?? '') ?? path;
      // A fallback page repeats the English title, so the site name (which is in the page's own language) keeps it distinct.
      const title = isRoot && !untranslated ? baseTitle : `${baseTitle} · ${name}`;
      const baseDescription = entry.data.description ?? `${baseTitle} · ${siteName(contentLang)}`;
      const description = untranslated ? `${ui(lang).untranslatedDescription} ${baseDescription}` : baseDescription;

      pages.push({
        lang, path, url: pageUrl(lang, path), entry, contentLang, untranslated, stale, title, shortTitle: baseTitle, description,
        type: entry.data.type, evidence: entry.data['x-okfbp-evidence'], okfVersion: entry.data['x-okfbp-okf-version'],
        updated: lastChanged(sourceFile(contentLang, path)),
        published: firstCommitted(sourceFile(contentLang, path)),
        markdownUrl: markdownUrl(contentLang, path),
        canonicalUrl: absoluteUrl(pageUrl(untranslated ? DEFAULT_LANGUAGE : lang, path)),
        translatedLangs: [],
      });
    }
  }
  for (const page of pages) {
    page.translatedLangs = pages.filter((p) => p.path === page.path && !p.untranslated).map((p) => p.lang);
  }
  return { pages, entries };
}

const model = () => (cache ??= load());

export async function getPages(): Promise<Page[]> {
  return (await model()).pages;
}

/** The pages written in their own language (no fallbacks), the ones that have a Markdown source. */
export async function getSourcePages(): Promise<Array<{ lang: string; path: string; file: string; entry: any }>> {
  const { entries } = await model();
  return [...entries.values()].map((entry) => {
    const lang = entry.id.split('/')[0];
    const path = entry.id.slice(lang.length + 1);
    return { lang, path, file: sourceFile(lang, path), entry };
  });
}

/** Table of contents of a language, read from its root index.md (and the index.md files that one links to). */
export async function getNav(lang: string): Promise<NavGroup[]> {
  const { entries } = await model();
  const own = (path: string) => entries.get(`${lang}/${path}`) ?? entries.get(`${DEFAULT_LANGUAGE}/${path}`);
  const english = (path: string) => entries.get(`${DEFAULT_LANGUAGE}/${path}`);
  const from = (indexOf: (path: string) => any): NavGroup[] => {
    const toItems = (indexPath: string, items: Array<{ text: string; target: string; description?: string }>, depth: number): NavItem[] =>
      items.map(({ text, target, description }) => {
        const url = bundleLinkToUrl(target, lang, `${indexPath}`) ?? target;
        let children: NavItem[] = [];
        const childPath = target.endsWith('/index.md') ? target.replace(/^\//, '').replace(/\.md$/, '') : null;
        const child = childPath && depth < 2 ? indexOf(childPath) : null;
        if (child) children = parseIndex(child.body ?? '').flatMap((g) => toItems(childPath!, g.items, depth + 1));
        return { text: navTitleOf(target, indexPath) ?? text, title: text, url, path: bundleLinkToPath(target, indexPath), description, children };
      });
    const navTitleOf = (target: string, indexPath: string): string | undefined => {
      const path = bundleLinkToPath(target, indexPath);
      const name = path === null ? undefined : own(path)?.data['x-okfbp-nav-title'];
      return typeof name === 'string' && name.trim() !== '' ? name.trim() : undefined;
    };
    return parseIndex(indexOf('index')?.body ?? '').map((g) => ({ heading: g.heading, items: toItems('index.md', g.items, 0) }));
  };

  const groups = from(own);
  if (lang === DEFAULT_LANGUAGE) return groups;
  return mergeNav(groups, from(english), (path) => path === null || entries.has(`${lang}/${path}`));
}

export interface PageContext {
  /** The section (a top-level nav entry with pages under it) this page is, or belongs to. */
  section?: NavItem;
  previous?: NavItem;
  next?: NavItem;
}

/** Where a page sits in the reading order of its language's table of contents. */
export async function getPageContext(lang: string, url: string): Promise<PageContext> {
  const nav = await getNav(lang);
  const order: NavItem[] = [];
  const add = (item: NavItem) => {
    if (!order.some((o) => o.url === item.url)) order.push(item);
    item.children.forEach(add);
  };
  nav.forEach((group) => group.items.forEach(add));
  const section = nav.flatMap((g) => g.items).find((item) => item.url === url || item.children.some((c) => c.url === url));
  const at = order.findIndex((item) => item.url === url);
  return {
    section: section && section.children.length > 0 ? section : undefined,
    previous: at > 0 ? order[at - 1] : undefined,
    next: at >= 0 && at < order.length - 1 ? order[at + 1] : undefined,
  };
}

/** The page at a bundle path in a language (a translation or the English fallback), if the bundle has one. */
export async function getPage(lang: string, path: string): Promise<Page | undefined> {
  return (await getPages()).find((p) => p.lang === lang && p.path === path);
}
