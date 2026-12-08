import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { longSentences, MAX_SENTENCE_WORDS } from '../lib/sentences.js';

const words = (n, word = 'word') => Array.from({ length: n }, () => word).join(' ');
const sentence = (n) => `Word ${words(n - 1)}.`;
const page = (body, description = 'Short.') => `---\ntype: Practice\ntitle: T\ndescription: ${description}\n---\n${body}\n`;
const long = (text, description) => longSentences(text, description);

describe('the limit on the length of an English sentence', () => {
  test('when a sentence has exactly the limit, it is accepted', () => {
    assert.deepEqual(long(page(`${words(MAX_SENTENCE_WORDS)}.`)), []);
  });

  test('when a sentence has one word more than the limit, it is reported with its line and length', () => {
    const found = long(page(`First line.\n\n${words(MAX_SENTENCE_WORDS + 1)}.`));
    assert.equal(found.length, 1);
    assert.equal(found[0].words, MAX_SENTENCE_WORDS + 1);
    assert.equal(found[0].line, 8);
  });

  test('when a long paragraph is made of short sentences, it is accepted', () => {
    const body = Array.from({ length: 20 }, () => sentence(10)).join(' ');
    assert.deepEqual(long(page(body)), []);
  });

  test('when a sentence is long only because of lines wrapped inside one paragraph, the lines are counted as one sentence', () => {
    const body = `${words(30)}\n${words(30)}.`;
    assert.equal(long(page(body)).length, 1);
  });

  test('when a sentence ends in ? or ! followed by a capital, the next sentence is counted separately', () => {
    const body = `Word ${words(29)}? Word ${words(29)}! Word ${words(29)}.`;
    assert.deepEqual(long(page(body)), []);
  });

  test('when the next sentence starts with a digit, it is counted separately', () => {
    assert.deepEqual(long(page(`${words(30)}. 31% of ${words(30)}.`)), []);
  });

  test('when an abbreviation such as e.g. sits inside a sentence, it does not end the sentence', () => {
    assert.equal(long(page(`${words(30)} (e.g. ${words(25)}).`)).length, 1);
  });
});

describe('what counts as a sentence', () => {
  test('when a list item has no full stop, each item is its own sentence', () => {
    const items = Array.from({ length: 5 }, () => `- ${words(30)}`).join('\n');
    assert.deepEqual(long(page(items)), []);
  });

  test('when a list item is over the limit, it is reported at the line of the item', () => {
    const found = long(page(`- short\n- ${words(60)}`));
    assert.equal(found.length, 1);
    assert.equal(found[0].line, 7);
  });

  test('when an index line is a link, a dash and a description, the title and the description are counted apart', () => {
    const entry = `* [${sentence(20).replace(/\.$/, '')}](page.md) - ${sentence(40)}`;
    assert.deepEqual(long(page(entry)), []);
  });

  test('when a code span or a URL sits in a sentence, each counts as one word', () => {
    const body = `${words(40)} \`a long command with many words inside it\` https://example.com/a/very/long/path ${words(5)}.`;
    assert.deepEqual(long(page(body)), []);
  });

  test('when a link has a long target, only its text is counted', () => {
    assert.deepEqual(long(page(`${words(45)} [text](../a/b/c/${'d'.repeat(200)}.md).`)), []);
  });

  test('when the long text is in a heading, a table, or fenced code, it is not a sentence', () => {
    const body = `# ${words(80)}\n\n| ${words(80)} |\n\n\`\`\`\n${words(80)}.\n\`\`\`\n`;
    assert.deepEqual(long(page(body)), []);
  });

  test('when the long text is in the frontmatter but is not the description, it is not a sentence', () => {
    const text = `---\ntype: Practice\ntitle: ${words(80)}\ndescription: Short.\n---\nBody.\n`;
    assert.deepEqual(long(text, 'Short.'), []);
  });

  test('when the description is over the limit, it is reported at the line of the description key', () => {
    const found = long(page('Body.', `${words(60)}.`), `${words(60)}.`);
    assert.equal(found.length, 1);
    assert.equal(found[0].line, 4);
  });

  test('when the text has no frontmatter, the whole text is read', () => {
    assert.equal(longSentences(`# Log\n\n- ${words(60)}\n`, undefined).length, 1);
  });
});
