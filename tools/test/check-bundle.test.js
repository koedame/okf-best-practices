import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkBundle } from '../lib/check.js';
import { loadTerms } from '../lib/terms.js';
import {
  validBundle, translatedBundle, translationOf, writeBundle, codes, sha256, PRACTICE, ROOT_INDEX,
} from './helpers.js';

const CLI = fileURLToPath(new URL('../check-bundle', import.meta.url));
const REAL_BUNDLE = fileURLToPath(new URL('../../bundle', import.meta.url));
const REAL_TERMS = fileURLToPath(new URL('../../i18n/terms.yaml', import.meta.url));

const check = (files, options) => checkBundle(writeBundle(files), options);

describe('a bundle that follows every rule', () => {
  test('when the bundle is valid, it reports no findings', () => {
    assert.deepEqual(codes(check(validBundle())), []);
  });

  test('when the bundle has translations that match the English files, it reports no findings', () => {
    assert.deepEqual(codes(check(translatedBundle())), []);
  });

  test('when the repository bundle is checked against the repository glossary, it reports no errors', () => {
    const result = checkBundle(REAL_BUNDLE, { terms: loadTerms(REAL_TERMS, 'i18n/terms.yaml') });
    assert.deepEqual(result.findings.filter((f) => f.severity === 'error'), []);
  });
});

describe('frontmatter of a concept', () => {
  test('when the YAML cannot be parsed, it reports bad-frontmatter', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = '---\ntype: [Practice\n---\nBody\n';
    assert.ok(codes(check(files)).includes('error bad-frontmatter en/practices/keep-required-keys-small.md'));
  });

  for (const key of ['type', 'title', 'description']) {
    test(`when the ${key} key is missing, it reports missing-key`, () => {
      const files = validBundle();
      files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace(new RegExp(`^${key}:.*\\n`, 'm'), '');
      assert.ok(codes(check(files)).includes('error missing-key en/practices/keep-required-keys-small.md'));
    });
  }

  test('when the type is not in the vocabulary, it reports bad-type', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('type: Practice', 'type: Opinion');
    assert.ok(codes(check(files)).includes('error bad-type en/practices/keep-required-keys-small.md'));
  });

  test('when tags is a string instead of a list, it reports bad-tags', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('tags: [frontmatter, authoring]', 'tags: frontmatter');
    assert.ok(codes(check(files)).includes('error bad-tags en/practices/keep-required-keys-small.md'));
  });

  test('when the evidence value is unknown, it reports bad-evidence', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('experienced', 'guessed');
    assert.ok(codes(check(files)).includes('error bad-evidence en/practices/keep-required-keys-small.md'));
  });

  test('when a Practice has no evidence, it reports missing-evidence', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace(/^x-okfbp-evidence:.*\n/m, '');
    assert.ok(codes(check(files)).includes('error missing-evidence en/practices/keep-required-keys-small.md'));
  });

  test('when a Concept has no evidence, it still passes', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE
      .replace('type: Practice', 'type: Concept')
      .replace(/^x-okfbp-evidence:.*\n/m, '');
    assert.deepEqual(codes(check(files)), []);
  });

  test('when the OKF version is not a string, it reports bad-okf-version', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('x-okfbp-okf-version: "0.3"', 'x-okfbp-okf-version: 0.3');
    assert.ok(codes(check(files)).includes('error bad-okf-version en/practices/keep-required-keys-small.md'));
  });

  const LONG_TITLE = 'Require only three keys, because every extra key is one more thing to keep true';
  const LONG_PATH = 'en/practices/keep-required-keys-small.md';
  const withTitle = (title, nav) => PRACTICE.replace('title: Keep required keys small', `title: ${title}${nav ? `\nx-okfbp-nav-title: ${nav}` : ''}`);

  test('when a title is longer than the limit and there is no nav title, it reports missing-nav-title', () => {
    const files = validBundle();
    files[LONG_PATH] = withTitle(LONG_TITLE);
    assert.ok(codes(check(files)).includes(`error missing-nav-title ${LONG_PATH}`));
  });

  test('when a title is exactly at the limit and there is no nav title, it passes', () => {
    const files = validBundle();
    files[LONG_PATH] = withTitle('x'.repeat(40));
    assert.deepEqual(codes(check(files)), []);
  });

  test('when a long title has a nav title within the limit, it passes', () => {
    const files = validBundle();
    files[LONG_PATH] = withTitle(LONG_TITLE, 'Keep required keys small');
    assert.deepEqual(codes(check(files)), []);
  });

  test('when a nav title is longer than the limit, it reports long-nav-title', () => {
    const files = validBundle();
    files[LONG_PATH] = withTitle(LONG_TITLE, 'x'.repeat(41));
    assert.ok(codes(check(files)).includes(`error long-nav-title ${LONG_PATH}`));
  });

  test('when a nav title is empty, it reports bad-nav-title', () => {
    const files = validBundle();
    files[LONG_PATH] = withTitle(LONG_TITLE, '""');
    assert.ok(codes(check(files)).includes(`error bad-nav-title ${LONG_PATH}`));
  });

  test('when a Japanese title is 21 characters, the limit is 20 and it reports missing-nav-title', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = files['ja/practices/keep-required-keys-small.md'].replace('title: Translated title', `title: ${'あ'.repeat(21)}`);
    assert.ok(codes(check(files)).includes('error missing-nav-title ja/practices/keep-required-keys-small.md'));
  });

  test('when a Japanese title is 20 characters, it needs no nav title', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = files['ja/practices/keep-required-keys-small.md'].replace('title: Translated title', `title: ${'あ'.repeat(20)}`);
    assert.ok(!codes(check(files)).some((c) => c.includes('nav-title')));
  });

  test('when a Markdown file other than index.md and log.md has no frontmatter, it warns that it is not a concept', () => {
    const files = validBundle();
    files['en/notes.md'] = '# Notes\n';
    assert.ok(codes(check(files)).includes('warning no-frontmatter en/notes.md'));
  });
});

