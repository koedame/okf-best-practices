import { posix } from 'node:path';

// OKF v0.3 §3.2: a Markdown file without frontmatter is not a concept; a reader skips it. The two reserved names are
// the exception: index.md and log.md are part of the bundle's structure and have no frontmatter (the root index.md has it).
const RESERVED = new Set(['index.md', 'log.md']);

/** True when the text starts with a frontmatter block: a `---` line, and later another `---` line. Same rule as tools/lib/frontmatter.js (the site job does not install the tools/ dependencies, so it is not imported). */
export function hasFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (!/^---[ \t]*$/.test(lines[0])) return false;
  return lines.slice(1).some((line) => /^---[ \t]*$/.test(line));
}

/** Whether a bundle file is published as a page. `path` is relative to its language directory ('start/what-is-okf.md'). */
export function isPublishable(path, text) {
  return RESERVED.has(posix.basename(path)) || hasFrontmatter(text);
}
