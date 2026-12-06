import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const DIST = resolve(import.meta.dirname, '../../dist');

/** Every built HTML page except the 404 page, as the URL path it is served at. */
export function builtPages() {
  const urls = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name === 'index.html') urls.push(`/${relative(DIST, dir).split(sep).join('/')}/`.replace('//', '/'));
    }
  };
  walk(DIST);
  return urls.sort();
}

const htmlOf = (url) => readFileSync(join(DIST, url, 'index.html'), 'utf8');
const ENGLISH = /^\/(?!(ja|zh-hans|es|ko)\/)/;

/** The first English section index (a page listing other pages with their badges), or null if there is none yet. */
export function sectionIndexPage() {
  return builtPages().find((url) => url !== '/' && ENGLISH.test(url) && htmlOf(url).includes('class="entry"')) ?? null;
}

/** The English article with the most text, to see how a long page reads. */
export function longestArticle() {
  const articles = builtPages().filter((url) => url !== '/' && ENGLISH.test(url) && !htmlOf(url).includes('class="entry"'));
  return articles.sort((a, b) => htmlOf(b).length - htmlOf(a).length)[0] ?? null;
}
