import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { sha256, SOURCE_LANGUAGE } from './check.js';
import { locateFrontmatter, parseFrontmatter } from './frontmatter.js';

const KEY = 'x-okfbp-source-sha256';
const RESERVED = new Set(['index.md', 'log.md']);

/**
 * Writes the SHA-256 of the current English original into the frontmatter of a translation.
 * Only the line holding the hash changes (or is added just before the closing ---); the rest of the file is kept byte for byte.
 * `bundleRoot` is the bundle/ directory. Returns { changed, hash }, or { skipped: true } for an index.md or log.md
 * that has no frontmatter: those files are not tracked against the English original.
 */
export function stampTranslation(file, bundleRoot) {
  const lang = relative(bundleRoot, file).split(sep)[0];
  if (lang === SOURCE_LANGUAGE) throw new Error(`${file} is an English file; only translations are stamped.`);

  const text = readFileSync(file, 'utf8');
  const parsed = parseFrontmatter(text);
  if (!parsed.present && RESERVED.has(basename(file))) return { skipped: true };
  if (!parsed.present || parsed.error) throw new Error(`${file}: the frontmatter is missing or not valid YAML.`);
  const translationOf = parsed.data['x-okfbp-translation-of'];
  if (typeof translationOf !== 'string' || !translationOf.startsWith('/')) {
    throw new Error(`${file}: add "x-okfbp-translation-of" (the bundle path of the English original, such as /start/what-is-okf.md) before stamping.`);
  }
  const originalPath = join(bundleRoot, SOURCE_LANGUAGE, translationOf);
  if (!existsSync(originalPath)) throw new Error(`${file}: ${SOURCE_LANGUAGE}${translationOf} does not exist.`);

  const hash = sha256(readFileSync(originalPath));
  const block = locateFrontmatter(text);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const line = `${KEY}: "${hash}"`;
  const lines = block.raw.split(/(?<=\n)/);
  const index = lines.findIndex((l) => l.startsWith(`${KEY}:`));
  let raw;
  if (index >= 0) {
    const ending = /\r?\n$/.exec(lines[index])?.[0] ?? '';
    lines[index] = line + ending;
    raw = lines.join('');
  } else {
    raw = block.raw + line + eol;
  }
  const start = text.length - block.raw.length - (text.length - block.closeStart);
  const updated = text.slice(0, start) + raw + text.slice(block.closeStart);
  if (updated === text) return { changed: false, hash };
  writeFileSync(file, updated);
  return { changed: true, hash };
}
