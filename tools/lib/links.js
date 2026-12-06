import { posix } from 'node:path';

/** Removes fenced code blocks and inline code so that links inside them are not followed. */
export function stripCode(markdown) {
  return markdown
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '')
    .replace(/`[^`\n]*`/g, '');
}

/** Returns the link targets of a Markdown body: inline links and images. */
export function extractLinks(markdown) {
  const text = stripCode(markdown);
  const targets = [];
  const inline = /!?\[[^\]]*\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
  for (const match of text.matchAll(inline)) {
    targets.push(match[1].replace(/^<|>$/g, ''));
  }
  return targets;
}

/**
 * Turns a link target into a path inside the bundle, or null when it does not point inside it
 * (external URL, in-page anchor, mailto, ...). `fromPath` is the bundle-relative path of the linking file.
 */
export function resolveLink(target, fromPath) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//') || target.startsWith('#')) return null;
  const clean = decodeURI(target.replace(/[?#].*$/, ''));
  if (clean === '') return null;
  const resolved = clean.startsWith('/')
    ? posix.normalize(clean)
    : posix.normalize(posix.join(posix.dirname(`/${fromPath}`), clean));
  return resolved.replace(/^\/+/, '');
}
