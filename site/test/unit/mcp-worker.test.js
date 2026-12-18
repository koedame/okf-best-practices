import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import worker from '../../worker/index.js';
import { buildFixture, fakeAssets, fakeRateLimiter, ORIGIN, SKILL_MD, SKILL_REFERENCE } from './mcp-fixture.js';

const ENDPOINT = `${ORIGIN}/mcp`;
const MODERN = '2026-07-28';
const LEGACY = '2025-11-25';
const SKILL_URI = 'skill://okf-best-practices/SKILL.md';
const BODY_LIMIT = 4096;

let assets;
let env;

beforeEach(() => {
  assets = fakeAssets(buildFixture().files);
  env = { ASSETS: assets, MCP_MAX_BODY_BYTES: String(BODY_LIMIT) };
});

const ACCEPT = 'application/json, text/event-stream';

function rawPost(body, headers = {}) {
  return new Request(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: ACCEPT, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const call = (request) => worker.fetch(request, env, {});

async function legacy(method, params, { id = 1, headers = {} } = {}) {
  const message = { jsonrpc: '2.0', method, ...(params ? { params } : {}), ...(id === null ? {} : { id }) };
  const response = await call(rawPost(message, { 'MCP-Protocol-Version': LEGACY, ...headers }));
  return { response, body: response.status === 202 ? null : await response.json() };
}

function modernMessage(method, params = {}, meta = {}) {
  return {
    jsonrpc: '2.0',
    id: 7,
    method,
    params: {
      ...params,
      _meta: {
        'io.modelcontextprotocol/protocolVersion': MODERN,
        'io.modelcontextprotocol/clientCapabilities': {},
        'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1.0.0' },
        ...meta,
      },
    },
  };
}

function modernHeaders(method, params = {}) {
  const name = params.name ?? params.uri;
  return {
    'MCP-Protocol-Version': MODERN,
    'Mcp-Method': method,
    ...(name !== undefined && ['tools/call', 'resources/read', 'prompts/get'].includes(method) ? { 'Mcp-Name': name } : {}),
  };
}

async function modern(method, params = {}, { headers, meta } = {}) {
  const response = await call(rawPost(modernMessage(method, params, meta), headers ?? modernHeaders(method, params)));
  return { response, body: await response.json() };
}

const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

describe('MCP endpoint, legacy clients (initialize handshake)', () => {
  test('when a client sends initialize with a supported version, it answers with that version, the capabilities and the server name', async () => {
    const { response, body } = await legacy('initialize', {
      protocolVersion: LEGACY,
      capabilities: {},
      clientInfo: { name: 'test', version: '1.0.0' },
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Content-Type'), /^application\/json/);
    assert.equal(body.id, 1);
    assert.equal(body.result.protocolVersion, LEGACY);
    assert.ok(body.result.capabilities.tools);
    assert.ok(body.result.capabilities.resources);
    assert.deepEqual(body.result.capabilities.extensions['io.modelcontextprotocol/skills'], {});
    assert.equal(body.result.serverInfo.name, 'okf-best-practices');
    assert.equal(typeof body.result.instructions, 'string');
    assert.equal(response.headers.get('Mcp-Session-Id'), null);
  });

  test('when a client asks for a version the server does not know in initialize, it answers with its latest legacy version', async () => {
    const { body } = await legacy('initialize', { protocolVersion: '2024-01-01', capabilities: {}, clientInfo: { name: 't', version: '1' } });
    assert.equal(body.result.protocolVersion, LEGACY);
  });

  test('when the client sends the initialized notification, it answers 202 with no body', async () => {
    const response = await call(rawPost({ jsonrpc: '2.0', method: 'notifications/initialized' }, { 'MCP-Protocol-Version': LEGACY }));
    assert.equal(response.status, 202);
    assert.equal(await response.text(), '');
  });

  test('when a client sends ping, it answers with an empty result', async () => {
    const { body } = await legacy('ping');
    assert.deepEqual(body.result, {});
  });

  test('when a client lists tools, it gets search, get_page and list_pages, all read-only', async () => {
    const { body } = await legacy('tools/list');
    const names = body.result.tools.map((t) => t.name);
    assert.deepEqual(names, ['search', 'get_page', 'list_pages']);
    for (const tool of body.result.tools) {
      assert.equal(tool.inputSchema.type, 'object');
      assert.equal(tool.inputSchema.additionalProperties, false);
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.annotations.destructiveHint, false);
    }
  });

  test('when a client searches, it gets the matching pages with their addresses', async () => {
    const { body } = await legacy('tools/call', { name: 'search', arguments: { query: 'dependencies' } });
    assert.equal(body.result.isError, undefined);
    const results = body.result.structuredContent.results;
    assert.equal(results[0].path, 'links/links-are-not-dependencies');
    assert.equal(results[0].markdownUrl, `${ORIGIN}/links/links-are-not-dependencies.md`);
    assert.match(body.result.content[0].text, /Links are not dependencies/);
  });

  test('when a client gets a page, it receives the Markdown source', async () => {
    const { body } = await legacy('tools/call', { name: 'get_page', arguments: { path: 'start/what-is-okf' } });
    assert.equal(body.result.isError, undefined);
    assert.match(body.result.content[0].text, /^---\ntype: Overview\n/);
  });

  test('when a client lists resources, it sees every page and every skill file', async () => {
    const { body } = await legacy('resources/list');
    const uris = body.result.resources.map((r) => r.uri);
    assert.ok(uris.includes(`${ORIGIN}/start/what-is-okf.md`));
    assert.ok(uris.includes(`${ORIGIN}/ja/start/what-is-okf.md`));
    assert.ok(uris.includes(SKILL_URI));
    assert.ok(uris.includes('skill://okf-best-practices/references/checks.md'));
    const skill = body.result.resources.find((r) => r.uri === SKILL_URI);
    assert.equal(skill.name, 'okf-best-practices');
    assert.equal(skill.description, 'Create, fix and check OKF bundles.');
    assert.equal(skill.mimeType, 'text/markdown');
  });

  test('when a client reads the skill, it receives SKILL.md as Markdown', async () => {
    const { body } = await legacy('resources/read', { uri: SKILL_URI });
    assert.deepEqual(body.result.contents, [{ uri: SKILL_URI, mimeType: 'text/markdown', text: SKILL_MD }]);
  });

  test('when a client reads a page resource, it receives the page Markdown', async () => {
    const uri = `${ORIGIN}/ja/start/what-is-okf.md`;
    const { body } = await legacy('resources/read', { uri });
    assert.equal(body.result.contents[0].uri, uri);
    assert.match(body.result.contents[0].text, /OKF とは/);
  });

  test('when a client reads a resource that does not exist, it gets the legacy resource-not-found error', async () => {
    const { body } = await legacy('resources/read', { uri: `${ORIGIN}/nope.md` });
    assert.equal(body.error.code, -32002);
  });

  test('when a client lists skills, it gets the entry with a digest and size for every file', async () => {
    const { body } = await legacy('skills/list');
    assert.equal(body.result.skills.length, 1);
    const [skill] = body.result.skills;
    assert.equal(skill.uri, SKILL_URI);
    assert.deepEqual(skill.frontmatter, { name: 'okf-best-practices', description: 'Create, fix and check OKF bundles.', license: 'Apache-2.0' });
    assert.deepEqual(skill.resources, [
      { uri: SKILL_URI, digest: `sha256:${sha256(SKILL_MD)}`, size: Buffer.byteLength(SKILL_MD) },
      { uri: 'skill://okf-best-practices/references/checks.md', digest: `sha256:${sha256(SKILL_REFERENCE)}`, size: Buffer.byteLength(SKILL_REFERENCE) },
    ]);
    assert.equal(body.result.cacheScope, 'public');
    assert.equal(typeof body.result.ttlMs, 'number');
  });

  test('when a client gets a skill by the URI of its SKILL.md, it gets the same entry', async () => {
    const { body } = await legacy('skills/get', { uri: SKILL_URI });
    assert.equal(body.result.skill.uri, SKILL_URI);
  });

  test('when a client gets a skill that does not exist, it gets invalid params', async () => {
    const { body } = await legacy('skills/get', { uri: 'skill://other/SKILL.md' });
    assert.equal(body.error.code, -32602);
  });

  test('when the request has no protocol version header, it is served as a legacy request', async () => {
    const response = await call(rawPost({ jsonrpc: '2.0', id: 3, method: 'tools/list' }));
    assert.equal(response.status, 200);
    assert.equal((await response.json()).result.tools.length, 3);
  });

  test('when a client calls a method the server does not have, it gets method not found', async () => {
    const { body } = await legacy('prompts/list');
    assert.equal(body.error.code, -32601);
  });

  test('when a client calls a tool that does not exist, it gets invalid params', async () => {
    const { body } = await legacy('tools/call', { name: 'delete_everything', arguments: {} });
    assert.equal(body.error.code, -32602);
  });
});

describe('MCP endpoint, modern clients (per-request metadata)', () => {
  test('when a client sends server/discover, it gets the versions, capabilities, server name and cache fields', async () => {
    const { response, body } = await modern('server/discover');
    assert.equal(response.status, 200);
    assert.equal(body.result.resultType, 'complete');
    assert.deepEqual(body.result.supportedVersions, [MODERN]);
    assert.ok(body.result.capabilities.resources);
    assert.deepEqual(body.result.capabilities.extensions['io.modelcontextprotocol/skills'], {});
    assert.equal(body.result._meta['io.modelcontextprotocol/serverInfo'].name, 'okf-best-practices');
    assert.equal(body.result.cacheScope, 'public');
    assert.equal(typeof body.result.ttlMs, 'number');
  });

  test('when a client walks tools/list, tools/call, resources/list and resources/read, every result is complete and cacheable lists carry cache fields', async () => {
    const tools = await modern('tools/list');
    assert.equal(tools.body.result.resultType, 'complete');
    assert.equal(tools.body.result.cacheScope, 'public');

    const search = await modern('tools/call', { name: 'search', arguments: { query: 'OKF', lang: 'ja' } });
    assert.equal(search.body.result.resultType, 'complete');
    assert.equal(search.body.result.structuredContent.results[0].lang, 'ja');

    const page = await modern('tools/call', { name: 'get_page', arguments: { path: '/start/what-is-okf.md', lang: 'en' } });
    assert.match(page.body.result.content[0].text, /What is OKF\?/);

    const list = await modern('resources/list');
    assert.equal(list.body.result.cacheScope, 'public');

    const read = await modern('resources/read', { uri: SKILL_URI });
    assert.equal(read.body.result.resultType, 'complete');
    assert.equal(read.body.result.contents[0].text, SKILL_MD);
    assert.equal(read.body.result.cacheScope, 'public');
  });

  test('when a modern client reads a resource that does not exist, it gets invalid params', async () => {
    const { response, body } = await modern('resources/read', { uri: `${ORIGIN}/nope.md` });
    assert.equal(response.status, 200);
    assert.equal(body.error.code, -32602);
  });

  test('when the protocol version header does not match the body, it answers 400 with a header mismatch', async () => {
    const { response, body } = await modern('tools/list', {}, { headers: { ...modernHeaders('tools/list'), 'MCP-Protocol-Version': LEGACY } });
    assert.equal(response.status, 400);
    assert.equal(body.error.code, -32020);
  });

  test('when Mcp-Method is missing, it answers 400 with a header mismatch', async () => {
    const { response, body } = await modern('tools/list', {}, { headers: { 'MCP-Protocol-Version': MODERN } });
    assert.equal(response.status, 400);
    assert.equal(body.error.code, -32020);
  });

  test('when Mcp-Name does not match the tool name, it answers 400 with a header mismatch', async () => {
    const params = { name: 'search', arguments: { query: 'x' } };
    const { response, body } = await modern('tools/call', params, { headers: { ...modernHeaders('tools/call', params), 'Mcp-Name': 'get_page' } });
    assert.equal(response.status, 400);
    assert.equal(body.error.code, -32020);
  });

  test('when Mcp-Name is Base64-encoded, it is decoded before the comparison', async () => {
    const params = { name: 'search', arguments: { query: 'okf' } };
    const encoded = `=?base64?${Buffer.from('search').toString('base64')}?=`;
    const { response } = await modern('tools/call', params, { headers: { ...modernHeaders('tools/call', params), 'Mcp-Name': encoded } });
    assert.equal(response.status, 200);
  });

  test('when the client asks for a version the server does not support, it answers 400 and lists the supported versions', async () => {
    const { response, body } = await modern('tools/list', {}, {
      headers: { ...modernHeaders('tools/list'), 'MCP-Protocol-Version': '2099-01-01' },
      meta: { 'io.modelcontextprotocol/protocolVersion': '2099-01-01' },
    });
    assert.equal(response.status, 400);
    assert.equal(body.error.code, -32022);
    assert.deepEqual(body.error.data, { supported: [MODERN], requested: '2099-01-01' });
  });

  test('when the client capabilities are missing from the metadata, it answers 400 with invalid params', async () => {
    const message = modernMessage('tools/list');
    delete message.params._meta['io.modelcontextprotocol/clientCapabilities'];
    const response = await call(rawPost(message, modernHeaders('tools/list')));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, -32602);
  });

  test('when a modern client calls a method the server does not have, it answers 404 with method not found', async () => {
    const { response, body } = await modern('prompts/list');
    assert.equal(response.status, 404);
    assert.equal(body.error.code, -32601);
  });

  test('when a modern client sends ping, it answers 404 because ping no longer exists', async () => {
    const { response } = await modern('ping');
    assert.equal(response.status, 404);
  });
});

const callTool = async (name, args) => (await legacy('tools/call', { name, arguments: args })).body.result;

describe('MCP endpoint, tool arguments', () => {

  test('when search gets no query, it returns a tool error the model can act on', async () => {
    const result = await callTool('search', {});
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /query/);
  });

  test('when search gets a query that is too long, it returns a tool error', async () => {
    assert.equal((await callTool('search', { query: 'x'.repeat(201) })).isError, true);
  });

  test('when search gets a language outside the list, it returns a tool error', async () => {
    assert.equal((await callTool('search', { query: 'okf', lang: '../../etc' })).isError, true);
  });

  test('when search gets an argument it does not know, it returns a tool error', async () => {
    assert.equal((await callTool('search', { query: 'okf', extra: 1 })).isError, true);
  });

  test('when search filters by type and tag, it returns only pages that have both', async () => {
    const result = await callTool('search', { query: 'okf', type: 'Overview', tag: 'introduction' });
    assert.deepEqual(result.structuredContent.results.map((r) => r.path), ['start/what-is-okf']);
  });

  test('when get_page is asked for a path outside the index, it returns a tool error and fetches nothing new', async () => {
    const result = await callTool('get_page', { path: '../../wrangler.jsonc' });
    assert.equal(result.isError, true);
    assert.ok(assets.requested.every((p) => p.startsWith('/mcp-data/')), assets.requested.join(','));
  });

  test('when get_page is asked for a page that has no translation, it says the English page exists', async () => {
    const result = await callTool('get_page', { path: 'links/links-are-not-dependencies', lang: 'ja' });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /lang "en"/);
  });

  test('when list_pages filters by section, it returns the pages under that directory', async () => {
    const result = await callTool('list_pages', { section: 'links' });
    assert.deepEqual(result.structuredContent.pages.map((p) => p.path), ['links/links-are-not-dependencies']);
  });

  test('when tool arguments are not an object, it returns a tool error', async () => {
    assert.equal((await callTool('list_pages', 'all')).isError, true);
  });

  test('when search gets a query of exactly 200 characters, it answers; a query of 1 character answers too', async () => {
    assert.equal((await callTool('search', { query: 'x'.repeat(200) })).isError, undefined);
    assert.equal((await callTool('search', { query: 'a' })).isError, undefined);
  });

  test('when search gets limit at its lowest and highest value, it answers; just outside, it returns a tool error', async () => {
    assert.equal((await callTool('search', { query: 'okf', limit: 1 })).structuredContent.results.length, 1);
    assert.equal((await callTool('search', { query: 'okf', limit: 25 })).isError, undefined);
    assert.equal((await callTool('search', { query: 'okf', limit: 0 })).isError, true);
    assert.equal((await callTool('search', { query: 'okf', limit: 26 })).isError, true);
  });

  test('when search gets limit that is not a whole number, it returns a tool error', async () => {
    for (const limit of [1.5, '5', null, true]) assert.equal((await callTool('search', { query: 'okf', limit })).isError, true, String(limit));
  });

  test('when search gets an empty or whitespace-only query, it returns a tool error instead of every page', async () => {
    for (const query of ['', ' ', '\t\n  ']) {
      const result = await callTool('search', { query });
      assert.equal(result.isError, true, JSON.stringify(query));
    }
  });

  test('when search gets a query that is not a string, it returns a tool error', async () => {
    for (const query of [42, null, ['okf'], { a: 1 }]) assert.equal((await callTool('search', { query })).isError, true, JSON.stringify(query));
  });

  test('when get_page gets no path or an empty path, it returns a tool error', async () => {
    assert.equal((await callTool('get_page', {})).isError, true);
    assert.equal((await callTool('get_page', { path: '' })).isError, true);
  });

  test('when get_page gets the same page written four ways, it returns the same text', async () => {
    const spellings = ['start/what-is-okf', '/start/what-is-okf', 'start/what-is-okf.md', `${ORIGIN}/start/what-is-okf.md`];
    const texts = [];
    for (const path of spellings) texts.push((await callTool('get_page', { path })).content[0].text);
    assert.equal(new Set(texts).size, 1);
    assert.match(texts[0], /A bundle is a directory/);
  });

  test('when get_page gets a path with a null byte, a backslash or dot segments, it returns a tool error', async () => {
    for (const path of ['start/what-is-okf\u0000', 'start\\what-is-okf', 'start/../start/what-is-okf', '%2e%2e/index']) {
      const result = await callTool('get_page', { path });
      assert.equal(result.isError, true, JSON.stringify(path));
    }
  });

  test('when get_page is asked for the index page of the guide, it returns it', async () => {
    const result = await callTool('get_page', { path: 'index' });
    assert.equal(result.isError, undefined);
    assert.match(result.content[0].text, /OKF Best Practices/);
  });

  test('when list_pages gets a section that matches nothing, it returns an empty list and not an error', async () => {
    const result = await callTool('list_pages', { section: 'no-such-section' });
    assert.equal(result.isError, undefined);
    assert.deepEqual(result.structuredContent.pages, []);
  });

  test('when list_pages gets a section with a leading slash, dot segments or capitals, it returns a tool error', async () => {
    for (const section of ['/links', '../links', 'Links', 'links/']) assert.equal((await callTool('list_pages', { section })).isError, true, section);
  });

  test('when search or list_pages gets a type outside the list, it returns a tool error', async () => {
    assert.equal((await callTool('search', { query: 'okf', type: 'Deprecated' })).isError, true);
    assert.equal((await callTool('list_pages', { type: 'practice' })).isError, true);
  });

  test('when the same word is repeated in the query, it ranks like the word once', async () => {
    const once = await callTool('search', { query: 'okf' });
    const repeated = await callTool('search', { query: 'okf okf okf' });
    assert.deepEqual(repeated.structuredContent.results.map((r) => r.path), once.structuredContent.results.map((r) => r.path));
  });

  test('when a tool name has control characters, the error does not repeat them', async () => {
    const { body } = await legacy('tools/call', { name: 'bad\u0007name\u001b[31m', arguments: {} });
    assert.equal(body.error.code, -32602);
    assert.doesNotMatch(body.error.message, /[\u0000-\u001f]/);
  });

  test('when a tool name is very long, the error repeats only the first part', async () => {
    const { body } = await legacy('tools/call', { name: 'n'.repeat(5000), arguments: {} });
    assert.ok(body.error.message.length < 200, String(body.error.message.length));
  });

  test('when a path in get_page has control characters, the error does not repeat them', async () => {
    const result = await callTool('get_page', { path: 'no\u0007such\u001b[31m' });
    assert.equal(result.isError, true);
    assert.doesNotMatch(result.content[0].text, /[\u0000-\u001f]/);
  });

  test('when a page is marked as behind its English page, search, list_pages and get_page say so', async () => {
    const found = await callTool('search', { query: 'OKF', lang: 'ja' });
    assert.equal(found.structuredContent.results[0].stale, true);
    assert.match(found.content[0].text, /behind the English page/);
    const listed = await callTool('list_pages', { lang: 'ja' });
    assert.equal(listed.structuredContent.pages[0].stale, true);
    const page = await callTool('get_page', { path: 'start/what-is-okf', lang: 'ja' });
    assert.equal(page.content.length, 2);
    assert.match(page.content[0].text, /^Notice: .*English page changed/);
    assert.match(page.content[0].text, /what-is-okf\.md/);
    assert.match(page.content[1].text, /バンドル/);
  });

  test('when a page is up to date, nothing marks it as behind and get_page returns the page alone', async () => {
    const page = await callTool('get_page', { path: 'start/what-is-okf' });
    assert.equal(page.content.length, 1);
    const listed = await callTool('list_pages', {});
    assert.ok(listed.structuredContent.pages.every((p) => p.stale === undefined));
  });
});

