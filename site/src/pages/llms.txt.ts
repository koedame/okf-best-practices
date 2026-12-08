import type { APIRoute } from 'astro';
import { getNav, getPages } from '../lib/bundle';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../site.config.mjs';
import { absoluteUrl, markdownUrl, pageUrl } from '../lib/urls.js';

// https://llmstxt.org: a title, a short summary, and lists of links with one line each.
export const GET: APIRoute = async () => {
  const pages = await getPages();
  const home = pages.find((p) => p.lang === DEFAULT_LANGUAGE && p.path === 'index')!;
  const byUrl = new Map(pages.filter((p) => p.lang === DEFAULT_LANGUAGE).map((p) => [p.url, p]));

  const lines = [`# ${home.entry.data.title}`, '', `> ${home.entry.data.description}`, ''];
  lines.push(
    'Unofficial and community-maintained; the OKF specification is the normative source. ' +
      'Every page is available as Markdown at the same address with `.md` instead of the trailing slash.',
    '',
    `To use the guide from an agent, add the read-only MCP server at ${absoluteUrl('/mcp')} (Streamable HTTP, no sign-in) ` +
      'and install the okf-best-practices skill from https://github.com/koedame/okf-best-practices. ' +
      `The commands for Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode, Windsurf, Claude Desktop and ChatGPT are at ${absoluteUrl('/meta/use-with-agents.md')}.`,
    '',
  );

  const flatten = (items: any[]): any[] => items.flatMap((item) => [item, ...flatten(item.children)]);
  for (const group of await getNav(DEFAULT_LANGUAGE)) {
    lines.push(`## ${group.heading ?? 'Pages'}`, '');
    for (const item of flatten(group.items)) {
      const page = byUrl.get(item.url);
      const target = page ? absoluteUrl(markdownUrl(DEFAULT_LANGUAGE, page.path)) : absoluteUrl(item.url);
      lines.push(`- [${item.title}](${target})${page?.description ? `: ${page.description}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## Optional', '');
  for (const language of LANGUAGES) {
    const archive = absoluteUrl(`/bundle/okf-best-practices-${language.dir}.tar.gz`);
    lines.push(`- [The whole guide in ${language.name} as an archive of Markdown files](${archive})`);
  }
  for (const language of LANGUAGES.filter((l) => l.dir !== DEFAULT_LANGUAGE)) {
    lines.push(`- [${language.name} translation](${absoluteUrl(pageUrl(language.dir, 'index'))})`);
  }
  lines.push('');

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
