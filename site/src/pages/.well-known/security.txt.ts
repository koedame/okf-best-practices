import type { APIRoute } from 'astro';
import { SECURITY_REPORT_URL } from '../../../site.config.mjs';
import { absoluteUrl } from '../../lib/urls.js';

export const GET: APIRoute = () =>
  new Response(
    [
      `Contact: ${SECURITY_REPORT_URL}`,
      'Expires: 2027-11-30T00:00:00.000Z',
      'Preferred-Languages: en, ja',
      `Canonical: ${absoluteUrl('/.well-known/security.txt')}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