describe('MCP endpoint, what the tool descriptions promise', () => {
  const paths = (result) => (result.structuredContent.pages ?? result.structuredContent.results).map((p) => p.path);

  test('when list_pages gets no filter, it returns every page of the language sorted by path', async () => {
    assert.deepEqual(paths(await callTool('list_pages', {})), ['index', 'links/links-are-not-dependencies', 'start/what-is-okf']);
  });

  test('when list_pages gets two filters, it returns only the pages that match both', async () => {
    assert.deepEqual(paths(await callTool('list_pages', { type: 'Practice', section: 'links' })), ['links/links-are-not-dependencies']);
    assert.deepEqual(paths(await callTool('list_pages', { type: 'Overview', section: 'links' })), []);
  });

  test('when get_page gets a path that starts with a language code, it returns that language unless lang says otherwise', async () => {
    const fromPath = await callTool('get_page', { path: 'ja/start/what-is-okf' });
    assert.match(fromPath.content.at(-1).text, /バンドル/);
    const fromUrl = await callTool('get_page', { path: `${ORIGIN}/ja/start/what-is-okf/` });
    assert.match(fromUrl.content.at(-1).text, /バンドル/);
    const langWins = await callTool('get_page', { path: 'ja/start/what-is-okf', lang: 'en' });
    assert.match(langWins.content.at(-1).text, /A bundle is a directory/);
  });

  test('when a query has two words, search returns the pages that have either one', async () => {
    assert.deepEqual(paths(await callTool('search', { query: 'introduction dependency' })).sort(), ['links/links-are-not-dependencies', 'start/what-is-okf']);
  });

  test('when one page has every word of the query, it ranks above a page with more matches of one word', async () => {
    assert.deepEqual(paths(await callTool('search', { query: 'what' })), ['start/what-is-okf', 'links/links-are-not-dependencies']);
    assert.deepEqual(paths(await callTool('search', { query: 'what true' })), ['links/links-are-not-dependencies', 'start/what-is-okf']);
  });

  test('when a word is in the description and tags of one page and only in the text of another, the first ranks higher', async () => {
    assert.deepEqual(paths(await callTool('search', { query: 'introduction says' })), ['start/what-is-okf', 'links/links-are-not-dependencies']);
  });

  test('when a search word is part of a longer word, it matches in any case; the longer word does not match the shorter', async () => {
    assert.deepEqual(paths(await callTool('search', { query: 'BUNDL' })), ['start/what-is-okf']);
    assert.deepEqual(paths(await callTool('search', { query: 'bundles' })), []);
  });

  test('when search finds nothing, it returns an empty list and not an error', async () => {
    const result = await callTool('search', { query: 'zebra' });
    assert.equal(result.isError, undefined);
    assert.deepEqual(result.structuredContent.results, []);
  });

  test('when search gets a limit, it returns that many of the best matches', async () => {
    assert.deepEqual(paths(await callTool('search', { query: 'what', limit: 1 })), ['start/what-is-okf']);
  });
});

