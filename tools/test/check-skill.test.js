import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSkills } from '../lib/skill.js';

const CLI = fileURLToPath(new URL('../check-skill', import.meta.url));
const REPO = fileURLToPath(new URL('../..', import.meta.url));

const SKILL = `---
name: sample-skill
description: Does a sample thing. Use when testing.
license: Apache-2.0
metadata:
  okf-version: "0.3"
---
# Sample

Read [the rules](references/rules.md#the-rules) and the [guide page](https://okf-best-practices.koeda.me/start/what-is-okf/).
`;

const RULES = `# Rules

## The rules

Back to [the skill](../SKILL.md).
`;

const PLUGIN = JSON.stringify({ name: 'sample-plugin', description: 'A plugin.' });
const MARKETPLACE = JSON.stringify({
  name: 'sample-market',
  owner: { name: 'someone' },
  plugins: [{ name: 'sample-plugin', source: './', description: 'A plugin.' }],
});

const DESCRIPTION = 'A plugin.';
const AGENT_PLUGIN = JSON.stringify({
  $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
  name: 'sample-plugin',
  description: DESCRIPTION,
});
const AGENT_MARKETPLACE = JSON.stringify({
  name: 'sample-market',
  plugins: [{
    name: 'sample-plugin',
    source: { source: 'local', path: './' },
    policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
  }],
});
const GEMINI = JSON.stringify({
  name: 'sample-plugin',
  version: '1.0.0',
  description: DESCRIPTION,
  mcpServers: { guide: { url: 'https://okf-best-practices.koeda.me/mcp', type: 'http' } },
});

const PAGE = '---\ntype: Overview\n---\n# What\n';
const SOURCES = JSON.stringify({
  formatVersion: 1,
  files: {
    'skills/sample-skill/SKILL.md': { pages: { 'en/start/what-is-okf.md': createHash('sha256').update(PAGE).digest('hex') } },
    'skills/sample-skill/references/rules.md': { pages: {} },
  },
});

const SERVER = JSON.stringify({
  $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
  name: 'io.github.koedame/okf-best-practices',
  description: 'A server.',
  version: '1.0.0',
  remotes: [{ type: 'streamable-http', url: 'https://okf-best-practices.koeda.me/mcp' }],
});

/** A repository with one skill, a plugin manifest and one bundle page, all valid. */
function validRepo() {
  return {
    'tools/skill-sources.json': SOURCES,
    'skills/sample-skill/SKILL.md': SKILL,
    'skills/sample-skill/references/rules.md': RULES,
    '.claude-plugin/plugin.json': PLUGIN,
    '.claude-plugin/marketplace.json': MARKETPLACE,
    'plugin.json': AGENT_PLUGIN,
    '.agents/plugins/marketplace.json': AGENT_MARKETPLACE,
    'gemini-extension.json': GEMINI,
    'server.json': SERVER,
    'bundle/en/index.md': '---\nokf_version: "0.3"\n---\n# Guide\n',
    'bundle/en/start/what-is-okf.md': PAGE,
  };
}

