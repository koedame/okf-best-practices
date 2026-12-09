import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { plainText, searchEntry } from '../../src/lib/search-index.js';

// public/search.js is a plain script for the browser; run it in a context that has no page, which leaves the search functions.
const sandbox = { window: {}, document: { getElementById: () => null, querySelector: () => null } };
sandbox.window = sandbox;
createContext(sandbox);
runInContext(readFileSync(new URL('../../public/search.js', import.meta.url), 'utf8'), sandbox);
const { prepare, rank } = sandbox.okfSearch;

const page = (title, description, tags = '', body = '') => ({ url: `/${title}/`, title, description, tags, body });
const titlesOf = (pages, query) => Array.from(rank(prepare(pages), query), (p) => p.title);

describe('the text of a page for the search', () => {
  test('when a page has frontmatter, links, code marks and tables, only the words remain', () => {
    const text = plainText('---\ntitle: X\n---\n# Heading\n\nSome `code` and a [link](https://example.com/a.md) in **bold**.\n\n| a | b |\n|---|---|\n| c | d |\n\n```js\nlet x;\n```\n');
    assert.equal(text, 'Heading Some code and a link in bold . a b c d let x;');
  });

  test('when a file has no title, it has no search entry', () => {
    assert.equal(searchEntry({ url: '/log/', data: {}, text: 'Entries' }), null);
  });

  test('when a file has a title, the entry carries its title, description, tags and text', () => {
    const entry = searchEntry({ url: '/a/', data: { title: ' A ', description: 'About A', tags: ['x', 'y'] }, text: '---\ntitle: A\n---\nBody' });
    assert.deepEqual(entry, { url: '/a/', title: 'A', description: 'About A', tags: 'x y', body: 'Body' });
  });
});

describe('ranking the pages of one language', () => {
  const pages = [
    page('Links', 'How pages point at each other', 'links', 'A link is a path.'),
    page('Frontmatter', 'The block at the top of a file', 'yaml', 'Links in frontmatter are paths too.'),
  ];

  test('when the word is in a title and in a text, the title comes first', () => {
    assert.deepEqual(titlesOf(pages, 'links'), ['Links', 'Frontmatter']);
  });

  test('when there are two words, only a page that has both is found', () => {
    assert.deepEqual(titlesOf(pages, 'links yaml'), ['Frontmatter']);
  });

  test('when the case or the width of the letters differs, the page is still found', () => {
    assert.deepEqual(titlesOf(pages, 'ＦＲＯＮＴＭＡＴＴＥＲ'), ['Frontmatter']);
  });

  test('when nothing matches or the query is blank, nothing is found', () => {
    assert.deepEqual(titlesOf(pages, 'zzz'), []);
    assert.deepEqual(titlesOf(pages, '  　 '), []);
  });

  test('when the query is a part of a Japanese phrase written without spaces, the page is found', () => {
    const ja = [page('決定論と柔らかさの分担', '機械で確かめる部分と判断する部分を分ける。'), page('リンクの書き方', '相対パスで書く。')];
    assert.deepEqual(titlesOf(ja, '柔らかさ'), ['決定論と柔らかさの分担']);
    assert.deepEqual(titlesOf(ja, '確かめる 分ける'), ['決定論と柔らかさの分担']);
  });
});
