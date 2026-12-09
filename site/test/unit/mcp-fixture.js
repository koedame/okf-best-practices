// A small stand-in for the files `npm run build` writes for the MCP endpoint, served by a fake ASSETS binding.
import { createHash } from 'node:crypto';

export const ORIGIN = 'https://okf-best-practices.koeda.me';

const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const size = (text) => Buffer.byteLength(text, 'utf8');

const PAGES = {
  en: {
    index: '---\nokf_version: "0.3"\ntitle: OKF Best Practices\ndescription: Field-tested practices.\n---\n# OKF Best Practices\n',
    'start/what-is-okf':
      '---\ntype: Overview\ntitle: What is OKF?\ndescription: A short introduction to the Open Knowledge Format.\ntags: [okf, introduction]\n---\n# What is OKF?\n\nA bundle is a directory of Markdown files.\n',
    'links/links-are-not-dependencies':
      '---\ntype: Practice\ntitle: Links are not dependencies\ndescription: Keep navigation links apart from what a page relies on.\ntags: [links]\nx-okfbp-evidence: measured\n---\n# Links are not dependencies\n\nA link says where to read next. A dependency says what must stay true.\n',
  },
  ja: {
    'start/what-is-okf':
      '---\ntype: Overview\ntitle: OKF とは\ndescription: Open Knowledge Format の短い紹介。\ntags: [okf]\nx-okfbp-translation-of: /start/what-is-okf.md\n---\n# OKF とは\n\nバンドルは Markdown ファイルのディレクトリです。\n',
  },
};

export const SKILL_MD =
  '---\nname: okf-best-practices\ndescription: Create, fix and check OKF bundles.\nlicense: Apache-2.0\n---\n# OKF best practices\n\nRead [the checks](references/checks.md).\n';
export const SKILL_REFERENCE = '# Checks\n\nRun the checker before you publish.\n';

const LANGUAGES = ['en', 'ja', 'zh-hans', 'es', 'ko'];

const prefix = (lang) => (lang === 'en' ? '' : `/${lang}`);
const htmlPath = (lang, path) =>
  `${prefix(lang)}/${path === 'index' ? '' : path.endsWith('/index') ? path.slice(0, -'index'.length) : `${path}/`}`;

export function buildFixture() {
  const pages = [];
  for (const [lang, byPath] of Object.entries(PAGES)) {
    for (const [path, text] of Object.entries(byPath)) {
      const fm = text.split('---\n')[1];
      const field = (key) => fm.match(new RegExp(`^${key}: (.*)$`, 'm'))?.[1];
      const tags = field('tags')?.replace(/[[\]]/g, '').split(',').map((t) => t.trim()) ?? [];
      pages.push({
        lang,
        path,
        title: field('title'),
        description: field('description'),
        ...(field('type') ? { type: field('type') } : {}),
        tags,
        ...(lang === 'ja' && path === 'start/what-is-okf' ? { stale: true } : {}),
        url: `${ORIGIN}${htmlPath(lang, path)}`,
        markdownUrl: `${ORIGIN}${prefix(lang)}/${path}.md`,
        size: size(text),
        sha256: sha256(text),
      });
    }
  }
  const manifest = {
    formatVersion: 1,
    site: ORIGIN,
    defaultLanguage: 'en',
    languages: LANGUAGES,
    pages,
    skills: [
      {
        name: 'okf-best-practices',
        frontmatter: { name: 'okf-best-practices', description: 'Create, fix and check OKF bundles.', license: 'Apache-2.0' },
        files: [
          { path: 'SKILL.md', mimeType: 'text/markdown', size: size(SKILL_MD), sha256: sha256(SKILL_MD) },
          { path: 'references/checks.md', mimeType: 'text/markdown', size: size(SKILL_REFERENCE), sha256: sha256(SKILL_REFERENCE) },
        ],
      },
    ],
  };

  const files = new Map([
    ['/mcp-data/manifest.json', { body: JSON.stringify(manifest), type: 'application/json' }],
    ['/skills/okf-best-practices/SKILL.md', { body: SKILL_MD, type: 'text/markdown; charset=utf-8' }],
    ['/skills/okf-best-practices/references/checks.md', { body: SKILL_REFERENCE, type: 'text/markdown; charset=utf-8' }],
    ['/start/what-is-okf/', { body: '<!doctype html><title>What is OKF?</title>', type: 'text/html; charset=utf-8' }],
  ]);
  for (const lang of LANGUAGES) {
    files.set(`/mcp-data/pages-${lang}.json`, { body: JSON.stringify(PAGES[lang] ?? {}), type: 'application/json' });
  }
  return { manifest, files, pages: PAGES };
}

/** A fake of the static assets binding. It records every path asked for. */
export function fakeAssets(files) {
  const requested = [];
  return {
    requested,
    async fetch(input) {
      const url = new URL(typeof input === 'string' ? input : input.url);
      requested.push(url.pathname);
      const file = files.get(url.pathname);
      if (!file) return new Response('<!doctype html><title>Not found</title>', { status: 404, headers: { 'Content-Type': 'text/html' } });
      return new Response(file.body, { status: 200, headers: { 'Content-Type': file.type } });
    },
  };
}

/** A fake of the rate limiting binding that allows a fixed number of calls per key. */
export function fakeRateLimiter(allowed) {
  const counts = new Map();
  return {
    keys: counts,
    async limit({ key }) {
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      return { success: next <= allowed };
    },
  };
}
