import { readFileSync } from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getSourcePages } from '../../lib/bundle';
import { searchEntry } from '../../lib/search-index.js';
import { pageUrl } from '../../lib/urls.js';
import { LANGUAGES } from '../../../site.config.mjs';

// What the search form of one language looks through. Only pages written in that language are in it, so a search
// in Japanese finds Japanese pages and never the English text a missing translation would show.
export const getStaticPaths = (() => LANGUAGES.map(({ dir }) => ({ params: { lang: dir } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const entries = (await getSourcePages())
    .filter((page) => page.lang === params.lang)
    .map((page) => searchEntry({ url: pageUrl(page.lang, page.path), data: page.entry.data, text: readFileSync(page.file, 'utf8') }))
    .filter((entry) => entry !== null)
    .sort((a, b) => a.url.localeCompare(b.url));
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } });
};
