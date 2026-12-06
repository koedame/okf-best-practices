import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../site.config.mjs';

const BUNDLE_DIR = resolve(process.cwd(), '../bundle');

/** Every file with the given extension under each language of the bundle, with the URL it is served at. */
export function bundleAssets(extension) {
  const found = [];
  for (const { dir } of LANGUAGES) {
    const root = join(BUNDLE_DIR, dir);
    const walk = (folder) => {
      for (const name of readdirSync(folder)) {
        const full = join(folder, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (name.endsWith(extension)) {
          const path = relative(root, full).split(sep).join('/');
          found.push({ url: `${dir === DEFAULT_LANGUAGE ? '' : `/${dir}`}/${path}`, file: full });
        }
      }
    };
    walk(root);
  }
  return found;
}
