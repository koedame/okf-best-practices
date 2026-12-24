import { existsSync, readFileSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLowlight, common } from 'lowlight';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../site.config.mjs';
import { evidenceLabel, typeLabel, ui } from '../src/i18n.js';
import { descriptionOf } from '../src/lib/nav.js';

const BUNDLE_DIR = fileURLToPath(new URL('../../bundle/', import.meta.url));
const lowlight = createLowlight(common);
const LANGUAGE_DIRS = LANGUAGES.map((l) => l.dir);

const prefix = (lang) => (lang === DEFAULT_LANGUAGE ? '' : `/${lang}`);
const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const isBlank = (node) => node.type === 'text' && node.value.trim() === '';

/**
 * Where a file the page points at (an image) is served. `src` is read from the page's own directory, or from the
 * language root when it starts with a slash. A translation without its own copy uses the English file.
 * Returns null when the file is in neither place.
 */
export function assetUrl(src, lang, fromPath) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith('//')) return null;
  const base = src.startsWith('/') ? '/' : `/${posix.dirname(fromPath)}/`;
  const resolved = posix.normalize(posix.join(base, src)).replace(/^\/+/, '');
  if (resolved.startsWith('..')) return null;
  for (const dir of [lang, DEFAULT_LANGUAGE]) {
    if (existsSync(join(BUNDLE_DIR, dir, resolved))) return { url: `${prefix(dir)}/${resolved}`, file: join(BUNDLE_DIR, dir, resolved) };
  }
  return null;
}

/** Width and height an SVG declares, so the page keeps its space before the image loads. */
export function svgSize(svg) {
  const open = /<svg\b[^>]*>/i.exec(svg)?.[0] ?? '';
  const attr = (name) => new RegExp(`\\s${name}\\s*=\\s*["']\\s*([\\d.]+)(px)?\\s*["']`, 'i').exec(open)?.[1];
  const [w, h] = [attr('width'), attr('height')];
  if (w && h) return { width: Math.round(Number(w)), height: Math.round(Number(h)) };
  const box = /\sviewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i.exec(open);
  return box ? { width: Math.round(Number(box[1])), height: Math.round(Number(box[2])) } : null;
}

