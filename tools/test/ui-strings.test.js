import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { checkBundle } from '../lib/check.js';
import { loadTerms } from '../lib/terms.js';
import { loadUiStrings } from '../lib/ui-strings.js';
import { validBundle, writeBundle } from './helpers.js';

const CLI = fileURLToPath(new URL('../check-bundle', import.meta.url));
const REAL_TERMS = fileURLToPath(new URL('../../i18n/terms.yaml', import.meta.url));
const REAL_UI = fileURLToPath(new URL('../../site/src/i18n.js', import.meta.url));
const LABEL = 'site/src/i18n.js';

const source = (rule) => ({ rule, source: 'https://example.com/style' });

const sampleTerms = () => ({
  version: 1,
  languages: {
    ja: { name: 'Japanese', matching: 'japanese', style: [source('Use the polite form.')] },
    es: { name: 'Spanish', matching: 'word', style: [source('Use sentence case.')] },
  },
  terms: [
    {
      en: 'cost',
      meaning: 'What an action takes to do or to keep.',
      ja: { use: 'コスト', avoid: ['費用'], variants: ['コスツ'], sources: ['https://example.com/ja'] },
      es: { use: 'costo', variants: ['coste'], sources: ['https://example.com/es'] },
    },
  ],
});

/** A stand-in for site/src/i18n.js with the same exports; `ja` and `es` values can be replaced. */
function uiModule({ ja = {}, es = {} } = {}) {
  const strings = {
    en: { close: 'Close', pageCount: { one: '{n} page', other: '{n} pages' } },
    ja: { close: '閉じる', pageCount: { one: '{n} ページ', other: '{n} ページ' }, ...ja },
    es: { close: 'Cerrar', pageCount: { one: '{n} página', other: '{n} páginas' }, ...es },
  };
  return `
const STRINGS = ${JSON.stringify(strings)};
const TYPE_LABELS = { en: { Practice: 'Practice' }, ja: { Practice: 'プラクティス' }, es: { Practice: 'Práctica' } };
const EVIDENCE_LABELS = { en: { measured: 'Measured' }, ja: { measured: '計測' }, es: { measured: 'Medido' } };
const EVIDENCE_MEANINGS = {
  en: { measured: 'We ran it and counted.' },
  ja: { measured: '実際に試して、数えました。' },
  es: { measured: 'Lo pusimos en práctica y lo contamos.' },
};
export const ui = (lang) => STRINGS[lang] ?? STRINGS.en;
export const typeLabel = (lang, type) => (TYPE_LABELS[lang] ?? TYPE_LABELS.en)[type] ?? type;
export const evidenceLabel = (lang, level) => (EVIDENCE_LABELS[lang] ?? EVIDENCE_LABELS.en)[level] ?? level;
export const evidenceMeaning = (lang, level) => (EVIDENCE_MEANINGS[lang] ?? EVIDENCE_MEANINGS.en)[level] ?? '';
`;
}

const tempDir = () => mkdtempSync(join(tmpdir(), 'okfbp-ui-'));
function writeUi(text) {
  const file = join(tempDir(), 'i18n.js');
  writeFileSync(file, text);
  return file;
}

async function check(module, terms = sampleTerms()) {
  const ui = await loadUiStrings(writeUi(module), ['ja', 'es'], LABEL);
  return checkBundle(writeBundle(validBundle()), { terms: { data: terms, label: 'i18n/terms.yaml' }, ui });
}
const forCode = (result, code) => result.findings.filter((f) => f.code === code);

describe('words to avoid in the interface strings', () => {
  test('when a Japanese interface string uses an avoided word, it reports avoided-term as an error naming the file, the language and the key', async () => {
    const result = await check(uiModule({ ja: { note: 'この費用は小さいです。' } }));
    const [finding] = forCode(result, 'avoided-term');
    assert.equal(finding.severity, 'error');
    assert.equal(finding.path, LABEL);
    assert.match(finding.message, /Language ja/);
    assert.match(finding.message, /"ui\.note"/);
    assert.match(finding.message, /"費用"/);
    assert.match(finding.message, /"コスト"/);
    assert.equal(result.summary.errors, 1);
  });

  test('when the avoided word is in an evidence meaning, it reports the key of that meaning', async () => {
    const module = uiModule().replace('実際に試して、数えました。', '費用は払っていません。');
    const [finding] = forCode(await check(module), 'avoided-term');
    assert.match(finding.message, /"evidenceMeaning\.measured"/);
  });

  test('when the avoided word is in a type label or an evidence label, it reports the key of that label', async () => {
    const module = uiModule().replace('プラクティス', '費用').replace("'計測'", "'費用'");
    const keys = forCode(await check(module), 'avoided-term').map((f) => f.message.match(/"((?:typeLabel|evidenceLabel)\.\w+)"/)[1]);
    assert.deepEqual(keys.sort(), ['evidenceLabel.measured', 'typeLabel.Practice']);
  });

  test('when the avoided word is in a plural form, it reports the key of that form', async () => {
    const result = await check(uiModule({ ja: { pageCount: { one: '{n} 費用', other: '{n} ページ' } } }));
    const [finding] = forCode(result, 'avoided-term');
    assert.match(finding.message, /"ui\.pageCount\.one"/);
  });

  test('when the interface strings use only the words to use, it reports nothing', async () => {
    const result = await check(uiModule({ ja: { note: 'このコストは小さいです。' }, es: { note: 'El costo es pequeño.' } }));
    assert.deepEqual(result.findings, []);
  });

  test('when the same word is avoided only in Japanese, an English or Spanish string containing it is not reported', async () => {
    const result = await check(uiModule({ es: { note: 'Una 費用 aparece.' } }));
    assert.deepEqual(result.findings, []);
  });
});

