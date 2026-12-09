// The text the search form looks through: one entry per page of a language, built when the site is built.

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;

/** A page body as plain text: no frontmatter, no Markdown or HTML marks, one line of single spaces. */
export function plainText(markdown) {
  return markdown
    .replace(FRONTMATTER, '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^\s*(```|~~~).*$/gm, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+)/gm, '')
    .replace(/^[\s|:-]+$/gm, ' ')
    .replace(/[`*_|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** One search entry from a page's frontmatter data and Markdown text, or null for a file that has no title (log.md). */
export function searchEntry({ url, data, text }) {
  if (typeof data.title !== 'string' || data.title.trim() === '') return null;
  return {
    url,
    title: data.title.trim(),
    description: typeof data.description === 'string' ? data.description.trim() : '',
    tags: Array.isArray(data.tags) ? data.tags.join(' ') : '',
    body: plainText(text),
  };
}
