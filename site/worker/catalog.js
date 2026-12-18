// The guide as the endpoint sees it: page metadata and skill files listed in /mcp-data/manifest.json, page text in
// /mcp-data/pages-<lang>.json. Both are written by `npm run build` (src/pages/mcp-data/). Asset paths are only ever
// fixed strings or values taken from the manifest, never text from a request.
import { DEFAULT_LANGUAGE, LANGUAGES, SITE_URL } from '../site.config.mjs';
import { echo } from './echo.js';

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.dir);
// The page types a bundle page may declare; tools/lib/diataxis.js holds the same list and a unit test keeps them equal.
export const TYPES = ['Overview', 'Concept', 'Practice', 'Pitfall', 'Comparison', 'Playbook', 'Reference', 'Policy'];

const MANIFEST_PATH = '/mcp-data/manifest.json';
const SAFE_PATH = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;

export class NotFound extends Error {}

// The files only change with a new deployment, which starts new isolates, so parsed values are kept for the life of
// the isolate. Only finished values are stored (never a promise), so no request waits on another request's I/O.
let catalogValue;
const pageTextValues = new Map();
const skillTextValues = new Map();

async function fetchAsset(env, path) {
  const response = await env.ASSETS.fetch(new Request(new URL(path, SITE_URL)));
  if (!response.ok) throw new Error(`static asset ${path} answered ${response.status}`);
  return response;
}

export async function loadCatalog(env) {
  if (catalogValue) return catalogValue;
  const manifest = await (await fetchAsset(env, MANIFEST_PATH)).json();
  if (manifest?.formatVersion !== 1) throw new Error('unexpected manifest format');

  const pages = manifest.pages.filter((p) => LANGUAGE_CODES.includes(p.lang) && SAFE_PATH.test(p.path));
  const pagesByKey = new Map(pages.map((p) => [`${p.lang}:${p.path}`, p]));
  const resources = [];
  const readers = new Map();

  for (const page of pages) {
    resources.push({
      uri: page.markdownUrl,
      name: `${page.lang}/${page.path}`,
      title: page.title,
      ...(page.description ? { description: page.description } : {}),
      mimeType: 'text/markdown',
      size: page.size,
    });
    readers.set(page.markdownUrl, { mimeType: 'text/markdown', read: () => pageText(env, page.lang, page.path) });
  }

  const skills = [];
  for (const skill of manifest.skills) {
    if (!SAFE_PATH.test(skill.name) || skill.name.includes('/')) continue;
    const files = skill.files.filter((f) => SAFE_PATH.test(f.path));
    const uriOf = (file) => `skill://${skill.name}/${file.path}`;
    for (const file of files) {
      const isRoot = file.path === 'SKILL.md';
      resources.push({
        uri: uriOf(file),
        name: isRoot ? skill.frontmatter.name : `${skill.name}/${file.path}`,
        ...(isRoot ? { description: skill.frontmatter.description } : {}),
        mimeType: file.mimeType,
        size: file.size,
      });
      readers.set(uriOf(file), { mimeType: file.mimeType, read: () => skillText(env, `/skills/${skill.name}/${file.path}`) });
    }
    skills.push({
      uri: `skill://${skill.name}/SKILL.md`,
      frontmatter: skill.frontmatter,
      resources: files.map((f) => ({ uri: uriOf(f), digest: `sha256:${f.sha256}`, size: f.size })),
    });
  }

  catalogValue = { pages, pagesByKey, resources, readers, skills };
  return catalogValue;
}

async function pageText(env, lang, path) {
  let texts = pageTextValues.get(lang);
  if (!texts) {
    // `lang` is always one of LANGUAGE_CODES here: callers check it first.
    texts = new Map(Object.entries(await (await fetchAsset(env, `/mcp-data/pages-${lang}.json`)).json()));
    pageTextValues.set(lang, texts);
  }
  const text = texts.get(path);
  if (typeof text !== 'string') throw new Error(`no text for ${lang}/${path}`);
  return text;
}

