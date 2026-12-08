import { locateFrontmatter } from './frontmatter.js';

/** The longest sentence an English page may have, in words. The distribution it was chosen from is in the tone page. */
export const MAX_SENTENCE_WORDS = 50;

const ABBREVIATIONS = /\b(e\.g|i\.e|vs|etc|cf|approx)\./gi;
// An index line is a link to a page, a dash and the page's description: two units, not one sentence.
const INDEX_ENTRY = /^(\[[^\]]+\]\([^)]*\)) - /;
const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;

/**
 * Finds the sentences of an English page that run past `max` words.
 *
 * What counts: running text, list items and the frontmatter `description`. A code span, a URL and a link's
 * target each count as one word or none, so a command in backticks is one word. Headings, tables, fenced code
 * and the other frontmatter are not sentences and are skipped. A list item is its own sentence even without a
 * full stop; otherwise a sentence ends at . ! or ? followed by a space and a capital letter, quote or bracket.
 * Returns [{ line, words, text }] with the line number (1-based) where the sentence starts.
 */
export function longSentences(text, description, max = MAX_SENTENCE_WORDS) {
  const found = [];
  const check = (unit, line) => {
    for (const sentence of splitSentences(clean(unit.replace(INDEX_ENTRY, '$1. ')))) {
      const words = sentence.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
      if (words > max) found.push({ line, words, text: sentence });
    }
  };

  const block = locateFrontmatter(text);
  const lines = text.split('\n');
  let first = 0;
  if (block) {
    first = text.slice(0, block.bodyStart).split('\n').length - 1;
    if (typeof description === 'string' && description.trim()) {
      const at = lines.slice(0, first).findIndex((l) => l.startsWith('description:'));
      check(description, at < 0 ? 1 : at + 1);
    }
  }

  let unit = null;
  let fence = null;
  const flush = () => {
    if (unit) check(unit.text, unit.line);
    unit = null;
  };
  for (let i = first; i < lines.length; i += 1) {
    const raw = lines[i].replace(/\r$/, '');
    const marker = /^\s*(```+|~~~+)/.exec(raw);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null;
      continue;
    }
    if (marker) {
      flush();
      fence = marker[1];
      continue;
    }
    const line = raw.replace(/^(\s*>)+\s?/, '');
    if (line.trim() === '' || /^\s{0,3}#{1,6}\s/.test(line) || /^\s*\|/.test(line) || /^\s*<!--/.test(line)) {
      flush();
    } else if (LIST_ITEM.test(line)) {
      flush();
      unit = { line: i + 1, text: line.replace(LIST_ITEM, '') };
    } else if (unit) {
      unit.text += ` ${line.trim()}`;
    } else {
      unit = { line: i + 1, text: line.trim() };
    }
  }
  flush();
  return found;
}

function clean(unit) {
  return unit
    .replace(/``[^\n]*?``|`[^`\n]*`/g, 'Code')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[a-z][a-z0-9+.-]*:[^\s>]*>/gi, 'url')
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s<>()]+/gi, 'url')
    .replace(/[*_]{1,3}/g, '')
    .replace(ABBREVIATIONS, (m) => m.slice(0, -1))
    .replace(/\s+/g, ' ')
    .trim();
}

const splitSentences = (text) => (text ? text.split(/(?<=[.!?])\s+(?=["“'‘(\[]?[A-Z0-9])/) : []);
