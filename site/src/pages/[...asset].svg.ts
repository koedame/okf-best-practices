import { readFileSync } from 'node:fs';
import type { APIRoute, GetStaticPaths } from 'astro';
import { bundleAssets } from '../lib/assets.js';

// Figures that pages in the bundle point at, served at the same path they have in the bundle.
export const getStaticPaths = (() =>
  bundleAssets('.svg').map(({ url, file }) => ({ params: { asset: url.replace(/^\/|\.svg$/g, '') }, props: { file } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(readFileSync(props.file), { headers: { 'Content-Type': 'image/svg+xml' } });