async function skillText(env, assetPath) {
  if (!skillTextValues.has(assetPath)) skillTextValues.set(assetPath, await (await fetchAsset(env, assetPath)).text());
  return skillTextValues.get(assetPath);
}

export async function readResource(env, uri) {
  const { readers } = await loadCatalog(env);
  const reader = readers.get(uri);
  if (!reader) throw new NotFound(`Resource not found: ${echo(uri)}`);
  return { uri, mimeType: reader.mimeType, text: await reader.read() };
}

/* Tools */

const pageSummary = (p) => ({
  lang: p.lang,
  path: p.path,
  title: p.title,
  description: p.description ?? '',
  ...(p.type ? { type: p.type } : {}),
  tags: p.tags ?? [],
  ...(p.stale ? { stale: true } : {}),
  url: p.url,
  markdownUrl: p.markdownUrl,
});

const PAGE_SUMMARY_SCHEMA = {
  type: 'object',
  properties: {
    lang: { type: 'string' },
    path: { type: 'string', description: 'Bundle path without .md; pass it to get_page.' },
    title: { type: 'string' },
    description: { type: 'string' },
    type: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' } },
    stale: { type: 'boolean', description: 'Present on a translation whose English page changed after the translation was written.' },
    url: { type: 'string', description: 'The page on the website.' },
    markdownUrl: { type: 'string', description: 'The Markdown source of the page.' },
  },
  required: ['lang', 'path', 'title', 'description', 'tags', 'url', 'markdownUrl'],
};

const LANG_ARG = { type: 'string', enum: LANGUAGE_CODES, description: `Language of the pages. Defaults to "${DEFAULT_LANGUAGE}".` };
const TYPE_ARG = { type: 'string', enum: TYPES, description: 'Only pages of this type.' };
const TAG_ARG = { type: 'string', minLength: 1, maxLength: 64, description: 'Only pages with this tag.' };
const ANNOTATIONS = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS = [
  {
    name: 'search',
    title: 'Search the guide',
    description:
      'Full-text search over the OKF Best Practices guide in one language: titles, descriptions, tags and page text. ' +
      'Use it when you know the topic but not the page. To browse a section, a type or a tag, use list_pages; to read a result, pass its path to get_page. ' +
      'Returns the best matches first, each with a snippet, and never more than limit. A page matches when it has any word of the query; ' +
      'a page with every word ranks higher, and a match in the title, description or tags counts more than one in the text. ' +
      'Matching ignores case and looks inside words, so "link" finds "links" but "links" does not find "link". ' +
      'When nothing matches, the result is an empty list, not an error.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1, maxLength: 200, description: 'Words to look for.' },
        lang: LANG_ARG,
        type: TYPE_ARG,
        tag: TAG_ARG,
        limit: { type: 'integer', minimum: 1, maximum: 25, description: 'Most results to return. Defaults to 10.' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: { results: { type: 'array', items: { ...PAGE_SUMMARY_SCHEMA, properties: { ...PAGE_SUMMARY_SCHEMA.properties, snippet: { type: 'string' } } } } },
      required: ['results'],
    },
    annotations: ANNOTATIONS,
  },
  {
    name: 'get_page',
    title: 'Read a page',
    description:
      'Returns the full text of one page of the guide as Markdown, with its YAML frontmatter. ' +
      'Use it to read a page that search or list_pages found (those return a summary of each page, not its text): pass that path, such as "start/what-is-okf". ' +
      'A path or URL that starts with a language code, such as "ja/start/what-is-okf", selects that language unless lang is given. ' +
      'A path with no page is a tool error. A page with no translation in the requested language is also a tool error, which says that the English page exists; ' +
      'nothing falls back to English on its own. ' +
      'When a translation is older than its English page, a notice with a link to the English page comes before the text.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 300, description: 'Bundle path, with or without a leading slash and .md, or the page URL.' },
        lang: LANG_ARG,
      },
      required: ['path'],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: 'list_pages',
    title: 'List pages',
    description:
      'Lists the pages of the guide in one language: the bundle path, title, description, type and tags of each, without the page text. ' +
      'Use it to browse the guide or to see everything in a section, of a type or with a tag. To find pages on a topic, use search; to read a page, pass its path to get_page. ' +
      'Filters combine: a page has to match every one that is given. The section filter takes a directory of the bundle, such as "start". ' +
      'Returns every match in one response, sorted by path, with no paging; without a filter that is the whole guide, more than a hundred pages. ' +
      'When nothing matches, the result is an empty list, not an error.',
    inputSchema: {
      type: 'object',
      properties: {
        lang: LANG_ARG,
        type: TYPE_ARG,
        tag: TAG_ARG,
        section: { type: 'string', minLength: 1, maxLength: 100, pattern: '^[a-z0-9][a-z0-9-]*(/[a-z0-9][a-z0-9-]*)*$', description: 'Only pages under this directory.' },
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: { pages: { type: 'array', items: PAGE_SUMMARY_SCHEMA } },
      required: ['pages'],
    },
    annotations: ANNOTATIONS,
  },
];

