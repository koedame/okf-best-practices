import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PURPOSES, PURPOSE_OF_TYPE, TYPES } from '../lib/diataxis.js';
import { validBundle, writeBundle, PRACTICE } from './helpers.js';

const CLI = fileURLToPath(new URL('../check-bundle', import.meta.url));

describe('the table of purposes', () => {
  test('when a type is in the vocabulary, it has one of the four purposes', () => {
    for (const type of TYPES) assert.ok(PURPOSES.includes(PURPOSE_OF_TYPE[type]), `${type} has no valid purpose`);
  });

  test('when the four purposes are listed, each is served by at least one type', () => {
    for (const purpose of PURPOSES) assert.ok(TYPES.some((type) => PURPOSE_OF_TYPE[type] === purpose), `${purpose} has no type`);
  });
});

describe('a page whose type has no purpose', () => {
  test('when check-bundle reads a type that is not in the table, it prints bad-type and exits with status 1', () => {
    const files = validBundle();
    files['en/practices/keep-required-keys-small.md'] = PRACTICE.replace('type: Practice', 'type: Opinion');
    const root = writeBundle(files);
    const run = spawnSync(process.execPath, [CLI, '--terms', fileURLToPath(new URL('../../i18n/terms.yaml', import.meta.url)), root], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /error bad-type en\/practices\/keep-required-keys-small\.md.*no reader purpose/);
  });
});
