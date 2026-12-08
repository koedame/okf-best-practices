import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AGENTS_PAGE, LANGUAGES, MCP_ADD_COMMAND, MCP_URL, PLUGIN_COMMANDS } from '../../site.config.mjs';
import { ui } from '../../src/i18n.js';

const ROOT = resolve(import.meta.dirname, '../../..');
const read = (path) => readFileSync(resolve(ROOT, path), 'utf8');

describe('the commands the home page shows for agents', () => {
  const readme = read('README.md');

  test('when the README is read, it shows the same MCP command as the home page', () => {
    assert.ok(readme.includes(MCP_ADD_COMMAND), MCP_ADD_COMMAND);
  });

  test('when the README is read, it shows the same plugin commands as the home page', () => {
    for (const command of PLUGIN_COMMANDS) assert.ok(readme.includes(command), command);
  });

  test('when the guide page about agents is read in any language, it shows the same MCP and plugin commands', () => {
    for (const { dir } of LANGUAGES) {
      const page = read(`bundle/${dir}/${AGENTS_PAGE}.md`);
      assert.ok(page.includes(MCP_ADD_COMMAND), `${dir}: ${MCP_ADD_COMMAND}`);
      for (const command of PLUGIN_COMMANDS) assert.ok(page.includes(command), `${dir}: ${command}`);
    }
  });

  test('when the README is read, a link near the top leads to the agent section, which comes before the description of the repository', () => {
    const headings = [...readme.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    assert.equal(headings[0], 'Use the guide from an agent');
    assert.ok(headings.includes('What is here') && headings.indexOf('Use the guide from an agent') < headings.indexOf('What is here'));
    const linkAt = readme.indexOf('(#use-the-guide-from-an-agent)');
    assert.ok(linkAt > 0 && linkAt < readme.indexOf('## '), 'the link row is above the first section');
  });

  test('when the MCP command is read, it points at the /mcp endpoint of the site', () => {
    assert.ok(MCP_ADD_COMMAND.endsWith(` ${MCP_URL}`));
    assert.equal(new URL(MCP_URL).pathname, '/mcp');
  });
});

describe('the commands for agents other than Claude Code', () => {
  // The commands verified against each agent's own CLI; the README and every language of the agent page show all of them.
  const COMMANDS = [
    `codex mcp add okf-best-practices --url ${MCP_URL}`,
    `gemini mcp add --scope user --transport http okf-best-practices ${MCP_URL}`,
    `copilot mcp add --transport http okf-best-practices ${MCP_URL}`,
    `opencode mcp add okf-best-practices --url ${MCP_URL}`,
    'codex plugin marketplace add koedame/okf-best-practices',
    'codex plugin add okf-best-practices@koedame',
    'gemini extensions install https://github.com/koedame/okf-best-practices',
    'copilot plugin marketplace add koedame/okf-best-practices',
    'copilot plugin install koedame@okf-best-practices',
    'npx skills add koedame/okf-best-practices',
  ];

  test('when the README is read, it shows the install commands of the other agents', () => {
    const readme = read('README.md');
    for (const command of COMMANDS) assert.ok(readme.includes(command), command);
  });

  test('when the guide page about agents is read in any language, it shows the install commands of the other agents', () => {
    for (const { dir } of LANGUAGES) {
      const page = read(`bundle/${dir}/${AGENTS_PAGE}.md`);
      for (const command of COMMANDS) assert.ok(page.includes(command), `${dir}: ${command}`);
    }
  });

  test('when the guide page about agents is read in any language, it shows the address in every settings-file entry', () => {
    for (const { dir } of LANGUAGES) {
      const page = read(`bundle/${dir}/${AGENTS_PAGE}.md`);
      for (const key of ['url = "', '"url": "', '"serverUrl": "']) assert.ok(page.includes(`${key}${MCP_URL}"`), `${dir}: ${key}`);
    }
  });
});

describe('the words around the agent entry', () => {
  const KEYS = ['agentsNav', 'agentHeading', 'agentLead', 'agentMcpLabel', 'agentPluginLabel', 'agentMore', 'agentCopy', 'agentCopied', 'agentCopyLabel'];

  test('when any language is asked for, every word of the agent entry is written in it', () => {
    const english = ui('en');
    for (const { dir } of LANGUAGES) {
      for (const key of KEYS) {
        assert.ok(typeof ui(dir)[key] === 'string' && ui(dir)[key].length > 0, `${dir}.${key}`);
        if (dir !== 'en') assert.notEqual(ui(dir)[key], english[key], `${dir}.${key} is still the English text`);
      }
    }
  });
});
