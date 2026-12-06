import { parse } from 'yaml';

/**
 * Splits a Markdown file into its YAML frontmatter and body.
 * Returns { present: false } when the file does not start with a frontmatter block.
 * Returns { present: true, error } when the block exists but is not valid YAML or not a mapping.
 */
export function parseFrontmatter(text) {
  const block = locateFrontmatter(text);
  if (!block) return { present: false, body: text };
  let data;
  try {
    data = parse(block.raw);
  } catch (error) {
    return { present: true, error: firstLine(error.message), body: block.body };
  }
  if (data === null || data === undefined) data = {};
  if (typeof data !== 'object' || Array.isArray(data)) {
    return { present: true, error: 'frontmatter must be a YAML mapping', body: block.body };
  }
  return { present: true, data, body: block.body };
}

/** Finds the frontmatter block and returns the raw YAML text and where it sits in the file. */
export function locateFrontmatter(text) {
  const open = /^---[ \t]*\r?\n/.exec(text);
  if (!open) return null;
  const lineEnd = /\r?\n|$/g;
  let cursor = open[0].length;
  while (cursor <= text.length) {
    lineEnd.lastIndex = cursor;
    const match = lineEnd.exec(text);
    const line = text.slice(cursor, match.index);
    const next = match.index + match[0].length;
    if (/^---[ \t]*$/.test(line)) {
      return {
        raw: text.slice(open[0].length, cursor),
        closeStart: cursor,
        bodyStart: next,
        body: text.slice(next),
      };
    }
    if (match[0] === '') return null;
    cursor = next;
  }
  return null;
}

const firstLine = (message) => message.split('\n')[0];
