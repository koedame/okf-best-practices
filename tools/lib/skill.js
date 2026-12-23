// Checks for the agent skills under skills/ and the manifests that let each agent install them from this repository:
// .claude-plugin/ (Claude Code, GitHub Copilot CLI), plugin.json and .agents/plugins/ (Codex, and agents that read the
// Agent Plugins format), gemini-extension.json (Gemini CLI) and server.json (the MCP Registry listing).
// The skill rules follow the Agent Skills format: https://agentskills.io/specification
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { parseFrontmatter } from './frontmatter.js';
import { stripCode } from './links.js';

export const SITE = 'https://okf-best-practices.koeda.me/';
const TRANSLATIONS = ['ja', 'zh-hans', 'es', 'ko'];
// Addresses on the site that are not bundle pages.
const SITE_FILES = new Set(['llms.txt']);
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KEYS = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools', 'disable-model-invocation']);
const MAX_BODY_LINES = 500;
const MCP_URL = `${SITE}mcp`;
const AGENT_PLUGINS_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const REGISTRY_SCHEMA = 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json';
// The name the guide is listed under in the MCP Registry. io.github.<organization> is proved by the publish workflow
// running in a repository of that organization.
const REGISTRY_NAME = 'io.github.koedame/okf-best-practices';
const REGISTRY_DESCRIPTION_MAX = 100;
const CODEX_INSTALLATION = new Set(['AVAILABLE', 'INSTALLED_BY_DEFAULT', 'NOT_AVAILABLE']);

/** Lists the files under `dir` as paths relative to it, skipping dot-files. */
export function walk(dir, prefix = '') {
  const files = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) continue;
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...walk(dir, path));
    else files.push(path);
  }
  return files;
}

/** Inline links and autolinks of a Markdown text, outside code. */
export function links(markdown) {
  const text = stripCode(markdown);
  const found = [];
  for (const match of text.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g)) {
    found.push(match[1].replace(/^<|>$/g, ''));
  }
  for (const match of text.matchAll(/<(https?:\/\/[^>\s]+)>/g)) found.push(match[1]);
  return found;
}

