import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify } from 'yaml';
import { checkBundle } from '../lib/check.js';
import { maskNonProse } from '../lib/terms.js';
import { translatedBundle, translationOf, writeBundle, codes, PRACTICE, ROOT_INDEX } from './helpers.js';

const CLI = fileURLToPath(new URL('../check-bundle', import.meta.url));
const PAGE = 'practices/keep-required-keys-small.md';

const source = (rule) => ({ rule, source: 'https://example.com/style' });

/** A small glossary covering one language of each matching mode. */
function sampleTerms() {
  return {
    version: 1,
    languages: {
      ja: { name: 'Japanese', matching: 'japanese', style: [source('Use the polite form.')] },
      'zh-hans': { name: 'Simplified Chinese', matching: 'chinese', style: [source('Use full-width punctuation.')] },
      es: { name: 'Spanish', matching: 'word', style: [source('Use sentence case.')] },
      ko: { name: 'Korean', matching: 'korean', style: [source('Use the formal style.')] },
    },
    terms: [
      {
        en: 'bundle',
        meaning: 'A directory tree of OKF files distributed as a unit.',
        ja: { use: 'バンドル', avoid: ['束'], allow: ['束ね'], sources: ['https://example.com/ja'] },
        'zh-hans': { use: '捆绑包', avoid: ['包'], allow: ['包含', '打包', '捆绑包'], sources: ['https://example.com/zh'] },
        es: { use: 'bundle', avoid: ['paquete', 'paquetes'], sources: ['https://example.com/es'] },
        ko: { use: '번들', avoid: ['묶음'], sources: ['https://example.com/ko'] },
      },
      {
        en: 'frontmatter',
        meaning: 'The YAML block at the top of a Markdown file.',
        ja: { use: 'frontmatter', variants: ['フロントマター', 'front matter'], sources: ['https://example.com/ja'] },
        'zh-hans': { use: 'frontmatter', sources: ['https://example.com/zh'] },
        es: { use: 'frontmatter', variants: ['front matter'], sources: ['https://example.com/es'] },
        ko: { use: 'frontmatter', note: 'Not verified in a primary source; kept in English.' },
      },
    ],
  };
}

/** A bundle with one translated page in `lang` whose body is `body`. */
function bundleWith(lang, body, { title = 'Translated title' } = {}) {
  const files = translatedBundle();
  delete files['ja/index.md'];
  delete files['ja/log.md'];
  delete files[`ja/${PAGE}`];
  files[`${lang}/index.md`] = ROOT_INDEX;
  files[`${lang}/log.md`] = '# Log\n';
  files[`${lang}/${PAGE}`] = translationOf(`/${PAGE}`, PRACTICE)
    .replace('Translated body.\n', body)
    .replace('title: Translated title', `title: ${title}`);
  return files;
}

const check = (files, terms = sampleTerms()) => checkBundle(writeBundle(files), { terms: { data: terms, label: 'i18n/terms.yaml' } });
const findingsFor = (result, code) => result.findings.filter((f) => f.code === code);

