import { readdirSync, statSync } from 'node:fs';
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