function writeRepo(files) {
  const root = mkdtempSync(join(tmpdir(), 'okfbp-skill-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

const codes = (files) => checkSkills(writeRepo(files)).map((f) => f.code).sort();
const withSkill = (text) => ({ ...validRepo(), 'skills/sample-skill/SKILL.md': text });
const replaceInSkill = (from, to) => {
  assert.ok(SKILL.includes(from), `fixture has ${from}`);
  return withSkill(SKILL.replace(from, to));
};

describe('a skill that follows every rule', () => {
  test('when the skill and plugin files are valid, it reports no findings', () => {
    assert.deepEqual(codes(validRepo()), []);
  });

  test('when the repository itself is checked, it reports no findings', () => {
    assert.deepEqual(checkSkills(REPO), []);
  });
});

describe('frontmatter of SKILL.md', () => {
  test('when SKILL.md has no frontmatter, it reports skill-frontmatter', () => {
    assert.deepEqual(codes(withSkill(SKILL.slice(SKILL.indexOf('# Sample')))), ['skill-frontmatter']);
  });

  test('when the frontmatter is not valid YAML, it reports skill-frontmatter', () => {
    assert.deepEqual(codes(replaceInSkill('license: Apache-2.0', 'license: [')), ['skill-frontmatter']);
  });

  test('when the name differs from the directory, it reports skill-name', () => {
    assert.deepEqual(codes(replaceInSkill('name: sample-skill', 'name: other-skill')), ['skill-name']);
  });

  test('when the name has capital letters, it reports skill-name', () => {
    assert.ok(codes(replaceInSkill('name: sample-skill', 'name: Sample-Skill')).includes('skill-name'));
  });

  test('when the name is missing, it reports skill-name', () => {
    assert.deepEqual(codes(replaceInSkill('name: sample-skill\n', '')), ['skill-name']);
  });

  test('when the description is missing, it reports skill-description', () => {
    assert.deepEqual(codes(replaceInSkill('description: Does a sample thing. Use when testing.\n', '')), ['skill-description']);
  });

  test('when the description is longer than 1024 characters, it reports skill-description', () => {
    assert.deepEqual(codes(replaceInSkill('Does a sample thing.', 'x'.repeat(1025))), ['skill-description']);
  });

  test('when compatibility is longer than 500 characters, it reports skill-compatibility', () => {
    assert.deepEqual(codes(replaceInSkill('license: Apache-2.0', `license: Apache-2.0\ncompatibility: ${'y'.repeat(501)}`)), ['skill-compatibility']);
  });

  test('when metadata holds a value that is not a string, it reports skill-metadata', () => {
    assert.deepEqual(codes(replaceInSkill('okf-version: "0.3"', 'okf-version: 0.3')), ['skill-metadata']);
  });

  test('when the frontmatter has a key the format does not define, it reports skill-unknown-key', () => {
    assert.deepEqual(codes(replaceInSkill('license: Apache-2.0', 'license: Apache-2.0\nversion: "1"')), ['skill-unknown-key']);
  });

  test('when disable-model-invocation is true, it reports nothing', () => {
    assert.deepEqual(codes(replaceInSkill('license: Apache-2.0', 'license: Apache-2.0\ndisable-model-invocation: true')), []);
  });

  test('when disable-model-invocation is a string, it reports skill-disable-model-invocation', () => {
    assert.deepEqual(codes(replaceInSkill('license: Apache-2.0', 'license: Apache-2.0\ndisable-model-invocation: "true"')), ['skill-disable-model-invocation']);
  });

  test('when the body is 500 lines or longer, it reports skill-too-long', () => {
    assert.deepEqual(codes(withSkill(SKILL + 'line\n'.repeat(500))), ['skill-too-long']);
  });
});

describe('links in the skill', () => {
  test('when a relative link points at a missing file, it reports skill-broken-link', () => {
    assert.deepEqual(codes(replaceInSkill('references/rules.md#the-rules', 'references/missing.md')), ['skill-broken-link', 'skill-unreferenced-file']);
  });

  test('when a link points at a heading that does not exist, it reports skill-broken-anchor', () => {
    assert.deepEqual(codes(replaceInSkill('#the-rules', '#no-such-heading')), ['skill-broken-anchor']);
  });

  test('when a link points outside the skill directory, it reports skill-outside-link', () => {
    assert.deepEqual(codes(replaceInSkill('[the rules](references/rules.md#the-rules)', '[the rules](references/rules.md#the-rules) [up](../../README.md)')), ['skill-outside-link']);
  });

  test('when a link to the guide names a page that is not in the bundle, it reports skill-broken-site-link', () => {
    assert.deepEqual(codes(replaceInSkill('/start/what-is-okf/', '/start/missing-page/')), ['skill-broken-site-link']);
  });

  test('when a link to the guide uses the Markdown address of a page, it accepts it', () => {
    assert.deepEqual(codes(replaceInSkill('/start/what-is-okf/', '/start/what-is-okf.md')), []);
  });

  test('when a file in the skill is linked from nowhere, it reports skill-unreferenced-file', () => {
    assert.deepEqual(codes({ ...validRepo(), 'skills/sample-skill/references/extra.md': '# Extra\n' }), ['skill-unreferenced-file']);
  });

  test('when a link sits inside a code block, it is not followed', () => {
    assert.deepEqual(codes(withSkill(`${SKILL}\n\`\`\`\n[x](missing.md)\n\`\`\`\n`)), []);
  });
});

describe('plugin manifests', () => {
  test('when plugin.json is missing, it reports plugin-manifest', () => {
    const files = validRepo();
    delete files['.claude-plugin/plugin.json'];
    assert.deepEqual(codes(files), ['plugin-manifest']);
  });

  test('when plugin.json is not valid JSON, it reports plugin-manifest', () => {
    assert.deepEqual(codes({ ...validRepo(), '.claude-plugin/plugin.json': '{' }), ['plugin-manifest']);
  });

  test('when the marketplace entry names a different plugin, it reports plugin-marketplace', () => {
    const market = JSON.parse(MARKETPLACE);
    market.plugins[0].name = 'other';
    assert.deepEqual(codes({ ...validRepo(), '.claude-plugin/marketplace.json': JSON.stringify(market) }), ['plugin-marketplace']);
  });

  test('when the marketplace entry does not point at the repository root, it reports plugin-marketplace', () => {
    const market = JSON.parse(MARKETPLACE);
    market.plugins[0].source = './plugins/sample';
    assert.deepEqual(codes({ ...validRepo(), '.claude-plugin/marketplace.json': JSON.stringify(market) }), ['plugin-marketplace']);
  });

  test('when a manifest sets version, it reports plugin-version', () => {
    assert.deepEqual(codes({ ...validRepo(), '.claude-plugin/plugin.json': JSON.stringify({ ...JSON.parse(PLUGIN), version: '1.0.0' }) }), ['plugin-version']);
  });
});

/** validRepo() with the JSON file at `path` replaced by `change(parsed)`. */
const changed = (path, change) => {
  const files = validRepo();
  const data = JSON.parse(files[path]);
  change(data);
  return { ...files, [path]: JSON.stringify(data) };
};

describe('manifests for Codex and other agents that read the Agent Plugins format', () => {
  test('when plugin.json is missing, it reports agent-manifest', () => {
    const files = validRepo();
    delete files['plugin.json'];
    assert.ok(codes(files).includes('agent-manifest'));
  });

  test('when plugin.json names a different schema, it reports agent-manifest', () => {
    assert.deepEqual(codes(changed('plugin.json', (d) => { d.$schema = 'https://example.com/schema.json'; })), ['agent-manifest']);
  });

  test('when plugin.json sets version, it reports plugin-version', () => {
    assert.deepEqual(codes(changed('plugin.json', (d) => { d.version = '1.0.0'; })), ['plugin-version']);
  });

  test('when the Codex marketplace is missing, it reports agent-marketplace', () => {
    const files = validRepo();
    delete files['.agents/plugins/marketplace.json'];
    assert.deepEqual(codes(files), ['agent-marketplace']);
  });

  test('when the Codex marketplace entry names a different plugin, it reports agent-marketplace', () => {
    assert.deepEqual(codes(changed('.agents/plugins/marketplace.json', (d) => { d.plugins[0].name = 'other'; })), ['agent-marketplace']);
  });

  test('when the Codex marketplace entry does not point at the repository root, it reports agent-marketplace', () => {
    assert.deepEqual(codes(changed('.agents/plugins/marketplace.json', (d) => { d.plugins[0].source.path = './plugins/sample'; })), ['agent-marketplace']);
  });

  test('when the Codex marketplace entry has no installation policy, it reports agent-marketplace', () => {
    assert.deepEqual(codes(changed('.agents/plugins/marketplace.json', (d) => { delete d.plugins[0].policy.installation; })), ['agent-marketplace']);
  });
});

describe('the Gemini CLI extension', () => {
  test('when gemini-extension.json is missing, it reports agent-manifest', () => {
    const files = validRepo();
    delete files['gemini-extension.json'];
    assert.ok(codes(files).includes('agent-manifest'));
  });

  test('when the extension has no version, it reports agent-manifest because Gemini CLI refuses it', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { delete d.version; })), ['agent-manifest']);
  });

  test('when the extension name differs from plugin.json, it reports agent-manifest', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { d.name = 'other-name'; })), ['agent-manifest']);
  });

  test('when the extension lists no MCP server, it reports agent-mcp', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { delete d.mcpServers; })), ['agent-mcp']);
  });

  test('when the MCP server uses the deprecated httpUrl, it reports agent-mcp', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { d.mcpServers.guide = { httpUrl: d.mcpServers.guide.url }; })), ['agent-mcp']);
  });

  test('when the MCP server points at another address, it reports agent-mcp', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { d.mcpServers.guide.url = 'https://example.com/mcp'; })), ['agent-mcp']);
  });

  test('when the descriptions of the manifests differ, it reports agent-description', () => {
    assert.deepEqual(codes(changed('gemini-extension.json', (d) => { d.description = 'Something else.'; })), ['agent-description']);
  });
});

