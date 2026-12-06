import { readFileSync } from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getSourcePages } from '../lib/bundle';
import { DEFAULT_LANGUAGE } from '../../site.config.mjs';

// The Markdown source of every page, at the path it has in the bundle (English without a prefix).
export const getStaticPaths = (async () => {
  const sources = await getSourcePages();
  return sources.map(({ lang, path, file }) => ({
    params: { slug: lang === DEFAULT_LANGUAGE ? path : `${lang}/${path}` },
    props: { file },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(readFileSync(props.file), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