describe('other spellings in the interface strings', () => {
  test('when a Spanish interface string writes another spelling of the word to use, it warns term-variant', async () => {
    const result = await check(uiModule({ es: { note: 'El coste es pequeño.' } }));
    const [finding] = forCode(result, 'term-variant');
    assert.equal(finding.severity, 'warning');
    assert.equal(finding.path, LABEL);
    assert.match(finding.message, /Language es/);
    assert.match(finding.message, /"ui\.note"/);
    assert.equal(result.summary.errors, 0);
    assert.equal(result.summary.warnings, 1);
  });
});

describe('reading the interface strings', () => {
  test('when the module cannot be imported, it reports bad-ui-strings as an error', async () => {
    const result = await check('export const ui = (;');
    const [finding] = forCode(result, 'bad-ui-strings');
    assert.equal(finding.severity, 'error');
    assert.equal(finding.path, LABEL);
  });

  test('when the module lacks one of the helper functions, it reports bad-ui-strings naming it', async () => {
    const module = uiModule().replace('export const evidenceMeaning', 'export const somethingElse');
    const [finding] = forCode(await check(module), 'bad-ui-strings');
    assert.match(finding.message, /evidenceMeaning/);
  });

  test('when no interface strings are given, the bundle is checked as before', () => {
    const result = checkBundle(writeBundle(validBundle()), { terms: { data: sampleTerms(), label: 'i18n/terms.yaml' } });
    assert.deepEqual(result.findings, []);
  });

  test('when the language is not in the glossary, its strings are not read', async () => {
    const ui = await loadUiStrings(writeUi(uiModule()), ['ja'], LABEL);
    assert.deepEqual([...ui.strings.keys()], ['ja']);
  });

  test('when a language has no strings of its own, the English fallback is not checked as that language', async () => {
    const ui = await loadUiStrings(writeUi(uiModule()), ['ja', 'ko'], LABEL);
    assert.deepEqual([...ui.strings.keys()], ['ja']);
  });
});

describe('the command line and the interface strings', () => {
  const run = (module, ...args) => {
    const root = writeBundle(validBundle());
    const dir = tempDir();
    const termsFile = join(dir, 'terms.yaml');
    writeFileSync(termsFile, stringify(sampleTerms()));
    const uiFile = join(dir, 'i18n.js');
    writeFileSync(uiFile, module);
    return spawnSync(process.execPath, [CLI, root, '--terms', termsFile, '--ui', uiFile, ...args], { encoding: 'utf8' });
  };

  test('when an interface string uses an avoided word, it exits 1 and prints the finding as "<severity> <code> <path>: <message>"', () => {
    const r = run(uiModule({ ja: { note: '費用です。' } }));
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^error avoided-term .*i18n\.js: Language ja, "ui\.note": "費用" /m);
  });

  test('when the interface strings follow the glossary, it exits 0', () => {
    assert.equal(run(uiModule()).status, 0);
  });

  test('when the --ui file does not exist, it exits 2', () => {
    const root = writeBundle(validBundle());
    const r = spawnSync(process.execPath, [CLI, root, '--ui', join(tempDir(), 'missing.js')], { encoding: 'utf8' });
    assert.equal(r.status, 2);
  });

  test('when --ui is given without a file, it exits 2', () => {
    const r = spawnSync(process.execPath, [CLI, '--ui'], { encoding: 'utf8' });
    assert.equal(r.status, 2);
  });
});

describe('the interface strings of the site', () => {
  test('when site/src/i18n.js is read, it imports nothing, so the tools need no dependency of the site', async () => {
    const { readFileSync } = await import('node:fs');
    assert.doesNotMatch(readFileSync(REAL_UI, 'utf8'), /^\s*import\s|\brequire\(|\bimport\(/m);
  });

  test('when site/src/i18n.js is checked against the repository glossary, it has no avoided words', async () => {
    const terms = loadTerms(REAL_TERMS, 'i18n/terms.yaml');
    const ui = await loadUiStrings(REAL_UI, Object.keys(terms.data.languages), LABEL);
    assert.ok(!ui.error, ui.error);
    for (const lang of Object.keys(terms.data.languages)) assert.ok(ui.strings.get(lang)?.length > 0, `no strings read for ${lang}`);
    const result = checkBundle(writeBundle(validBundle()), { terms, ui });
    assert.deepEqual(result.findings.filter((f) => f.severity === 'error'), []);
  });
});
