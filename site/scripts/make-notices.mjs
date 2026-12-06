// Writes dist/THIRD-PARTY-NOTICES.txt: the licence of every third-party work the built site ships to readers.
// Run after `astro build`. The texts are read from node_modules, so the file follows the installed versions.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const SHIPPED = [
  { name: 'Inter', what: 'font for body text', pkg: '@fontsource-variable/inter', file: 'LICENSE', source: 'https://github.com/rsms/inter' },
  { name: 'Plus Jakarta Sans', what: 'font for headings', pkg: '@fontsource-variable/plus-jakarta-sans', file: 'LICENSE', source: 'https://github.com/tokotype/PlusJakartaSans' },
  { name: 'JetBrains Mono', what: 'font for code', pkg: '@fontsource-variable/jetbrains-mono', file: 'LICENSE', source: 'https://github.com/JetBrains/JetBrainsMono' },
  { name: 'Basecoat', what: 'CSS components', pkg: 'basecoat-css', file: 'LICENSE.md', source: 'https://github.com/hunvreus/basecoat' },
  { name: 'Tailwind CSS', what: 'CSS base styles and utilities', pkg: 'tailwindcss', file: 'LICENSE', source: 'https://github.com/tailwindlabs/tailwindcss' },
];

const rule = '='.repeat(78);
const parts = [
  'Third-party notices',
  '',
  'This website includes the following works by others. Each is listed with the licence it is distributed under.',
  'The guide text is licensed CC BY 4.0 and the site code Apache-2.0; see the LICENSE file in the source repository.',
];
for (const item of SHIPPED) {
  const version = JSON.parse(readFileSync(resolve(root, 'node_modules', item.pkg, 'package.json'), 'utf8')).version;
  const text = readFileSync(resolve(root, 'node_modules', item.pkg, item.file), 'utf8').trim();
  parts.push('', rule, `${item.name} (${item.what}), npm package ${item.pkg} ${version}`, item.source, rule, '', text);
}
const out = resolve(root, 'dist/THIRD-PARTY-NOTICES.txt');
writeFileSync(out, `${parts.join('\n')}\n`);
console.log(`Wrote ${out}`);
