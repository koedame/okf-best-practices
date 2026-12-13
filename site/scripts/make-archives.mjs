// Packs each language of the bundle into dist/bundle/okf-best-practices-<lang>.tar.gz.
// Run after `astro build`; the languages come from site.config.mjs.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { LANGUAGES } from '../site.config.mjs';
import { isPublishable } from '../src/lib/publishable.js';

const bundle = resolve(import.meta.dirname, '../../bundle');
const out = resolve(import.meta.dirname, '../dist/bundle');
mkdirSync(out, { recursive: true });

const stage = mkdtempSync(join(tmpdir(), 'okfbp-archive-'));
try {
  for (const { dir } of LANGUAGES) {
    const name = `okf-best-practices-${dir}`;
    // Markdown files without frontmatter are not published as pages, so they are not in the archive either.
    const keep = (src) => {
      if (!src.endsWith('.md') || isPublishable(relative(join(bundle, dir), src), readFileSync(src, 'utf8'))) return true;
      console.log(`[archive] not packed, no frontmatter: ${dir}/${relative(join(bundle, dir), src)}`);
      return false;
    };
    cpSync(join(bundle, dir), join(stage, name), { recursive: true, filter: keep });
    cpSync(join(bundle, 'LICENSE'), join(stage, name, 'LICENSE'));
    execFileSync('tar', ['-czf', join(out, `${name}.tar.gz`), '-C', stage, name]);
  }
} finally {
  rmSync(stage, { recursive: true, force: true });
}
console.log(`Wrote ${LANGUAGES.length} archives to ${out}`);
