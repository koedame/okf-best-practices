import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { hasFrontmatter, isPublishable } from '../../src/lib/publishable.js';

describe('which bundle files are published as pages', () => {
  test('when a file has no frontmatter, it is not published', () => {
    assert.equal(isPublishable('tasks.md', '# Tasks\n\n- [ ] one\n'), false);
  });

  test('when a file has only a title in its frontmatter, it is published (check-bundle reports the missing keys)', () => {
    assert.equal(isPublishable('tasks.md', '---\ntitle: Tasks\n---\n\n# Tasks\n'), true);
  });

  test('when a file has frontmatter with a type, it is published', () => {
    assert.equal(isPublishable('start/what-is-okf.md', '---\ntype: Concept\ntitle: A\ndescription: B\n---\nbody\n'), true);
  });

  test('when a file is index.md or log.md without frontmatter, it is published, in any directory', () => {
    for (const path of ['index.md', 'log.md', 'start/index.md', 'start/log.md']) assert.equal(isPublishable(path, '# List\n'), true, path);
  });

  test('when a file starts with a --- line but never closes it, it has no frontmatter', () => {
    assert.equal(hasFrontmatter('---\ntitle: A\n\nbody\n'), false);
  });

  test('when the frontmatter does not start on the first line, the file has none', () => {
    assert.equal(hasFrontmatter('\n---\ntitle: A\n---\n'), false);
  });

  test('when the file uses CRLF line endings, its frontmatter is still found', () => {
    assert.equal(hasFrontmatter('---\r\ntitle: A\r\n---\r\nbody\r\n'), true);
  });
});