/** Heading anchors as GitHub renders them. */
function anchors(markdown) {
  const result = new Set();
  for (const match of stripCode(markdown).matchAll(/^#{1,6}[ \t]+(.+?)[ \t#]*$/gm)) {
    result.add(match[1].toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-'));
  }
  return result;
}

/** Maps a guide URL to the bundle file it is built from, or null for a known non-page address. */
export function bundleFileFor(url) {
  let path = decodeURI(url.slice(SITE.length).replace(/[?#].*$/, ''));
  if (SITE_FILES.has(path)) return null;
  let lang = 'en';
  const first = path.split('/')[0];
  if (TRANSLATIONS.includes(first)) {
    lang = first;
    path = path.slice(first.length + 1);
  }
  if (path === '') return `bundle/${lang}/index.md`;
  if (path.endsWith('/')) return `bundle/${lang}/${path.slice(0, -1)}.md`;
  if (path.endsWith('.md')) return `bundle/${lang}/${path}`;
  return `bundle/${lang}/${path}.md`;
}

function checkFrontmatter(report, path, dirName, text) {
  const fm = parseFrontmatter(text);
  if (!fm.present || fm.error) {
    report('skill-frontmatter', path, fm.error ?? 'SKILL.md must start with YAML frontmatter');
    return null;
  }
  const data = fm.data;
  if (typeof data.name !== 'string' || !NAME.test(data.name) || data.name.length > 64) {
    report('skill-name', path, 'name must be 1-64 lowercase letters, digits and single hyphens');
  } else if (data.name !== dirName) {
    report('skill-name', path, `name "${data.name}" must equal the directory name "${dirName}"`);
  }
  if (typeof data.description !== 'string' || data.description.trim() === '' || data.description.length > 1024) {
    report('skill-description', path, 'description must be a non-empty string of at most 1024 characters');
  }
  if (data.compatibility !== undefined && (typeof data.compatibility !== 'string' || data.compatibility.length > 500)) {
    report('skill-compatibility', path, 'compatibility must be a string of at most 500 characters');
  }
  if (data.metadata !== undefined) {
    const ok = typeof data.metadata === 'object' && data.metadata !== null && !Array.isArray(data.metadata)
      && Object.values(data.metadata).every((value) => typeof value === 'string');
    if (!ok) report('skill-metadata', path, 'metadata must map keys to strings; quote values such as "0.3"');
  }
  if (data['disable-model-invocation'] !== undefined && typeof data['disable-model-invocation'] !== 'boolean') {
    report('skill-disable-model-invocation', path, 'disable-model-invocation must be true or false, without quotes');
  }
  for (const key of Object.keys(data)) {
    if (!KEYS.has(key)) report('skill-unknown-key', path, `"${key}" is not a SKILL.md frontmatter key; put it under metadata`);
  }
  const lines = fm.body.split('\n').length;
  if (lines >= MAX_BODY_LINES) report('skill-too-long', path, `the body has ${lines} lines; keep it under ${MAX_BODY_LINES} and move detail to references/`);
  return fm;
}

function checkSkill(root, dirName, report) {
  const base = `skills/${dirName}`;
  const dir = join(root, base);
  const files = walk(dir);
  if (!files.includes('SKILL.md')) {
    report('skill-missing', `${base}/SKILL.md`, 'every skill directory needs a SKILL.md');
    return;
  }
  const texts = new Map(files.filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
  checkFrontmatter(report, `${base}/SKILL.md`, dirName, texts.get('SKILL.md'));

  const reached = new Set(['SKILL.md']);
  const queue = ['SKILL.md'];
  while (queue.length > 0) {
    const from = queue.shift();
    for (const target of links(texts.get(from))) {
      const where = `${base}/${from}`;
      if (target.startsWith(SITE)) {
        const file = bundleFileFor(target);
        if (file && !existsSync(join(root, file))) report('skill-broken-site-link', where, `${target} has no page in the bundle (${file})`);
        continue;
      }
      if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) continue;
      const [rawPath, fragment] = target.split('#');
      const resolved = rawPath === '' ? from : posix.normalize(posix.join(posix.dirname(from), decodeURI(rawPath)));
      if (resolved.startsWith('../') || resolved.startsWith('/')) {
        report('skill-outside-link', where, `${target} leaves the skill directory; the skill must work when copied on its own`);
        continue;
      }
      if (!files.includes(resolved)) {
        report('skill-broken-link', where, `${target} does not exist`);
        continue;
      }
      if (fragment && texts.has(resolved) && !anchors(texts.get(resolved)).has(fragment)) {
        report('skill-broken-anchor', where, `${target}: ${resolved} has no heading "#${fragment}"`);
      }
      if (!reached.has(resolved)) {
        reached.add(resolved);
        if (texts.has(resolved)) queue.push(resolved);
      }
    }
  }
  for (const file of files) {
    if (!reached.has(file)) report('skill-unreferenced-file', `${base}/${file}`, 'no link from SKILL.md leads here; link it or remove it');
  }
}

function readJson(root, path, report, code) {
  const full = join(root, path);
  if (!existsSync(full)) {
    report(code, path, 'file is missing');
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (error) {
    report(code, path, `not valid JSON: ${error.message}`);
    return null;
  }
}

/** The Agent Plugins manifest (read by Codex and others), its Codex marketplace and the Gemini CLI extension. */
function checkAgentManifests(root, report, claudePlugin) {
  const pluginPath = 'plugin.json';
  const marketPath = '.agents/plugins/marketplace.json';
  const geminiPath = 'gemini-extension.json';
  const plugin = readJson(root, pluginPath, report, 'agent-manifest');
  const market = readJson(root, marketPath, report, 'agent-marketplace');
  const gemini = readJson(root, geminiPath, report, 'agent-manifest');

  if (plugin) {
    if (plugin.$schema !== AGENT_PLUGINS_SCHEMA) report('agent-manifest', pluginPath, `$schema must be ${AGENT_PLUGINS_SCHEMA}`);
    if (typeof plugin.name !== 'string' || !NAME.test(plugin.name)) report('agent-manifest', pluginPath, 'name must be lowercase letters, digits and hyphens');
    // Same rule as the Claude Code manifests: without a version, every commit is a new version.
    if ('version' in plugin) report('plugin-version', pluginPath, 'leave version out so that each commit is a new version');
  }
  if (market && plugin) {
    const entries = Array.isArray(market.plugins) ? market.plugins : [];
    const entry = entries.find((e) => e?.name === plugin.name);
    if (typeof market.name !== 'string') report('agent-marketplace', marketPath, 'name is required');
    if (!entry) {
      report('agent-marketplace', marketPath, `no entry is named "${plugin.name}" as in plugin.json`);
    } else {
      if (entry.source?.source !== 'local' || entry.source?.path !== './') {
        report('agent-marketplace', marketPath, `"${entry.name}" must use source {"source": "local", "path": "./"}: the plugin is the repository root`);
      }
      if (!CODEX_INSTALLATION.has(entry.policy?.installation) || typeof entry.policy?.authentication !== 'string') {
        report('agent-marketplace', marketPath, `"${entry.name}" needs policy.installation (${[...CODEX_INSTALLATION].join(', ')}) and policy.authentication`);
      }
    }
  }
  if (gemini) {
    if (typeof gemini.name !== 'string' || !NAME.test(gemini.name)) {
      report('agent-manifest', geminiPath, 'name must be lowercase letters, digits and hyphens');
    } else if (plugin && gemini.name !== plugin.name) {
      report('agent-manifest', geminiPath, `name "${gemini.name}" must equal the name in plugin.json ("${plugin.name}")`);
    }
    // Gemini CLI refuses an extension without a version, unlike the other manifests.
    if (typeof gemini.version !== 'string' || gemini.version === '') report('agent-manifest', geminiPath, 'version is required by Gemini CLI');
    const servers = gemini.mcpServers;
    if (typeof servers !== 'object' || servers === null || Object.keys(servers).length === 0) {
      report('agent-mcp', geminiPath, 'mcpServers must list the guide\'s MCP server so that the extension installs it with the skill');
    } else {
      for (const [name, server] of Object.entries(servers)) {
        if ('httpUrl' in server) report('agent-mcp', geminiPath, `"${name}" uses httpUrl, which Gemini CLI has deprecated; use url with type "http"`);
        else if (server.url !== MCP_URL || server.type !== 'http') report('agent-mcp', geminiPath, `"${name}" must be {"url": "${MCP_URL}", "type": "http"}`);
      }
    }
  }
  // One description for every agent that lists the skill.
  const described = [['.claude-plugin/plugin.json', claudePlugin], [pluginPath, plugin], [geminiPath, gemini]].filter(([, m]) => m);
  const first = described[0];
  for (const [path, manifest] of described.slice(1)) {
    if (manifest.description !== first[1].description) report('agent-description', path, `description differs from ${first[0]}; keep one description for every agent`);
  }
}

/** server.json, the listing in the MCP Registry (https://modelcontextprotocol.io/registry/remote-servers). */
function checkRegistryListing(root, report) {
  const path = 'server.json';
  const listing = readJson(root, path, report, 'registry-listing');
  if (!listing) return;
  if (listing.$schema !== REGISTRY_SCHEMA) report('registry-listing', path, `$schema must be ${REGISTRY_SCHEMA}`);
  if (listing.name !== REGISTRY_NAME) report('registry-listing', path, `name must be ${REGISTRY_NAME}`);
  if (typeof listing.description !== 'string' || listing.description === '' || listing.description.length > REGISTRY_DESCRIPTION_MAX) {
    report('registry-listing', path, `description must be 1-${REGISTRY_DESCRIPTION_MAX} characters`);
  }
  const gemini = readJson(root, 'gemini-extension.json', () => {}, 'agent-manifest');
  // gemini-extension.json holds the one version number of this repository, which Gemini CLI requires.
  if (gemini && typeof gemini.version === 'string' && listing.version !== gemini.version) {
    report('registry-listing', path, `version "${listing.version}" must equal the version in gemini-extension.json ("${gemini.version}")`);
  }
  if ('packages' in listing) report('registry-listing', path, 'the guide is a remote server: leave packages out');
  const remotes = Array.isArray(listing.remotes) ? listing.remotes : [];
  if (remotes.length !== 1 || remotes[0]?.type !== 'streamable-http' || remotes[0]?.url !== MCP_URL) {
    report('registry-listing', path, `remotes must be exactly [{"type": "streamable-http", "url": "${MCP_URL}"}]`);
  } else if (Object.keys(remotes[0]).some((key) => !['type', 'url'].includes(key))) {
    report('registry-listing', path, 'the endpoint needs no headers or variables: leave them out');
  }
}

function checkPlugin(root, report) {
  const pluginPath = '.claude-plugin/plugin.json';
  const marketPath = '.claude-plugin/marketplace.json';
  const plugin = readJson(root, pluginPath, report, 'plugin-manifest');
  const market = readJson(root, marketPath, report, 'plugin-marketplace');
  if (plugin && (typeof plugin.name !== 'string' || !NAME.test(plugin.name))) {
    report('plugin-manifest', pluginPath, 'name must be lowercase letters, digits and hyphens');
  }
  // Without a version, every commit is a new version, so users get updates without a manual bump.
  if (plugin && 'version' in plugin) report('plugin-version', pluginPath, 'leave version out so that each commit is a new version');
  checkAgentManifests(root, report, plugin);
  checkRegistryListing(root, report);
  if (!market) return;
  const entries = Array.isArray(market.plugins) ? market.plugins : [];
  if (typeof market.name !== 'string' || typeof market.owner?.name !== 'string') {
    report('plugin-marketplace', marketPath, 'name and owner.name are required');
  }
  if ('version' in market || entries.some((entry) => 'version' in entry)) {
    report('plugin-version', marketPath, 'leave version out so that each commit is a new version');
  }
  const entry = entries.find((e) => e.name === plugin?.name);
  if (plugin && !entry) report('plugin-marketplace', marketPath, `no entry is named "${plugin.name}" as in plugin.json`);
  else if (entry && !['./', '.'].includes(entry.source)) report('plugin-marketplace', marketPath, `"${entry.name}" must use source "./": the plugin is the repository root`);
}

/** Returns a list of { severity, code, path, message } for the skills and plugin manifests of the repository at `root`. */
export function checkSkills(root) {
  const findings = [];
  const report = (code, path, message) => findings.push({ severity: 'error', code, path, message });
  const skillsDir = join(root, 'skills');
  const dirs = existsSync(skillsDir)
    ? readdirSync(skillsDir).filter((name) => !name.startsWith('.') && statSync(join(skillsDir, name)).isDirectory()).sort()
    : [];
  if (dirs.length === 0) report('skill-none', 'skills', 'no skill directory found');
  for (const dir of dirs) checkSkill(root, dir, report);
  checkPlugin(root, report);
  return findings;
}