describe('index.md and log.md', () => {
  test('when log.md has frontmatter, it reports unexpected-frontmatter', () => {
    const files = validBundle();
    files['en/log.md'] = '---\ntitle: Log\n---\n# Log\n';
    assert.ok(codes(check(files)).includes('error unexpected-frontmatter en/log.md'));
  });

  test('when a nested index.md has frontmatter, it reports unexpected-frontmatter', () => {
    const files = validBundle();
    files['en/practices/index.md'] = '---\ntitle: Practices\n---\n- [Keep keys small](keep-required-keys-small.md)\n';
    assert.ok(codes(check(files)).includes('error unexpected-frontmatter en/practices/index.md'));
  });

  test('when the root index.md has no okf_version, it reports missing-root-key', () => {
    const files = validBundle();
    files['en/index.md'] = ROOT_INDEX.replace('okf_version: "0.3"\n', '');
    assert.ok(codes(check(files)).includes('error missing-root-key en/index.md'));
  });

  test('when the root index.md has no license, it reports missing-root-key', () => {
    const files = validBundle();
    files['en/index.md'] = ROOT_INDEX.replace('license: CC-BY-4.0\n', '');
    assert.ok(codes(check(files)).includes('error missing-root-key en/index.md'));
  });

  test('when the root index.md is missing, it reports missing-root-index', () => {
    const files = validBundle();
    delete files['en/index.md'];
    assert.ok(codes(check(files)).includes('error missing-root-index en/index.md'));
  });

  test('when there is no en directory, it reports missing-source-bundle', () => {
    const result = check({ 'ja/index.md': ROOT_INDEX });
    assert.ok(result.findings.some((f) => f.code === 'missing-source-bundle'));
  });
});

