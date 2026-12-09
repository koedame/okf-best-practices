import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { APIRoute } from 'astro';
import { getPages, getSourcePages } from '../../lib/bundle';
import { firstHeading } from '../../lib/nav.js';
import { getSkills } from '../../lib/skills.js';
import { absoluteUrl, markdownUrl, pageUrl } from '../../lib/urls.js';
import { SITE_URL } from '../../../site.config.mjs';

// What the MCP endpoint (worker/) knows about the guide: every page written in its own language and every skill file.
// The page text is in pages-<lang>.json next to this file.
export const GET: APIRoute = async () => {
  const staleTranslations = new Set((await getPages()).filter((p) => p.stale).map((p) => `${p.lang}/${p.path}`));
  const pages = (await getSourcePages())
    .map(({ lang, path, file, entry }) => {
      const bytes = readFileSync(file);
      const data = entry.data;
      return {
        lang,
        path,
        title: data.title ?? firstHeading(entry.body ?? '') ?? path,
        description: data.description ?? '',
        ...(data.type ? { type: data.type } : {}),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        ...(staleTranslations.has(`${lang}/${path}`) ? { stale: true } : {}),
        url: absoluteUrl(pageUrl(lang, path)),
        markdownUrl: absoluteUrl(markdownUrl(lang, path)),
        size: bytes.length,
        sha256: createHash('sha256').update(bytes).digest('hex'),
      };
    })
    .sort((a, b) => a.lang.localeCompare(b.lang) || a.path.localeCompare(b.path));

  const skills = getSkills().map(({ name, frontmatter, files }) => ({
    name,
    frontmatter,
    files: files.map(({ path, mimeType, size, sha256 }) => ({ path, mimeType, size, sha256 })),
  }));

  const manifest = { formatVersion: 1, site: SITE_URL, pages, skills };
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/json' } });
};
