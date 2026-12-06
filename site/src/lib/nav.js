/**
 * Reads the table of contents out of an index.md body: `##` headings become groups, list items that
 * contain a link become entries. Anything else in the file is ignored.
 * Returns [{ heading: string | null, items: [{ text, target }] }].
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
    const item = /^\s*[-*+]\s+\[([^\]]+)\]\(([^)\s]+)\)/.exec(line);
    if (item) {
      if (!current) {
        current = { heading: null, items: [] };
        groups.push(current);
      }
      current.items.push({ text: item[1], target: item[2] });
    }
  }
  return groups.filter((g) => g.items.length > 0);
}

/** Title of a file without frontmatter: its first level-one heading. */
export function firstHeading(markdown) {
  const match = /^#\s+(.+?)\s*#*$/m.exec(markdown);
  return match ? match[1] : null;
}
