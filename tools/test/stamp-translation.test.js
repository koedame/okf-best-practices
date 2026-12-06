import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkBundle } from '../lib/check.js';
import { translatedBundle, translationOf, writeBundle, sha256, PRACTICE, codes } from './helpers.js';

const CLI = fileURLToPath(new URL('../stamp-translation', import.meta.url));
const REL = 'ja/practices/keep-required-keys-small.md';

const stamp = (root, file = join(root, REL)) =>
  spawnSync(process.execPath, [CLI, '--bundle', root, file], { encoding: 'utf8' });

describe('stamp-translation', () => {
  test('when the stamp is old, it writes the hash of the current English file', () => {
    const files = translatedBundle();
    files[REL] = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') });
    const root = writeBundle(files);
    assert.equal(stamp(root).status, 0);
    assert.match(readFileSync(join(root, REL), 'utf8'), new RegExp(`x-okfbp-source-sha256: "${sha256(PRACTICE)}"`));
    assert.deepEqual(codes(checkBundle(root)), []);
  });

  test('when the English file changes after stamping, the check reports stale until it is stamped again', () => {
    const root = writeBundle(translatedBundle());
    writeFileSync(join(root, 'en/practices/keep-required-keys-small.md'), PRACTICE + '\nA new paragraph.\n');
    assert.deepEqual(codes(checkBundle(root)), ['warning stale-translation ja/practices/keep-required-keys-small.md']);
    assert.equal(stamp(root).status, 0);
    assert.deepEqual(codes(checkBundle(root)), []);
  });

  test('when stamping, it changes nothing except the hash line', () => {
    const files = translatedBundle();
    const before = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') });
    files[REL] = before;
    const root = writeBundle(files);
    stamp(root);
    const after = readFileSync(join(root, REL), 'utf8');
    assert.equal(after, before.replace(sha256('older'), sha256(PRACTICE)));
  });

  test('when the file uses CRLF line endings and has no trailing newline, they are kept', () => {
    const files = translatedBundle();
    const before = translationOf('/practices/keep-required-keys-small.md', PRACTICE, { hash: sha256('older') })
      .replaceAll('\n', '\r\n').trimEnd();
    files[REL] = before;
    const root = writeBundle(files);
    stamp(root);
    const after = readFileSync(join(root, REL), 'utf8');
    assert.equal(after, before.replace(sha256('older'), sha256(PRACTICE)));
  });

  test('when the hash key is absent, it adds it at the end of the frontmatter and keeps the body', () => {
    const files = translatedBundle();
    const without = translationOf('/practices/keep-required-keys-small.md', PRACTICE).replace(/^x-okfbp-source-sha256:.*\n/m, '');
    files[REL] = without;
    const root = writeBundle(files);
    stamp(root);
    const after = readFileSync(join(root, REL), 'utf8');
    assert.equal(after, without.replace('---\nTranslated body.', `x-okfbp-source-sha256: "${sha256(PRACTICE)}"\n---\nTranslated body.`));
  });

  test('when stamping twice, the second run changes nothing', () => {
    const root = writeBundle(translatedBundle());
    stamp(root);
    const once = readFileSync(join(root, REL), 'utf8');
    stamp(root);
    assert.equal(readFileSync(join(root, REL), 'utf8'), once);
  });

  test('when the translation has no translation-of key, it exits 1 and leaves the file alone', () => {
    const files = translatedBundle();
    files[REL] = PRACTICE;
    const root = writeBundle(files);
    const r = stamp(root);
    assert.equal(r.status, 1);
    assert.equal(readFileSync(join(root, REL), 'utf8'), PRACTICE);
  });

  test('when the English file does not exist, it exits 1', () => {
    const files = translatedBundle();
    files[REL] = translationOf('/practices/gone.md', PRACTICE);
    const root = writeBundle(files);
    assert.equal(stamp(root).status, 1);
  });

  test('when the file is an English file, it exits 1', () => {
    const root = writeBundle(translatedBundle());
    assert.equal(stamp(root, join(root, 'en/practices/keep-required-keys-small.md')).status, 1);
  });

  test('when the file is an index or a log without frontmatter, it skips the file and exits 0', () => {
    const files = translatedBundle();
    files['ja/practices/index.md'] = '# Practices\n';
    const root = writeBundle(files);
    const file = join(root, 'ja/practices/index.md');
    const r = stamp(root, file);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /^skipped /);
    assert.equal(readFileSync(file, 'utf8'), '# Practices\n');
  });
});