export class ToolInputError extends Error {}

/** Checks arguments against the small subset of JSON Schema the tool definitions above use. */
export function validateArguments(schema, args) {
  if (args === undefined) args = {};
  if (typeof args !== 'object' || args === null || Array.isArray(args)) throw new ToolInputError('arguments must be an object');
  for (const key of Object.keys(args)) {
    if (!Object.hasOwn(schema.properties, key)) throw new ToolInputError(`unknown argument "${key}"`);
  }
  for (const key of schema.required ?? []) {
    if (!Object.hasOwn(args, key)) throw new ToolInputError(`"${key}" is required`);
  }
  for (const [key, value] of Object.entries(args)) {
    const rule = schema.properties[key];
    if (rule.type === 'string') {
      if (typeof value !== 'string') throw new ToolInputError(`"${key}" must be a string`);
      const length = [...value].length;
      if (length < (rule.minLength ?? 0) || length > (rule.maxLength ?? Infinity)) {
        throw new ToolInputError(`"${key}" must be ${rule.minLength ?? 0} to ${rule.maxLength} characters long`);
      }
      if (rule.enum && !rule.enum.includes(value)) throw new ToolInputError(`"${key}" must be one of: ${rule.enum.join(', ')}`);
      if (rule.pattern && !new RegExp(rule.pattern).test(value)) throw new ToolInputError(`"${key}" has an unexpected form`);
    } else if (rule.type === 'integer') {
      if (!Number.isInteger(value) || value < rule.minimum || value > rule.maximum) {
        throw new ToolInputError(`"${key}" must be a whole number from ${rule.minimum} to ${rule.maximum}`);
      }
    }
  }
  return args;
}

const stripFrontmatter = (text) => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const fold = (text) => text.normalize('NFKC').toLowerCase();

function count(haystack, needle) {
  let n = 0;
  for (let at = haystack.indexOf(needle); at !== -1 && n < 5; at = haystack.indexOf(needle, at + needle.length)) n++;
  return n;
}

function snippetOf(body, terms) {
  const plain = body.replace(/\s+/g, ' ').trim();
  const lower = fold(plain);
  const at = Math.min(...terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0), Infinity);
  if (at === Infinity) return plain.slice(0, 160);
  const start = Math.max(0, at - 60);
  return `${start > 0 ? '…' : ''}${plain.slice(start, start + 160)}${start + 160 < plain.length ? '…' : ''}`;
}

const filterPages = (pages, { lang, type, tag, section }) =>
  pages.filter(
    (p) =>
      p.lang === lang &&
      (!type || p.type === type) &&
      (!tag || (p.tags ?? []).includes(tag)) &&
      (!section || p.path.startsWith(`${section}/`)),
  );

