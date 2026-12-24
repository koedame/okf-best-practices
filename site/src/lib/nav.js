const SEPARATOR = '[:\\uFF1A\\u2013\\u2014-]';
export const LINK_ITEM = /^\s*[-*+]\s+\[([^\]]+)\]\(([^)\s]+)\)/;
const ENTRY = new RegExp(`${LINK_ITEM.source}(?:\\s*${SEPARATOR}\\s*(.+?))?\\s*$`);

export const descriptionOf = (text) => text.replace(new RegExp(`^\\s*${SEPARATOR}\\s*`), '');

/**
 * Reads the table of contents out of an index.md body: `##` headings become groups, list items that
 * contain a link become entries. Text after the link, past a separating colon or dash, is the entry's description.
 * Anything else in the file is ignored.
 * Returns [{ heading: string | null, items: [{ text, target, description? }] }].
 */
export function parseIndex(markdown) {
  const groups = [];
  let current = null;
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const heading = /^#{2,6}\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      current = { heading: heading[1], items: [] };
      groups.push(current);
      continue;
    }
    const item = ENTRY.exec(line);
    if (item) {
      if (!current) {
        current = { heading: null, items: [] };
        groups.push(current);
      }
      const entry = { text: item[1], target: item[2] };
      if (item[3]) entry.description = item[3];
      current.items.push(entry);
    }
  }
  return groups.filter((g) => g.items.length > 0);
}

/** Title of a file without frontmatter: its first level-one heading. */
export function firstHeading(markdown) {
  const match = /^#\s+(.+?)\s*#*$/m.exec(markdown);
  return match ? match[1] : null;
}