describe('index lines', () => {
  const withIndexLine = (line, index = ROOT_INDEX) => ({
    ...validBundle(),
    'en/index.md': index.replace(/^- \[Keep keys small\].*$/m, line),
  });

  test('when an index line repeats the description of its page, it reports nothing', () => {
    const files = withIndexLine('* [Keep required keys small](/practices/keep-required-keys-small.md) - Require only the keys a reader needs.');
    assert.deepEqual(codes(check(files)), []);
  });

  test('when an index line has an older description than its page, it reports index-line-drift with the line to write', () => {
    const files = withIndexLine('* [Keep required keys small](/practices/keep-required-keys-small.md) - Require every key.');
    const finding = check(files).findings.find((f) => f.code === 'index-line-drift');
    assert.equal(finding.severity, 'warning');
    assert.equal(finding.path, 'en/index.md');
    assert.match(finding.message, /Write the line as: \* \[Keep required keys small\]\(\/practices\/keep-required-keys-small\.md\) - Require only the keys a reader needs\.$/);
  });

  test('when an index line differs from the description only in spacing, it reports nothing', () => {
    const files = withIndexLine('* [Keep required keys small](/practices/keep-required-keys-small.md) -  Require only   the keys a reader needs.');
    assert.deepEqual(codes(check(files)), []);
  });

  test('when an index line has no description, or links outside the bundle, it reports nothing about drift', () => {
    const files = withIndexLine('- [Keep keys small](/practices/keep-required-keys-small.md)\n* [Spec](https://example.com/spec.md) - Anything.');
    assert.ok(!codes(check(files)).some((c) => c.includes('index-line-drift')));
  });

  test('when a nested index has an older description than its page, it reports index-line-drift for that index', () => {
    const files = validBundle();
    files['en/index.md'] = ROOT_INDEX.replace('/practices/keep-required-keys-small.md', '/practices/index.md');
    files['en/practices/index.md'] = '# Practices\n\n* [Keep required keys small](keep-required-keys-small.md) - Old.\n';
    assert.ok(codes(check(files)).includes('warning index-line-drift en/practices/index.md'));
  });

  test('when an index line sits inside a code fence, it is not checked', () => {
    const files = withIndexLine('```\n* [Keep required keys small](/practices/keep-required-keys-small.md) - Old.\n```\n- [Keep keys small](/practices/keep-required-keys-small.md)');
    assert.ok(!codes(check(files)).some((c) => c.includes('index-line-drift')));
  });
});

describe('an index the site cannot read', () => {
  test('when an index lists links that no table-of-contents entry can be read from, it reports unreadable-index', () => {
    const files = translatedBundle();
    files['ja/index.md'] = ROOT_INDEX.replace('- [Keep keys small](/practices/keep-required-keys-small.md)', '- [Keep keys small](/practices/keep-required-keys-small.md); a description');
    assert.ok(codes(check(files)).includes('error unreadable-index ja/index.md'));
  });

  test('when an index separates the link and its description with a full-width colon, it reports nothing', () => {
    const files = translatedBundle();
    files['ja/index.md'] = ROOT_INDEX.replace('- [Keep keys small](/practices/keep-required-keys-small.md)', '- [Keep keys small](/practices/keep-required-keys-small.md)：a description');
    assert.ok(!codes(check(files)).some((c) => c.includes('unreadable-index')));
  });

  test('when an index has no links at all, it reports nothing', () => {
    const files = validBundle();
    files['en/practices/index.md'] = '# Practices\n\nNothing is listed yet.\n';
    assert.ok(!codes(check(files)).some((c) => c.includes('unreadable-index')));
  });
});

describe('links', () => {
  test('when a concept is not linked from any index, it reports orphan', () => {
    const files = validBundle();
    files['en/practices/lonely.md'] = PRACTICE.replace('Require only', 'Lonely. Require only');
    assert.ok(codes(check(files)).includes('error orphan en/practices/lonely.md'));
  });

  test('when a concept is linked through a nested index.md, it is reachable', () => {
    const files = validBundle();
    files['en/index.md'] = ROOT_INDEX.replace('/practices/keep-required-keys-small.md', '/practices/index.md');
    files['en/practices/index.md'] = '# Practices\n\n- [Keep keys small](keep-required-keys-small.md)\n';
    assert.deepEqual(codes(check(files)), []);
  });

  test('when an absolute link points at a file that does not exist, it reports broken-link', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\nSee [nothing](/practices/nothing.md).\n';
    assert.ok(codes(check(files)).includes('error broken-link en/practices/keep-required-keys-small.md'));
  });

  test('when a relative link is resolved from the directory of the file, it is found', () => {
    const files = validBundle();
    files['en/practices/other.md'] = PRACTICE.replace('Keep required keys small', 'Other');
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\nSee [other](other.md) and [index](../index.md).\n';
    assert.deepEqual(codes(check(files)), []);
  });

  test('when a relative link goes to the wrong directory, it reports broken-link', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\nSee [log](log.md).\n';
    assert.ok(codes(check(files)).includes('error broken-link en/practices/keep-required-keys-small.md'));
  });

  test('when a link has a fragment, it is checked against the file only', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\nSee [log](/log.md#top).\n';
    assert.deepEqual(codes(check(files)), []);
  });

  test('when a link is external or an in-page anchor, it is ignored', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\n[a](https://example.com/x.md) [b](#top) [c](mailto:a@example.com)\n';
    assert.deepEqual(codes(check(files)), []);
  });

  test('when a broken link sits inside a code block, it is ignored', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE + '\n```md\n[x](/missing.md)\n```\n\nand `[y](/missing.md)`\n';
    assert.deepEqual(codes(check(files)), []);
  });
});

