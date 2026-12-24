import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { parseIndex, descriptionOf } from '../../src/lib/nav.js';
import { mergeNav } from '../../src/lib/merge-nav.js';
import { unreadableIndex } from '../../src/lib/unreadable-index.js';

describe('reading an index.md written with full-width punctuation', () => {
  const zh = [
    '## 从这里开始',
    '',
    '- [从这里开始](/start/index.md)：本节介绍 OKF 是什么。',
    '- [采用](/adopt/index.md)：本节讲采用。',
    '',
  ].join('\n');

  test('when a link is followed by a full-width colon, the text after it is the description', () => {
    assert.deepEqual(parseIndex(zh), [
      {
        heading: '从这里开始',
        items: [
          { text: '从这里开始', target: '/start/index.md', description: '本节介绍 OKF 是什么。' },
          { text: '采用', target: '/adopt/index.md', description: '本节讲采用。' },
        ],
      },
    ]);
  });

  test('when a description starts with any separator the index accepts, the separator is dropped', () => {
    for (const separator of [':', '：', '–', '—', '-']) {
      assert.equal(descriptionOf(`${separator} text`), 'text', separator);
    }
    assert.equal(descriptionOf('text'), 'text');
  });
});

describe('finding an index.md that lists links but yields no entries', () => {
  test('when a list item has a link that no entry was read from, the index is unreadable', () => {
    assert.equal(unreadableIndex('## A\n\n- [A](/a.md)；说明\n'), true);
  });

  test('when every link item became an entry, the index is readable', () => {
    assert.equal(unreadableIndex('## A\n\n- [A](/a.md)：说明\n'), false);
  });

  test('when the index has no list of links at all, it is not reported', () => {
    assert.equal(unreadableIndex('# Log\n\nNothing here.\n'), false);
  });
});

describe('filling a language\'s table of contents from the English one', () => {
  const item = (path, extra = {}) => ({ path, text: path, title: path, url: `/ja/${path}/`, children: [], ...extra });
  const group = (heading, ...items) => ({ heading, items });
  const paths = (nav) => nav.map((g) => [g.heading, g.items.map((i) => i.path)]);

  test('when the language lists every page the English index lists, it is left as it is', () => {
    const own = [group('はじめに', item('a'), item('b'))];
    const english = [group('Start', item('a'), item('b'))];
    assert.deepEqual(mergeNav(own, english), own);
  });

  test('when a page is missing inside a group, it is put after the page that precedes it in English and marked English only', () => {
    const own = [group('はじめに', item('a'), item('c'))];
    const english = [group('Start', item('a'), item('b'), item('c'))];
    const merged = mergeNav(own, english);
    assert.deepEqual(paths(merged), [['はじめに', ['a', 'b', 'c']]]);
    assert.equal(merged[0].items[1].englishOnly, true);
    assert.equal(merged[0].items[0].englishOnly, undefined);
  });

  test('when the missing page is first in English, it goes first', () => {
    const merged = mergeNav([group('G', item('b'))], [group('G', item('a'), item('b'))]);
    assert.deepEqual(paths(merged), [['G', ['a', 'b']]]);
  });

  test('when a whole group is missing, it is added at the English position with the English heading', () => {
    const own = [group('はじめに', item('a')), group('採用', item('c'))];
    const english = [group('Checklist', item('x')), group('Start', item('a')), group('Adopt', item('c'))];
    const merged = mergeNav(own, english);
    assert.deepEqual(paths(merged), [['Checklist', ['x']], ['はじめに', ['a']], ['採用', ['c']]]);
    assert.equal(merged[0].headingEnglish, true);
    assert.equal(merged[1].headingEnglish, undefined);
  });

  test('when a group in the middle is missing, it comes after the group that precedes it in English', () => {
    const own = [group('A', item('a')), group('C', item('c'))];
    const english = [group('A', item('a')), group('B', item('b')), group('C', item('c'))];
    assert.deepEqual(paths(mergeNav(own, english)).map(([h]) => h), ['A', 'B', 'C']);
  });

  test('when a section lacks a child page, the child is added inside the section', () => {
    const own = [group('G', item('s', { children: [item('s1')] }))];
    const english = [group('G', item('s', { children: [item('s1'), item('s2')] }))];
    const merged = mergeNav(own, english);
    assert.deepEqual(merged[0].items[0].children.map((c) => c.path), ['s1', 's2']);
    assert.equal(merged[0].items[0].children[1].englishOnly, true);
  });

  test('when the page is missing from the index but the language has it translated, it is added without the English only mark', () => {
    const own = [group('G', item('a'))];
    const english = [group('G', item('a'), item('b'))];
    const merged = mergeNav(own, english, (path) => path === 'b');
    assert.equal(merged[0].items[1].englishOnly, undefined);
  });

  test('when the inputs are merged, they are not changed', () => {
    const own = [group('G', item('a'))];
    const english = [group('G', item('a'), item('b'))];
    const before = JSON.stringify(own);
    mergeNav(own, english);
    assert.equal(JSON.stringify(own), before);
  });
});