/** The bundle file a site URL shows (the translation if there is one), or null. */
function fileForUrl(url, lang) {
  const path = url.split(/[?#]/)[0].replace(new RegExp(`^${prefix(lang)}/`), '/').replace(/^\/|\/$/g, '');
  for (const dir of [lang, DEFAULT_LANGUAGE]) {
    for (const candidate of [path === '' ? 'index.md' : `${path}.md`, posix.join(path, 'index.md')]) {
      const file = join(BUNDLE_DIR, dir, candidate);
      if (existsSync(file)) return file;
    }
  }
  return null;
}

/** The two frontmatter values an index entry shows. Only plain scalars are read. */
export function entryFacts(markdown) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown)?.[1] ?? '';
  const value = (key) => {
    const match = new RegExp(`^${key}:[ \\t]*(.+?)[ \\t]*$`, 'm').exec(block);
    return match ? match[1].replace(/^(["'])(.*)\1$/, '$2') : undefined;
  };
  return { type: value('type'), evidence: value('x-okfbp-evidence') };
}

/** The badge that shows how a page knows what it says: four bars, as many filled as the level is strong. */
export function evidenceBadge(lang, evidence) {
  const bars = Array.from({ length: 4 }, () => el('span', {}));
  return el('span', { className: ['evidence'], dataLevel: evidence }, [
    el('span', { className: ['meter'], ariaHidden: 'true' }, bars),
    text(evidenceLabel(lang, evidence)),
  ]);
}

/**
 * Shapes the HTML of a bundle page for the site:
 * - drops the leading level-one heading (the layout prints the title with the page facts under it),
 * - puts an image that stands alone in a paragraph into a figure, at the URL the file is served from,
 * - wraps tables so a wide one scrolls inside its own box instead of the page,
 * - marks up code blocks with highlight classes (styled by the site's CSS; no inline styles),
 * - in index.md files, gives each listed page its description and its type and evidence badges.
 */
export const contentShape = ({ fileURL }) => {
  const rel = fileURL ? relative(BUNDLE_DIR, fileURLToPath(fileURL)) : '..';
  if (rel.startsWith('..')) return null;
  const [lang, ...rest] = rel.split(sep);
  if (!LANGUAGE_DIRS.includes(lang)) return null;
  const fromPath = rest.join('/');
  const isIndex = posix.basename(fromPath) === 'index.md';
  const t = ui(lang);

  return {
    name: 'content-shape',
    element: [
      {
        filter: ['h1'],
        visit(node, ctx) {
          const parent = ctx.parent(node);
          if (parent?.type !== 'root') return;
          // Children are not the same objects as `node`, so the position comes from ctx.indexOf.
          const at = ctx.indexOf(node) ?? -1;
          if (at >= 0 && parent.children.slice(0, at).every(isBlank)) ctx.removeNode(node);
        },
      },
      {
        filter: ['p'],
        visit(node, ctx) {
          const kids = node.children.filter((c) => !isBlank(c));
          if (kids.length !== 1 || kids[0].type !== 'element' || kids[0].tagName !== 'img') return;
          const img = kids[0];
          const properties = { ...img.properties, loading: 'lazy', decoding: 'async' };
          const asset = typeof properties.src === 'string' ? assetUrl(properties.src, lang, fromPath) : null;
          if (asset) {
            properties.src = asset.url;
            const size = asset.file.endsWith('.svg') ? svgSize(readFileSync(asset.file, 'utf8')) : null;
            if (size && !properties.width) Object.assign(properties, size);
          } else {
            ctx.report({ message: `image not found in the bundle: ${properties.src}`, node: img, severity: 'warning' });
          }
          // The image links to its own file, so a reader on a small screen can open it full size and zoom.
          const image = el('img', properties);
          ctx.replaceNode(node, el('figure', { className: ['figure'] }, [asset ? el('a', { href: asset.url }, [image]) : image]));
        },
      },
      {
        filter: ['table'],
        visit(node, ctx) {
          const parent = ctx.parent(node);
          if (parent?.type === 'element' && parent.properties?.className?.includes?.('table-wrap')) return;
          // The box scrolls when the table is wider than the column, so it takes keyboard focus. Whether it is
          // wider depends on the reader's screen and fonts, so it is always focusable rather than measured by script.
          ctx.wrapNode(node, el('div', { className: ['table-wrap'], role: 'region', ariaLabel: t.table, tabIndex: 0 }));
        },
      },
      {
        // Code blocks scroll sideways instead of wrapping, so like tables they take keyboard focus.
        filter: ['pre'],
        visit(node, ctx) {
          ctx.setProperty(node, 'tabIndex', 0);
        },
      },
      {
        filter: ['code'],
        visit(node, ctx) {
          const parent = ctx.parent(node);
          if (parent?.type !== 'element' || parent.tagName !== 'pre') return;
          const classes = [].concat(node.properties?.className ?? []);
          const language = classes.map((c) => /^language-(.+)$/.exec(c)?.[1]).find(Boolean);
          if (!language || !lowlight.registered(language)) return;
          const tree = lowlight.highlight(language, ctx.textContent(node));
          ctx.setProperty(node, 'className', [...classes, 'hljs']);
          ctx.setField(node, 'children', tree.children);
        },
      },
      ...(isIndex
        ? [
            {
              filter: ['li'],
              visit(node, ctx) {
                const kids = node.children.filter((c) => !isBlank(c));
                const [link, ...after] = kids[0]?.type === 'element' && kids[0].tagName === 'p' ? kids[0].children : kids;
                if (link?.type !== 'element' || link.tagName !== 'a' || typeof link.properties?.href !== 'string') return;
                const href = link.properties.href;
                if (/^[a-z][a-z0-9+.-]*:/i.test(href) || !href.startsWith('/')) return;
                const file = fileForUrl(href, lang);
                const facts = file ? entryFacts(readFileSync(file, 'utf8')) : {};
                const description = [...after];
                if (description[0]?.type === 'text') {
                  // Past the colon, the description stands on its own line, so it starts like a sentence.
                  const trimmed = descriptionOf(description[0].value).replace(/^\p{Ll}/u, (c) => c.toLocaleUpperCase(lang));
                  description[0] = text(trimmed);
                }
                const meta = [];
                if (facts.type) meta.push(el('span', { className: ['badge'], dataVariant: 'outline' }, [text(typeLabel(lang, facts.type))]));
                if (facts.evidence) meta.push(evidenceBadge(lang, facts.evidence));
                const children = [el('a', { ...link.properties, className: ['entry-title'] }, link.children)];
                if (description.some((c) => !isBlank(c))) children.push(el('span', { className: ['entry-description'] }, description));
                if (meta.length) children.push(el('span', { className: ['entry-meta'] }, meta));
                ctx.setProperty(node, 'className', ['entry']);
                ctx.setField(node, 'children', children);
              },
            },
          ]
        : []),
    ],
  };
};