describe('translations', () => {
  test('when a translation was stamped with an older English file, it is reported as stale but not as an error', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') });
    const result = check(files);
    assert.ok(codes(result).includes('warning stale-translation ja/practices/keep-required-keys-small.md'));
    assert.equal(result.summary.errors, 0);
    assert.equal(result.summary.warnings, 1);
  });

  test('when strict translations are on, a stale translation is an error', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') });
    const result = check(files, { strictTranslations: true });
    assert.ok(codes(result).includes('error stale-translation ja/practices/keep-required-keys-small.md'));
  });

  test('when a translated index links to a page that is not translated yet, it is not a broken link', () => {
    const files = translatedBundle();
    delete files['ja/practices/keep-required-keys-small.md'];
    assert.deepEqual(codes(check(files)), ['warning missing-translation ja/practices/keep-required-keys-small.md']);
  });

  test('when a translated index links to a page that exists in no language, it is a broken link', () => {
    const files = translatedBundle();
    files['ja/index.md'] = ROOT_INDEX + '- [Nothing](/practices/nothing.md)\n';
    assert.ok(codes(check(files)).includes('error broken-link ja/index.md'));
  });

  test('when an English file has no translation, it is listed as missing', () => {
    const files = translatedBundle();
    delete files['ja/practices/keep-required-keys-small.md'];
    const result = check(files);
    assert.ok(codes(result).includes('warning missing-translation ja/practices/keep-required-keys-small.md'));
    assert.equal(result.summary.errors, 0);
  });

  test('when strict translations are on, a missing translation is an error', () => {
    const files = translatedBundle();
    delete files['ja/practices/keep-required-keys-small.md'];
    assert.ok(codes(check(files, { strictTranslations: true })).includes('error missing-translation ja/practices/keep-required-keys-small.md'));
  });

  test('when a translation points at an English file that does not exist, it reports missing-source', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/gone.md', PRACTICE);
    assert.ok(codes(check(files)).includes('error missing-source ja/practices/keep-required-keys-small.md'));
  });

  test('when a translation points at a different path than its own, it reports translation-path-mismatch', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/other.md', PRACTICE);
    files['en/practices/other.md'] = PRACTICE;
    files['en/index.md'] = ROOT_INDEX + '- [Other](/practices/other.md)\n';
    assert.ok(codes(check(files)).includes('error translation-path-mismatch ja/practices/keep-required-keys-small.md'));
  });

  test('when a translation lacks translation-of or source-sha256, it reports missing-key', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = PRACTICE;
    const found = codes(check(files)).filter((c) => c.startsWith('error missing-key ja/practices'));
    assert.equal(found.length, 2);
  });

  test('when a translation has the same frontmatter rules broken as English, it is reported the same way', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/keep-required-keys-small.md', PRACTICE).replace('type: Practice', 'type: Opinion');
    assert.ok(codes(check(files)).includes('error bad-type ja/practices/keep-required-keys-small.md'));
  });

  test('when a translation has no English counterpart for its own path, it reports missing-source', () => {
    const files = translatedBundle();
    files['ja/practices/extra.md'] = translationOf('/practices/extra.md', PRACTICE);
    files['ja/index.md'] = ROOT_INDEX + '- [Extra](/practices/extra.md)\n';
    assert.ok(codes(check(files)).includes('error missing-source ja/practices/extra.md'));
  });
});

