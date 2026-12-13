// Runs the built site and the Worker in `wrangler dev`, then talks to /mcp with the official MCP client in both
// protocol eras. Needs `npm run build` first.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { SkillsClient } from '@modelcontextprotocol/client/ext/skills';

const SITE = resolve(import.meta.dirname, '../..');
const WRANGLER = join(SITE, 'node_modules/.bin/wrangler');
const SKILL_URI = 'skill://okf-best-practices/SKILL.md';
const PAGE_URI = 'https://okf-best-practices.koeda.me/start/what-is-okf.md';

let server;
let base;
let state;

const freePort = () =>
  new Promise((done, fail) => {
    const probe = createServer();
    probe.once('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });

async function waitForServer(url, child, log) {
  for (let i = 0; i < 300; i += 1) {
    if (child.exitCode !== null) throw new Error(`wrangler dev exited early:\n${log.join('')}`);
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error(`wrangler dev did not start:\n${log.join('')}`);
}

before(async () => {
  assert.ok(existsSync(join(SITE, 'dist/mcp-data/manifest.json')), 'run `npm run build` first');
  const port = await freePort();
  const log = [];
  // Fresh local state, so the rate limiter starts empty on every run.
  state = mkdtempSync(join(tmpdir(), 'okfbp-wrangler-'));
  const args = ['dev', '--ip', '127.0.0.1', '--port', String(port), '--persist-to', state, '--log-level', 'warn', '--show-interactive-dev-session=false'];
  server = spawn(WRANGLER, args, {
    cwd: SITE,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', (d) => log.push(String(d)));
  server.stderr.on('data', (d) => log.push(String(d)));
  base = `http://127.0.0.1:${port}`;
  await waitForServer(`${base}/`, server, log);
});

after(async () => {
  if (server && server.exitCode === null) {
    const exited = new Promise((done) => server.once('exit', done));
    server.kill('SIGTERM');
    await exited;
  }
  if (state) rmSync(state, { recursive: true, force: true });
});

async function connect(options = {}) {
  const client = new Client({ name: 'endpoint-test', version: '1.0.0' }, options);
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
  return client;
}

const post = (body, headers = {}) =>
  fetch(`${base}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

for (const [era, options] of [
  ['2025-11-25', {}],
  ['2026-07-28', { versionNegotiation: { mode: { pin: '2026-07-28' } } }],
]) {
  describe(`the official client on protocol ${era}`, () => {
    let client;
    before(async () => {
      client = await connect(options);
    });
    after(async () => {
      await client?.close();
    });

    test('when it connects, it sees the server name and the tools, resources and skills capabilities', () => {
      assert.equal(client.getServerVersion()?.name, 'okf-best-practices');
      const capabilities = client.getServerCapabilities();
      assert.ok(capabilities?.tools);
      assert.ok(capabilities?.resources);
      assert.ok(capabilities?.extensions?.['io.modelcontextprotocol/skills']);
    });

    test('when it lists tools, it gets search, get_page and list_pages', async () => {
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map((t) => t.name).sort(), ['get_page', 'list_pages', 'search']);
    });

    test('when it calls search, it gets matching pages with addresses', async () => {
      const result = await client.callTool({ name: 'search', arguments: { query: 'OKF', lang: 'en' } });
      assert.notEqual(result.isError, true);
      assert.ok(result.structuredContent.results.length > 0);
      assert.ok(result.structuredContent.results.every((r) => r.url.startsWith('https://okf-best-practices.koeda.me/')));
    });

    test('when it calls get_page, it gets the page as Markdown', async () => {
      const result = await client.callTool({ name: 'get_page', arguments: { path: 'start/what-is-okf' } });
      assert.notEqual(result.isError, true);
      assert.match(result.content[0].text, /^---\ntype: /);
    });

    test('when it calls list_pages with no filter, it gets the whole guide, more than a hundred pages, sorted by path', async () => {
      const result = await client.callTool({ name: 'list_pages', arguments: {} });
      assert.notEqual(result.isError, true);
      const paths = result.structuredContent.pages.map((p) => p.path);
      assert.ok(paths.length > 100, `${paths.length} pages`);
      assert.deepEqual(paths, paths.toSorted((a, b) => a.localeCompare(b)));
    });

    test('when it calls a tool that does not exist, it gets an error', async () => {
      await assert.rejects(client.callTool({ name: 'delete_page', arguments: {} }), /Unknown tool/);
    });

    test('when it lists and reads resources, it gets pages as Markdown', async () => {
      const { resources } = await client.listResources();
      assert.ok(resources.some((r) => r.uri === PAGE_URI));
      const { contents } = await client.readResource({ uri: PAGE_URI });
      assert.equal(contents[0].mimeType, 'text/markdown');
      assert.match(contents[0].text, /^---\n/);
    });

    test('when it reads the skill through the skills extension, every file matches its digest', async () => {
      const skills = new SkillsClient(client);
      assert.equal(skills.supported, true);
      const { skills: entries } = await skills.list();
      const skill = entries.find((s) => s.uri === SKILL_URI);
      assert.ok(skill, 'the skill is listed');
      const manifest = await skills.read(skill);
      assert.equal(manifest.verified, true);
      assert.equal(manifest.frontmatter.name, 'okf-best-practices');
      for (const entry of skill.resources) {
        const file = await skills.read(skill, entry.uri);
        assert.equal(file.verified, true, entry.uri);
      }
    });
  });
}

describe('HTTP limits on the running Worker', () => {
  test('when the body is larger than the limit, it answers 413', async () => {
    const response = await post(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { pad: 'x'.repeat(200000) } }));
    assert.equal(response.status, 413);
  });

  test('when the Origin is a plain-http public site, it answers 403', async () => {
    const response = await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { Origin: 'http://attacker.example' });
    assert.equal(response.status, 403);
  });

  test('when the method is GET, it answers 405 with Allow', async () => {
    const response = await fetch(`${base}/mcp`, { headers: { Accept: 'text/event-stream' } });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get('Allow'), 'POST, OPTIONS');
  });

  test('when the protocol version is not supported, it answers -32022 with the supported versions', async () => {
    const response = await post(
      {
        jsonrpc: '2.0', id: 1, method: 'tools/list',
        params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2099-01-01', 'io.modelcontextprotocol/clientCapabilities': {} } },
      },
      { 'MCP-Protocol-Version': '2099-01-01', 'Mcp-Method': 'tools/list' },
    );
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, -32022);
    assert.deepEqual(body.error.data.supported, ['2026-07-28']);
  });

  test('when /mcp answers, it sends JSON with the security headers and no caching', async () => {
    const response = await post({ jsonrpc: '2.0', id: 1, method: 'ping' });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Content-Type'), /^application\/json/);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.ok(response.headers.get('Content-Security-Policy'));
  });

  test('when another address is asked for, the static site still answers it', async () => {
    const page = await fetch(`${base}/start/what-is-okf.md`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /^---\n/);
    const missing = await fetch(`${base}/no-such-page/`);
    assert.equal(missing.status, 404);
  });

  // Last, because it uses up the allowance for this address.
  test('when one address sends too many requests, it answers 429', async () => {
    let limited = false;
    for (let i = 0; i < 200 && !limited; i += 1) {
      const response = await post({ jsonrpc: '2.0', id: i, method: 'ping' });
      limited = response.status === 429;
    }
    assert.ok(limited);
  });
});