describe('words to avoid in a translation', () => {
  test('when a Japanese page calls a bundle 束, it reports avoided-term with the file line and the word to use', () => {
    const result = check(bundleWith('ja', '最初の行です。\nファイルの束を配ります。\n'));
    const [finding] = findingsFor(result, 'avoided-term');
    assert.equal(finding.severity, 'error');
    assert.equal(finding.path, `ja/${PAGE}`);
    // The frontmatter takes lines 1-8, so the second body line is line 10 of the file.
    assert.match(finding.message, /^Line 10: /);
    assert.match(finding.message, /"束"/);
    assert.match(finding.message, /"バンドル"/);
  });

  for (const word of ['約束', '拘束', '結束', '花束', '束縛']) {
    test(`when a Japanese page contains ${word}, it does not report 束 inside it`, () => {
      assert.deepEqual(findingsFor(check(bundleWith('ja', `${word}があります。\n`)), 'avoided-term'), []);
    });
  }

  test('when a Japanese page uses the verb 束ねる, which the allow list names, it does not report it', () => {
    assert.deepEqual(findingsFor(check(bundleWith('ja', 'ファイルを束ねて配ります。\n')), 'avoided-term'), []);
  });

  test('when the avoided word stands next to kana or punctuation, it is still reported', () => {
    const result = check(bundleWith('ja', '1 つの束。\n束が増えた。\n'));
    assert.equal(findingsFor(result, 'avoided-term').length, 2);
  });

  // Chinese has no kana between words, so a match cannot be bounded by script; longer words that contain
  // the avoided word are listed under "allow" instead.
  test('when a Chinese page contains 包 inside 包含 or 打包, which the allow list names, it does not report it, but another 包 is reported', () => {
    assert.deepEqual(findingsFor(check(bundleWith('zh-hans', '它包含文件。我们打包文件。\n')), 'avoided-term'), []);
    assert.equal(findingsFor(check(bundleWith('zh-hans', '这是一个包。\n')), 'avoided-term').length, 1);
  });

  test('when a Spanish page uses an avoided word, it is reported whatever its case, but not inside a longer word', () => {
    assert.equal(findingsFor(check(bundleWith('es', 'Paquetes de archivos.\n')), 'avoided-term').length, 1);
    assert.deepEqual(findingsFor(check(bundleWith('es', 'El empaquetado y los paquetería.\n')), 'avoided-term'), []);
  });

  test('when a Korean word is followed by a particle, it is reported, but not when it ends a longer word', () => {
    assert.equal(findingsFor(check(bundleWith('ko', '파일 묶음을 배포합니다.\n')), 'avoided-term').length, 1);
    assert.deepEqual(findingsFor(check(bundleWith('ko', '꽃묶음을 배포합니다.\n')), 'avoided-term'), []);
  });

  test('when the avoided word sits in code, a URL, a link target or a frontmatter key, it is not reported', () => {
    const body = [
      '```text',
      '束',
      '```',
      '',
      '`束` と ``束`` は名前です。',
      '[リンク](https://example.com/束) と [別](/束.md) と <https://example.com/束>',
      'https://example.com/束/path',
      '[ref]: https://example.com/束',
      '',
    ].join('\n');
    const files = bundleWith('ja', body);
    files[`ja/${PAGE}`] = files[`ja/${PAGE}`].replace('x-okfbp-evidence: experienced', 'x-okfbp-evidence: experienced\nx-束: 1');
    assert.deepEqual(findingsFor(check(files), 'avoided-term'), []);
  });

  test('when the avoided word is in the frontmatter title, it is reported', () => {
    const result = check(bundleWith('ja', '本文です。\n', { title: 'ファイルの束' }));
    const [finding] = findingsFor(result, 'avoided-term');
    assert.match(finding.message, /^Frontmatter "title": /);
  });

  test('when the avoided word is in a translated index.md, it is reported', () => {
    const files = bundleWith('ja', '本文です。\n');
    files['ja/index.md'] = `${ROOT_INDEX}\nこの束について。\n`;
    assert.deepEqual(codes(check(files)).filter((c) => c.includes('avoided-term')), ['error avoided-term ja/index.md']);
  });

  test('when an English page contains a word another language avoids, it is not reported', () => {
    const files = bundleWith('ja', '本文です。\n');
    files[`en/${PAGE}`] = PRACTICE.replace('Body of the practice.', 'A paquete and a 束.');
    assert.deepEqual(findingsFor(check(files), 'avoided-term'), []);
  });
});

describe('other spellings of a term', () => {
  test('when a page writes another spelling of the word to use, it warns term-variant', () => {
    const result = check(bundleWith('ja', 'YAML のフロントマターです。\n'));
    const [finding] = findingsFor(result, 'term-variant');
    assert.equal(finding.severity, 'warning');
    assert.match(finding.message, /"フロントマター"/);
    assert.match(finding.message, /"frontmatter"/);
    assert.equal(result.summary.errors, 0);
  });

  test('when a Latin variant stands next to Japanese text, it is found, and the word to use is not', () => {
    assert.equal(findingsFor(check(bundleWith('ja', 'front matterを書きます。\n')), 'term-variant').length, 1);
    assert.deepEqual(findingsFor(check(bundleWith('ja', 'frontmatterを書きます。\n')), 'term-variant'), []);
  });
});