describe('the command line', () => {
  const run = (files, ...args) => {
    const root = writeBundle(files);
    return spawnSync(process.execPath, [CLI, root, ...args], { encoding: 'utf8' });
  };

  test('when the bundle is valid, it exits 0 and prints a zero count', () => {
    const r = run(validBundle());
    assert.equal(r.status, 0);
    assert.match(r.stdout, /0 errors, 0 warnings/);
  });

  test('when there is an error, it exits 1 and prints one line per finding as "<severity> <code> <path>: <message>"', () => {
    const files = validBundle();
    files['en/log.md'] = '---\ntitle: Log\n---\n';
    const r = run(files);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^error unexpected-frontmatter en\/log\.md: .+$/m);
    assert.match(r.stdout, /1 error, 0 warnings/);
  });

  test('when only stale translations exist, it exits 0 by default and 1 with --strict-translations', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') });
    assert.equal(run(files).status, 0);
    assert.equal(run(files, '--strict-translations').status, 1);
  });

  test('when --json is given, it prints the findings and the summary as JSON', () => {
    const files = validBundle();
    files['en/log.md'] = '---\ntitle: Log\n---\n';
    const r = run(files, '--json');
    const parsed = JSON.parse(r.stdout);
    assert.equal(parsed.summary.errors, 1);
    assert.deepEqual(Object.keys(parsed.findings[0]).sort(), ['code', 'message', 'path', 'severity']);
  });

  test('when the bundle directory does not exist, it exits 2', () => {
    const r = spawnSync(process.execPath, [CLI, '/nonexistent/bundle'], { encoding: 'utf8' });
    assert.equal(r.status, 2);
  });
});

describe('unrendered emphasis', () => {
  const body = (line) => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = `${PRACTICE}${line}\n`;
    return checkBundle(writeBundle(files));
  };
  const found = (line) => body(line).findings.filter((f) => f.code === 'unrendered-emphasis');

  test('when bold text ends with a full-width full stop and a character follows, it is an error naming the line', () => {
    const [finding] = found('**止めます。**次の文です。');
    assert.equal(finding.severity, 'error');
    assert.match(finding.message, /^Line 10:/);
  });

  test('when the punctuation is outside the bold text, it reports nothing', () => {
    assert.deepEqual(found('**止めます**。次の文です。'), []);
  });

  test('when bold text ends with a full stop and a space follows, it reports nothing', () => {
    assert.deepEqual(found('**Stop here.** The next sentence.'), []);
  });

  test('when bold text starts with inline code, it reports nothing', () => {
    assert.deepEqual(found('1. **`type` is required.** The rest is optional.'), []);
  });

  test('when bold text is wrapped in brackets, it reports nothing', () => {
    assert.deepEqual(found('See (**this**) and "**that**".'), []);
  });
});

describe('the limit on English sentences, as the bundle check reports it', () => {
  const longText = (n) => `${Array.from({ length: n }, () => 'word').join(' ')}.`;
  const withBody = (body) => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('Body of the practice.', body);
    return files;
  };

  test('when an English sentence is over 50 words, it reports long-sentence as an error', () => {
    const result = check(withBody(longText(51)));
    assert.ok(codes(result).includes('error long-sentence en/practices/keep-required-keys-small.md'));
    assert.equal(result.summary.errors, 1);
  });

  test('when an English sentence has 50 words, it reports nothing', () => {
    assert.deepEqual(codes(check(withBody(longText(50)))), []);
  });

  test('when only a translation has a long sentence, it is not reported', () => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] += longText(80);
    assert.deepEqual(codes(check(files)).filter((c) => c.includes('long-sentence')), []);
  });
});

describe('the Japanese style check, as the command reports it', () => {
  const run = (files) => spawnSync(process.execPath, [CLI, writeBundle(files), '--terms', REAL_TERMS], { encoding: 'utf8' });
  const jaWith = (body) => {
    const files = translatedBundle();
    files['ja/practices/keep-required-keys-small.md'] = files['ja/practices/keep-required-keys-small.md'].replace('Translated body.', body);
    return files;
  };

  test('when a Japanese file departs from the style guide, the command prints ja-style and exits 1', () => {
    const r = run(jaWith('測定: 1 回です。'));
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^error ja-style ja\/practices\/keep-required-keys-small\.md: Line \d+, column \d+: 4\.2\.7/m);
  });

  test('when the Japanese files follow the style guide, the command exits 0', () => {
    const r = run(jaWith('測定：1 回です。'));
    assert.equal(r.status, 0, r.stdout);
  });
});