describe('the command', () => {
  test('when the repository is valid, it exits with 0', () => {
    const run = spawnSync(process.execPath, [CLI, writeRepo(validRepo())], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
  });

  test('when there is a finding, it prints the file and code and exits with 1', () => {
    const run = spawnSync(process.execPath, [CLI, writeRepo(replaceInSkill('name: sample-skill', 'name: other-skill'))], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /^error skill-name skills\/sample-skill\/SKILL\.md: /m);
  });

  test('when the repository has no skills, it fails rather than passing', () => {
    const files = validRepo();
    delete files['skills/sample-skill/SKILL.md'];
    delete files['skills/sample-skill/references/rules.md'];
    const run = spawnSync(process.execPath, [CLI, writeRepo(files)], { encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stdout, /skill-none/);
  });
});

describe('the MCP Registry listing (server.json)', () => {
  const changed = (edit) => {
    const data = JSON.parse(SERVER);
    edit(data);
    return { ...validRepo(), 'server.json': JSON.stringify(data) };
  };

  test('when server.json is missing, it reports registry-listing', () => {
    const files = validRepo();
    delete files['server.json'];
    assert.deepEqual(codes(files), ['registry-listing']);
  });

  test('when server.json is not valid JSON, it reports registry-listing', () => {
    assert.deepEqual(codes({ ...validRepo(), 'server.json': '{' }), ['registry-listing']);
  });

  test('when the version differs from the one in gemini-extension.json, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.version = '1.0.1'; })), ['registry-listing']);
  });

  test('when the name is not the one the guide is listed under, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.name = 'io.github.someone/okf-best-practices'; })), ['registry-listing']);
  });

  test('when the description is longer than 100 characters, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.description = 'x'.repeat(101); })), ['registry-listing']);
  });

  test('when the endpoint is not the guide\'s MCP address, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.remotes[0].url = 'https://example.com/mcp'; })), ['registry-listing']);
  });

  test('when the endpoint is listed as a package, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.packages = [{ registryType: 'npm', identifier: 'x', version: '1.0.0', transport: { type: 'stdio' } }]; })), ['registry-listing']);
  });

  test('when the endpoint asks for a header, it reports registry-listing', () => {
    assert.deepEqual(codes(changed((d) => { d.remotes[0].headers = [{ name: 'X-Key' }]; })), ['registry-listing']);
  });
});