const listText = (items) =>
  items.length === 0
    ? 'No pages matched.'
    : items
        .map((p, i) => `${i + 1}. ${p.title}${p.type ? ` (${p.type})` : ''}${p.stale ? ' [translation behind the English page]' : ''}: path "${p.path}", ${p.markdownUrl}${p.description ? `\n   ${p.description}` : ''}${p.snippet ? `\n   ${p.snippet}` : ''}`)
        .join('\n');

const toolError = (text) => ({ content: [{ type: 'text', text }], isError: true });

export async function callTool(env, name, rawArgs) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return null;
  let args;
  try {
    args = validateArguments(tool.inputSchema, rawArgs);
  } catch (error) {
    if (error instanceof ToolInputError) return toolError(`Invalid arguments for ${name}: ${error.message}.`);
    throw error;
  }
  const catalog = await loadCatalog(env);
  const lang = args.lang ?? DEFAULT_LANGUAGE;

  if (name === 'list_pages') {
    const pages = filterPages(catalog.pages, { ...args, lang }).sort((a, b) => a.path.localeCompare(b.path)).map(pageSummary);
    return { content: [{ type: 'text', text: listText(pages) }], structuredContent: { pages } };
  }

  if (name === 'search') {
    const terms = [...new Set(fold(args.query).split(/\s+/).filter(Boolean))];
    if (terms.length === 0) return toolError('Invalid arguments for search: "query" must contain a word to look for.');
    const scored = [];
    for (const page of filterPages(catalog.pages, { ...args, lang })) {
      const body = stripFrontmatter(await pageText(env, lang, page.path));
      const fields = { title: fold(page.title ?? ''), description: fold(page.description ?? ''), tags: fold((page.tags ?? []).join(' ')), body: fold(body) };
      let score = 0;
      let matched = 0;
      for (const term of terms) {
        const s = 5 * count(fields.title, term) + 3 * count(fields.description, term) + 3 * count(fields.tags, term) + count(fields.body, term);
        if (s > 0) matched++;
        score += s;
      }
      if (score > 0) scored.push({ page, score: score + (matched === terms.length ? 10 : 0), body });
    }
    scored.sort((a, b) => b.score - a.score || a.page.path.localeCompare(b.page.path));
    const results = scored.slice(0, args.limit ?? 10).map(({ page, body }) => ({ ...pageSummary(page), snippet: snippetOf(body, terms) }));
    return { content: [{ type: 'text', text: listText(results) }], structuredContent: { results } };
  }

  // get_page
  let path = args.path.trim();
  let pathLang;
  if (path.startsWith(SITE_URL)) path = path.slice(SITE_URL.length);
  path = path.replace(/^\/+/, '').replace(/\.md$/, '').replace(/\/+$/, '');
  const first = path.split('/')[0];
  if (first !== DEFAULT_LANGUAGE && LANGUAGE_CODES.includes(first)) {
    pathLang = first;
    path = path.slice(first.length + 1);
  }
  if (path === '') path = 'index';
  const pageLang = args.lang ?? pathLang ?? DEFAULT_LANGUAGE;
  const page = catalog.pagesByKey.get(`${pageLang}:${path}`);
  if (!page) {
    const english = pageLang !== DEFAULT_LANGUAGE && catalog.pagesByKey.get(`${DEFAULT_LANGUAGE}:${path}`);
    return toolError(
      english
        ? `There is no ${pageLang} version of "${echo(path)}" yet. The English page is available with lang "${DEFAULT_LANGUAGE}".`
        : `No page "${echo(path)}" in ${pageLang}. Find pages with search or list_pages.`,
    );
  }
  const content = [{ type: 'text', text: await pageText(env, page.lang, page.path) }];
  if (page.stale) {
    const english = catalog.pagesByKey.get(`${DEFAULT_LANGUAGE}:${page.path}`);
    content.unshift({ type: 'text', text: `Notice: the English page changed after this translation was written, so this text may be out of date. Read the current English page: ${english?.markdownUrl ?? SITE_URL}` });
  }
  return { content };
}
