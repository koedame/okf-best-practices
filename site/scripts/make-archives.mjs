// Packs each language of the bundle into dist/bundle/okf-best-practices-<lang>.tar.gz.
// Run after `astro build`; the languages come from site.config.mjs.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { LANGUAGES } from '../site.config.mjs';

const bundle = resolve(import.meta.dirname, '../../bundle');
const out = resolve(import.meta.dirname, '../dist/bundle');
mkdirSync(out, { recursive: true });

const stage = mkdtempSync(join(tmpdir(), 'okfbp-archive-'));
try {
  for (const { dir } of LANGUAGES) {
    const name = `okf-best-practices-${dir}`;
    cpSync(join(bundle, dir), join(stage, name), { recursive: true });
    cpSync(join(bundle, 'LICENSE'), join(stage, name, 'LICENSE'));
    execFileSync('tar', ['-czf', join(out, `${name}.tar.gz`), '-C', stage, name]);
  }
} finally {
  rmSync(stage, { recursive: true, force: true });
}
console.log(`Wrote ${LANGUAGES.length} archives to ${out}`);
