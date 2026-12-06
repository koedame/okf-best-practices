import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { pageUrl, markdownUrl, bundleLinkToUrl } from '../../src/lib/urls.js';
import { parseIndex, firstHeading } from '../../src/lib/nav.js';

describe('page URLs', () => {
  test('when the language is English, the URL has no language prefix', () => {
    assert.equal(pageUrl('en', 'start/what-is-okf'), '/start/what-is-okf/');
    assert.equal(pageUrl('en', 'index'), '/');
  });

  test('when the language is not English, the URL starts with the language directory', () => {
    assert.equal(pageUrl('ja', 'start/what-is-okf'), '/ja/start/what-is-okf/');
    assert.equal(pageUrl('zh-hans', 'index'), '/zh-hans/');
  });

  test('when the page is a nested index, the URL is its directory', () => {
    assert.equal(pageUrl('en', 'practices/index'), '/practices/');
    assert.equal(pageUrl('ko', 'practices/index'), '/ko/practices/');
  });

  test('when the Markdown source is asked for, it sits at the bundle path with .md', () => {
    assert.equal(markdownUrl('en', 'start/what-is-okf'), '/start/what-is-okf.md');
    assert.equal(markdownUrl('ja', 'index'), '/ja/index.md');
  });
});

describe('links between bundle pages', () => {
  test('when a link starts with a slash, it is read from the bundle root', () => {
    assert.equal(bundleLinkToUrl('/start/what-is-okf.md', 'ja', 'practices/x.md'), '/ja/start/what-is-okf/');
  });

  test('when a link is relative, it is read from the directory of the file that contains it', () => {
    assert.equal(bundleLinkToUrl('other.md', 'en', 'practices/x.md'), '/practices/other/');
    assert.equal(bundleLinkToUrl('../start/what-is-okf.md', 'en', 'practices/x.md'), '/start/what-is-okf/');
  });

  test('when a link points at an index.md, it becomes the directory URL', () => {
    assert.equal(bundleLinkToUrl('/index.md', 'ko', 'a.md'), '/ko/');
    assert.equal(bundleLinkToUrl('/practices/index.md', 'en', 'a.md'), '/practices/');
  });

  test('when a link has a fragment, the fragment is kept', () => {
    assert.equal(bundleLinkToUrl('/start/what-is-okf.md#why', 'en', 'a.md'), '/start/what-is-okf/#why');
  });

  test('when a link is external, an anchor, or not a Markdown page, it is left alone', () => {
    for (const target of ['https://example.com/a.md', '#top', 'mailto:a@example.com', '/images/a.png', '//example.com/a.md']) {
      assert.equal(bundleLinkToUrl(target, 'en', 'a.md'), null, target);
    }
  });
});

describe('the table of contents', () => {
  const index = `# Title

Intro text with [a link](/ignored.md).

## Start here

- [What is OKF?](/start/what-is-okf.md): an introduction.
- plain item without a link

## Practices

* [Keep keys small](/practices/keep-required-keys-small.md)

\`\`\`
## Not a heading
- [fenced](/x.md)
\`\`\`
`;

  test('when the index has headings and link items, they become groups of entries', () => {
    assert.deepEqual(parseIndex(index), [
      { heading: 'Start here', items: [{ text: 'What is OKF?', target: '/start/what-is-okf.md', description: 'an introduction.' }] },
      { heading: 'Practices', items: [{ text: 'Keep keys small', target: '/practices/keep-required-keys-small.md' }] },
    ]);
  });

  test('when an entry has text after the link, the text past the colon or dash is its description', () => {
    assert.deepEqual(parseIndex('- [A](a.md) - First page.\n* [B](b.md): Second page.\n- [C](c.md) \u2014 Third.\n')[0].items, [
      { text: 'A', target: 'a.md', description: 'First page.' },
      { text: 'B', target: 'b.md', description: 'Second page.' },
      { text: 'C', target: 'c.md', description: 'Third.' },
    ]);
  });

  test('when links come before any heading, they form a group without a heading', () => {
    assert.deepEqual(parseIndex('- [A](a.md)\n'), [{ heading: null, items: [{ text: 'A', target: 'a.md' }] }]);
  });

  test('when a file has no frontmatter, its title is the first level-one heading', () => {
    assert.equal(firstHeading('Intro\n\n# Log\n\n## Later\n'), 'Log');
    assert.equal(firstHeading('no heading'), null);
  });
});
