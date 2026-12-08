import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { lintJapanese } from '../lib/japanese.js';
import { writeBundle } from './helpers.js';

const CONFIG = fileURLToPath(new URL('../.textlintrc.yml', import.meta.url));
const REAL_BUNDLE = fileURLToPath(new URL('../../bundle', import.meta.url));

const lint = (body) => lintJapanese(writeBundle({ 'ja/page.md': `# 題\n\n${body}\n`, 'en/page.md': '# Title\n' }), CONFIG);
const rules = async (body) => (await lint(body)).map((f) => f.message.replace(/^Line \d+, column \d+: /, '').split(':')[0]);

describe('the Japanese style check', () => {
  test('when the text is in one polite register with full-width punctuation, it reports nothing', async () => {
    assert.deepEqual(await lint('バンドルを作ります。次に、ファイルを置きます。'), []);
  });

  test('when plain and polite forms are mixed in one paragraph, it reports 1.1.1', async () => {
    assert.deepEqual(await rules('バンドルを作ります。品質は上がった。'), ['1.1.1.本文']);
  });

  test('when a half-width colon follows a Japanese label, it reports 4.2.7', async () => {
    assert.deepEqual(await rules('測定: 1 回です。'), ['4.2.7.コロン(：)']);
  });

  test('when a half-width space sits between Japanese and a Latin word, it is allowed because the house style asks for it', async () => {
    assert.deepEqual(await lint('Markdown ファイルを 3 つ置きます。'), []);
  });

  test('when a finding is reported, it names the file, the line and the rule as an error', async () => {
    const [finding] = await lint('測定: 1 回です。');
    assert.equal(finding.severity, 'error');
    assert.equal(finding.code, 'ja-style');
    assert.equal(finding.path, 'ja/page.md');
    assert.match(finding.message, /^Line 3, column 3: 4\.2\.7/);
  });

  test('when the bundle has no Japanese directory, it reports nothing', async () => {
    assert.deepEqual(await lintJapanese(writeBundle({ 'en/page.md': '# Title\n' }), CONFIG), []);
  });

  test('when the repository bundle is checked, the Japanese files have no findings', async () => {
    assert.deepEqual(await lintJapanese(REAL_BUNDLE, CONFIG), []);
  });
});