describe('the glossary itself', () => {
  const badTerms = (mutate) => {
    const terms = sampleTerms();
    mutate(terms);
    return codes(check(bundleWith('ja', '本文です。\n'), terms)).filter((c) => c.includes('bad-terms'));
  };

  test('when the sample glossary is used, it reports nothing about the glossary', () => {
    assert.deepEqual(badTerms(() => {}), []);
  });

  test('when a term has no sources and no note, it reports bad-terms', () => {
    assert.deepEqual(badTerms((t) => { delete t.terms[0].ja.sources; }), ['error bad-terms i18n/terms.yaml']);
  });

  test('when a term without sources uses a translated word instead of the English one, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.terms[0].ja = { use: 'バンドル', note: 'Unverified.' }; }).length, 1);
  });

  test('when a source is not an https URL, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.terms[0].ja.sources = ['example.com/ja']; }).length, 1);
  });

  test('when a language has no entry for a term, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { delete t.terms[1].ko; }).length, 1);
  });

  test('when a term entry has an unknown key, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.terms[0].ja.avoids = ['束']; }).length, 1);
  });

  test('when a word to avoid would match inside the word to use, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.terms[0].ja.avoid = ['バン']; }).length, 1);
  });

  test('when the same English term is listed twice, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.terms.push(structuredClone(t.terms[0])); }).length, 1);
  });

  test('when a language has an unknown matching mode, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.languages.ja.matching = 'chars'; }).length, 1);
  });

  test('when a language has no style rules, it reports bad-terms', () => {
    assert.equal(badTerms((t) => { t.languages.ja.style = []; }).length, 1);
  });

  test('when the bundle has a translation language the glossary does not list, it reports terms-missing-language', () => {
    const terms = sampleTerms();
    delete terms.languages.ja;
    for (const term of terms.terms) delete term.ja;
    assert.ok(codes(check(bundleWith('ja', '本文です。\n'), terms)).includes('error terms-missing-language ja'));
  });

  test('when the glossary is not valid, the pages are not checked against it', () => {
    const terms = sampleTerms();
    terms.languages.ja.matching = 'chars';
    assert.deepEqual(findingsFor(check(bundleWith('ja', 'ファイルの束。\n'), terms), 'avoided-term'), []);
  });
});

describe('what counts as prose', () => {
  test('when code and URLs are masked, every line keeps its length so line numbers stay right', () => {
    const text = '---\ntitle: x\n---\na `b` [c](d) https://e.f\n';
    const masked = maskNonProse(text);
    assert.equal(masked.length, text.length);
    assert.deepEqual(masked.split('\n').map((l) => l.length), text.split('\n').map((l) => l.length));
    assert.equal(masked.split('\n')[3].trim(), 'a     [c]');
  });
});

describe('the command line and the glossary', () => {
  const run = (files, terms, ...args) => {
    const root = writeBundle(files);
    const termsFile = join(root, 'terms.yaml');
    writeFileSync(termsFile, typeof terms === 'string' ? terms : stringify(terms));
    return spawnSync(process.execPath, [CLI, root, '--terms', termsFile, ...args], { encoding: 'utf8' });
  };

  test('when a translation uses an avoided word, it exits 1 and prints the finding', () => {
    const r = run(bundleWith('ja', 'ファイルの束。\n'), sampleTerms());
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^error avoided-term ja\/practices\/keep-required-keys-small\.md: Line 9: .+$/m);
  });

  test('when the translations follow the glossary, it exits 0', () => {
    assert.equal(run(bundleWith('ja', 'バンドルを配ります。\n'), sampleTerms()).status, 0);
  });

  test('when the glossary file is not valid YAML, it exits 1 with bad-terms', () => {
    const r = run(bundleWith('ja', '本文です。\n'), 'languages: [ja\n');
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^error bad-terms /m);
  });

  test('when the glossary file does not exist, it exits 2', () => {
    const root = writeBundle(bundleWith('ja', '本文です。\n'));
    const r = spawnSync(process.execPath, [CLI, root, '--terms', join(root, 'missing.yaml')], { encoding: 'utf8' });
    assert.equal(r.status, 2);
  });
});
