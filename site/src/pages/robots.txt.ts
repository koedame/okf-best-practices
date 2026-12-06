import type { APIRoute } from 'astro';
import { absoluteUrl } from '../lib/urls.js';

export const GET: APIRoute = () =>
  new Response(
    ['User-agent: *', 'Content-Signal: search=yes, ai-input=yes, ai-train=yes', 'Allow: /', '', `Sitemap: ${absoluteUrl('/sitemap.xml')}`, ''].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
