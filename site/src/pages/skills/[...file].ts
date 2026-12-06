import type { APIRoute, GetStaticPaths } from 'astro';
import { getSkills } from '../../lib/skills.js';

// The skill files as they are in skills/, for installing by hand and for the MCP endpoint to read.
export const getStaticPaths = (() =>
  getSkills().flatMap(({ name, files }) =>
    files.map((file) => ({ params: { file: `${name}/${file.path}` }, props: { bytes: file.bytes, mimeType: file.mimeType } })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(props.bytes, { headers: { 'Content-Type': `${props.mimeType}; charset=utf-8` } });