describe('MCP endpoint, HTTP limits', () => {
  test('when the body is larger than the limit, it answers 413 without reading it all', async () => {
    const big = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { pad: 'x'.repeat(BODY_LIMIT) } });
    const response = await call(rawPost(big, { 'MCP-Protocol-Version': LEGACY }));
    assert.equal(response.status, 413);
  });

  test('when the body is larger than the limit but has no Content-Length, it still answers 413', async () => {
    const chunks = [new TextEncoder().encode('{"pad":"'), new Uint8Array(BODY_LIMIT + 10).fill(120), new TextEncoder().encode('"}')];
    const stream = new ReadableStream({ start(c) { for (const chunk of chunks) c.enqueue(chunk); c.close(); } });
    const request = new Request(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: stream, duplex: 'half' });
    assert.equal((await call(request)).status, 413);
  });

  test('when the body is not JSON, it answers 400 with a parse error', async () => {
    const response = await call(rawPost('{not json'));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, -32700);
  });

  test('when the body is a batch, it answers 400 with invalid request', async () => {
    const response = await call(rawPost([{ jsonrpc: '2.0', id: 1, method: 'tools/list' }]));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, -32600);
  });

  test('when the body is a JSON-RPC message without jsonrpc 2.0, it answers 400 with invalid request', async () => {
    const response = await call(rawPost({ id: 1, method: 'tools/list' }));
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, -32600);
  });

  test('when the content type is not JSON, it answers 415', async () => {
    const response = await call(new Request(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' }));
    assert.equal(response.status, 415);
  });

  test('when Accept rules out JSON, it answers 406', async () => {
    const response = await call(rawPost({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { Accept: 'text/html' }));
    assert.equal(response.status, 406);
  });

  test('when a client opens a GET stream or sends DELETE, it answers 405 and names the allowed methods', async () => {
    for (const method of ['GET', 'DELETE', 'PUT']) {
      const response = await call(new Request(ENDPOINT, { method }));
      assert.equal(response.status, 405, method);
      assert.match(response.headers.get('Allow'), /POST/);
    }
  });

  test('when the rate limit is used up, it answers 429', async () => {
    env.MCP_RATE_LIMITER = fakeRateLimiter(2);
    const statuses = [];
    for (let i = 0; i < 3; i++) {
      statuses.push((await call(rawPost({ jsonrpc: '2.0', id: i, method: 'tools/list' }, { 'CF-Connecting-IP': '203.0.113.9' }))).status);
    }
    assert.deepEqual(statuses, [200, 200, 429]);
    assert.ok(env.MCP_RATE_LIMITER.keys.has('203.0.113.9'));
  });

  test('when the request sends a session id, it is ignored and none is returned', async () => {
    const { response } = await legacy('tools/list', undefined, { headers: { 'Mcp-Session-Id': 'abc' } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Mcp-Session-Id'), null);
  });
});

describe('MCP endpoint, Origin check', () => {
  const withOrigin = (origin) => call(rawPost({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { Origin: origin, 'MCP-Protocol-Version': LEGACY }));

  test('when the Origin is an https page or a local development page, it serves the request and allows the browser to read it', async () => {
    for (const origin of ['https://example.com', ORIGIN, 'http://localhost:6274', 'http://127.0.0.1:5173', 'http://[::1]:3000']) {
      const response = await withOrigin(origin);
      assert.equal(response.status, 200, origin);
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*');
    }
  });

  test('when the Origin is opaque, not http, or plain http on a public host, it answers 403', async () => {
    for (const origin of ['null', 'file://', 'chrome-extension://abc', 'http://evil.example', 'not a url']) {
      const response = await withOrigin(origin);
      assert.equal(response.status, 403, origin);
      const body = await response.json();
      assert.equal(body.id, undefined);
      assert.equal(typeof body.error.code, 'number');
    }
  });

  test('when the browser sends a preflight, it answers 204 with the headers MCP clients send', async () => {
    const response = await call(new Request(ENDPOINT, {
      method: 'OPTIONS',
      headers: { Origin: 'https://example.com', 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type, mcp-protocol-version' },
    }));
    assert.equal(response.status, 204);
    assert.match(response.headers.get('Access-Control-Allow-Methods'), /POST/);
    for (const header of ['Content-Type', 'MCP-Protocol-Version', 'Mcp-Method', 'Mcp-Name']) {
      assert.match(response.headers.get('Access-Control-Allow-Headers'), new RegExp(header, 'i'));
    }
    assert.equal(response.headers.get('Access-Control-Allow-Credentials'), null);
  });
});

describe('MCP endpoint, response headers', () => {
  const ruleHeaders = () => {
    // The headers the static site sends on every page, read from the same file Cloudflare applies to static assets.
    const text = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');
    const block = text.split(/\n(?=\S)/).find((b) => b.startsWith('/*\n'));
    return Object.fromEntries(block.split('\n').slice(1).filter((l) => l.trim()).map((l) => {
      const at = l.indexOf(':');
      return [l.slice(0, at).trim(), l.slice(at + 1).trim()];
    }));
  };

  test('when the endpoint answers, success or error, it carries the same security headers as the static pages and never HTML', async () => {
    const responses = [
      (await legacy('tools/list')).response,
      await call(rawPost('{bad')),
      await call(new Request(ENDPOINT, { method: 'GET' })),
      await call(rawPost({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { Origin: 'null' })),
    ];
    const expected = ruleHeaders();
    assert.ok(Object.keys(expected).length >= 5);
    for (const response of responses) {
      for (const [name, value] of Object.entries(expected)) assert.equal(response.headers.get(name), value, `${response.status} ${name}`);
      assert.doesNotMatch(response.headers.get('Content-Type') ?? '', /html/);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
    }
  });

  test('when a request is not for the endpoint, it is passed to the static assets with the security headers', async () => {
    const response = await call(new Request(`${ORIGIN}/start/what-is-okf/`));
    assert.equal(response.status, 200);
    assert.match(await response.text(), /What is OKF/);
    assert.equal(response.headers.get('X-Frame-Options'), 'DENY');
  });
});

describe('MCP endpoint, shared lists', () => {
  test('when the table of page types and purposes changes its list of types, the search filter follows it', async () => {
    const { TYPES } = await import('../../worker/catalog.js');
    // diataxis.js imports nothing, so the site job can read it without the tools/ dependencies.
    const { TYPES: checked } = await import('../../../tools/lib/diataxis.js');
    assert.deepEqual(TYPES, checked);
  });
});
