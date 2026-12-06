import { getCollection } from 'astro:content';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../site.config.mjs';
import { firstHeading, parseIndex } from './nav.js';
import { absoluteUrl, bundleLinkToUrl, markdownUrl, pageUrl } from './urls.js';
import { ui } from '../i18n.js';

// `astro build` runs from site/, and the bundle sits next to it.
const BUNDLE_DIR = resolve(process.cwd(), '../bundle');

export interface NavItem { text: string; url: string; children: NavItem[] }
export interface NavGroup { heading: string | null; items: NavItem[] }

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
  /** URL of the Markdown source of what is shown. */
  markdownUrl: string;
  /** URL of the page this one declares as canonical. */
  canonicalUrl: string;
  /** Languages that have a real (not fallback) page at this path. */
  translatedLangs: string[];
}

const sha256 = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
const sourceFile = (lang: string, path: string) => join(BUNDLE_DIR, lang, `${path}.md`);

let cache: Promise<{ pages: Page[]; entries: Map<string, any> }> | undefined;

async function load() {
  const entries = new Map<string, any>();
  for (const entry of await getCollection('bundle')) entries.set(entry.id, entry);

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
        type: entry.data.type, evidence: entry.data['x-okfbp-evidence'],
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
  const find = (path: string) => entries.get(`${lang}/${path}`) ?? entries.get(`${DEFAULT_LANGUAGE}/${path}`);
  const toItems = (indexPath: string, items: Array<{ text: string; target: string }>, depth: number): NavItem[] =>
    items.map(({ text, target }) => {
      const url = bundleLinkToUrl(target, lang, `${indexPath}`) ?? target;
      let children: NavItem[] = [];
      const childPath = target.endsWith('/index.md') ? target.replace(/^\//, '').replace(/\.md$/, '') : null;
      const child = childPath && depth < 2 ? find(childPath) : null;
      if (child) children = parseIndex(child.body ?? '').flatMap((g) => toItems(childPath!, g.items, depth + 1));
      return { text, url, children };
    });
  const root = find('index');
  return parseIndex(root?.body ?? '').map((g) => ({ heading: g.heading, items: toItems('index.md', g.items, 0) }));
}

export async function getLogPage(lang: string): Promise<Page | undefined> {
  return (await getPages()).find((p) => p.lang === lang && p.path === 'log');
}
