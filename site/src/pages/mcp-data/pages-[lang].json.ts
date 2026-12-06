import { readFileSync } from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getSourcePages } from '../../lib/bundle';
import { LANGUAGES } from '../../../site.config.mjs';

// The Markdown text of every page of one language, keyed by bundle path, for the MCP endpoint's search and get_page.
export const getStaticPaths = (() => LANGUAGES.map(({ dir }) => ({ params: { lang: dir } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const texts: Record<string, string> = {};
  for (const page of await getSourcePages()) {
    if (page.lang === params.lang) texts[page.path] = readFileSync(page.file, 'utf8');
  }
  return new Response(JSON.stringify(texts), { headers: { 'Content-Type': 'application/json' } });
};
