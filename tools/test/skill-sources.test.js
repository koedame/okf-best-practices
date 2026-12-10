import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SOURCES_FILE,
  checkSkillSources,
  dependenciesOf,
  fetchSpecFingerprint,
  stampSkill,
} from '../lib/skill-sources.js';

const CLI = fileURLToPath(new URL('../check-skill', import.meta.url));
const STAMP = fileURLToPath(new URL('../stamp-skill', import.meta.url));
const REPO = fileURLToPath(new URL('../..', import.meta.url));

const SPEC_LINK = 'https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md';
const SPEC_TEXT = '# OKF spec\n\nversion one\n';
const SPEC_COMMIT = '0123456789abcdef0123456789abcdef01234567';
const sha = (text) => createHash('sha256').update(text).digest('hex');

const SKILL = `---
name: sample-skill
description: Does a sample thing. Use when testing.
license: Apache-2.0
metadata:
  okf-version: "0.3"
---
# Sample

Read the [guide page](https://okf-best-practices.koeda.me/start/what-is-okf/) and the [guide home](https://okf-best-practices.koeda.me/).
The rule is in [the specification](${SPEC_LINK}) (§4).
`;
const REFERENCE = '# Rules\n\nNo links here.\n';
const PAGE = '---\ntype: Overview\n---\n# What\n';

function writeRepo(files) {
  const root = mkdtempSync(join(tmpdir(), 'okfbp-sources-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

const baseFiles = () => ({
  'skills/sample-skill/SKILL.md': SKILL,
  'skills/sample-skill/references/rules.md': REFERENCE,
  'bundle/en/index.md': '---\nokf_version: "0.3"\n---\n# Guide\n',
  'bundle/en/start/what-is-okf.md': PAGE,
});

const SPEC = { sha256: sha(SPEC_TEXT), commit: SPEC_COMMIT };

function stampedRepo(overrides = {}) {
  const root = writeRepo({ ...baseFiles(), ...overrides });
  stampSkill(root, { spec: SPEC });
  return root;
}

const upstream = (text, commit = SPEC_COMMIT) => async (url) => {
  if (url.endsWith('SPEC.md')) return new Response(text);
  return new Response(JSON.stringify({ sha: commit }));
};
const codesOf = (findings) => findings.map((f) => `${f.severity} ${f.code}`).sort();
const record = (root) => JSON.parse(readFileSync(join(root, SOURCES_FILE), 'utf8'));
const write = (root, path, text) => writeFileSync(join(root, path), text);

describe('what a skill file depends on', () => {
  test('when a file links to a guide page, the page is a dependency; the home page is not', () => {
    const { pages } = dependenciesOf(SKILL);
    assert.deepEqual(pages, ['en/start/what-is-okf.md']);
  });

  test('when a file links to a translated page or to another site, neither is a dependency', () => {
    const text = '[a](https://okf-best-practices.koeda.me/ja/start/what-is-okf/) [b](https://example.com/start/what-is-okf/)';
    assert.deepEqual(dependenciesOf(text).pages, []);
  });

  test('when a link is inside a code block, it is not a dependency', () => {
    const text = '```\n[a](https://okf-best-practices.koeda.me/start/what-is-okf/)\n```\n';
    assert.deepEqual(dependenciesOf(text).pages, []);
  });

  test('when a file links to the specification or cites a section, it depends on the specification', () => {
    assert.equal(dependenciesOf(`[s](${SPEC_LINK})`).citesSpec, true);
    assert.equal(dependenciesOf('Rules are in §5.4.').citesSpec, true);
    assert.equal(dependenciesOf('No sources here.').citesSpec, false);
  });
});

describe('a skill whose sources have not changed', () => {
  test('when every source is recorded and unchanged, it reports no findings', async () => {
    assert.deepEqual(await checkSkillSources(stampedRepo()), []);
  });

  test('when the repository has no skill, it reports no findings', async () => {
    assert.deepEqual(await checkSkillSources(writeRepo({ 'bundle/en/index.md': '# x\n' })), []);
  });

  test('when the repository itself is checked, it reports no errors', async () => {
    const errors = (await checkSkillSources(REPO)).filter((f) => f.severity === 'error');
    assert.deepEqual(codesOf(errors), []);
  });
});

describe('a guide page changed after the skill was reviewed against it', () => {
  test('when a linked page changes, it reports a warning that names the file and the page', async () => {
    const root = stampedRepo();
    write(root, 'bundle/en/start/what-is-okf.md', `${PAGE}\nA new paragraph.\n`);
    const findings = await checkSkillSources(root);
    assert.deepEqual(codesOf(findings), ['warning skill-source-stale']);
    assert.equal(findings[0].path, 'skills/sample-skill/SKILL.md');
    assert.match(findings[0].message, /en\/start\/what-is-okf\.md/);
    assert.match(findings[0].message, /stamp-skill/);
  });

  test('when a linked page changes and sources are strict, it reports an error', async () => {
    const root = stampedRepo();
    write(root, 'bundle/en/start/what-is-okf.md', `${PAGE}\nA new paragraph.\n`);
    assert.deepEqual(codesOf(await checkSkillSources(root, { strictSources: true })), ['error skill-source-stale']);
  });

  test('when a page changes by one byte of whitespace, it is still a change', async () => {
    const root = stampedRepo();
    write(root, 'bundle/en/start/what-is-okf.md', `${PAGE} `);
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['warning skill-source-stale']);
  });

  test('when a page that the skill does not link to changes, it reports nothing', async () => {
    const root = stampedRepo({ 'bundle/en/start/other.md': PAGE });
    write(root, 'bundle/en/start/other.md', `${PAGE}\nChanged.\n`);
    assert.deepEqual(await checkSkillSources(root), []);
  });

  test('when a translation of a linked page changes, it reports nothing', async () => {
    const root = stampedRepo({ 'bundle/ja/start/what-is-okf.md': PAGE });
    write(root, 'bundle/ja/start/what-is-okf.md', `${PAGE}\nChanged.\n`);
    assert.deepEqual(await checkSkillSources(root), []);
  });

  test('when the linked page is removed from the bundle, it reports the page as changed', async () => {
    const root = stampedRepo();
    writeFileSync(join(root, 'bundle/en/start/what-is-okf.md'), '');
    const findings = await checkSkillSources(root, { strictSources: true });
    assert.deepEqual(codesOf(findings), ['error skill-source-stale']);
  });

  test('when the stamp is run again after the file was updated, the finding goes away', async () => {
    const root = stampedRepo();
    write(root, 'bundle/en/start/what-is-okf.md', `${PAGE}\nA new paragraph.\n`);
    const changes = stampSkill(root, { only: ['skills/sample-skill/SKILL.md'] });
    assert.deepEqual(changes.map((c) => c.source), ['en/start/what-is-okf.md']);
    assert.deepEqual(await checkSkillSources(root, { strictSources: true }), []);
  });
});

describe('the record of what was reviewed', () => {
  test('when the record file is missing, it reports an error', async () => {
    const root = writeRepo(baseFiles());
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-sources-record']);
  });

  test('when the record file is not JSON, it reports an error', async () => {
    const root = stampedRepo();
    write(root, SOURCES_FILE, '{not json');
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-sources-record']);
  });

  test('when the record has the wrong shape, it reports an error', async () => {
    const root = stampedRepo();
    write(root, SOURCES_FILE, JSON.stringify({ formatVersion: 1, files: [] }));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-sources-record']);
  });

  test('when a hash in the record is not a SHA-256, it reports an error', async () => {
    const root = stampedRepo();
    const data = record(root);
    data.files['skills/sample-skill/SKILL.md'].pages['en/start/what-is-okf.md'] = 'abc';
    write(root, SOURCES_FILE, JSON.stringify(data));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-sources-record']);
  });

  test('when a file links to a page that the record has no hash for, it reports an error', async () => {
    const root = stampedRepo({ 'bundle/en/start/more.md': PAGE });
    write(root, 'skills/sample-skill/SKILL.md', `${SKILL}\nSee [more](https://okf-best-practices.koeda.me/start/more/).\n`);
    const findings = await checkSkillSources(root);
    assert.deepEqual(codesOf(findings), ['error skill-source-unrecorded']);
    assert.match(findings[0].message, /en\/start\/more\.md/);
  });

  test('when a file no longer links to a recorded page, it reports an error', async () => {
    const root = stampedRepo();
    write(root, 'skills/sample-skill/SKILL.md', SKILL.replace('[guide page](https://okf-best-practices.koeda.me/start/what-is-okf/)', 'the guide page'));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-source-unlinked']);
  });

  test('when a new skill file links to a guide page and has no record, it reports an error', async () => {
    const root = stampedRepo();
    write(root, 'skills/sample-skill/references/new.md', 'See [page](https://okf-best-practices.koeda.me/start/what-is-okf/).\n');
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-source-unrecorded']);
  });

  test('when the record names a skill file that does not exist, it reports an error', async () => {
    const root = stampedRepo();
    const data = record(root);
    data.files['skills/sample-skill/references/gone.md'] = { pages: {} };
    write(root, SOURCES_FILE, JSON.stringify(data));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-source-unlinked']);
  });

  test('when a file cites the specification and the record has no fingerprint of it, it reports an error', async () => {
    const root = stampedRepo();
    const data = record(root);
    delete data.files['skills/sample-skill/SKILL.md'].spec;
    write(root, SOURCES_FILE, JSON.stringify(data));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-source-unrecorded']);
  });

  test('when a fingerprint of the specification lacks its commit, it reports an error', async () => {
    const root = stampedRepo();
    const data = record(root);
    delete data.files['skills/sample-skill/SKILL.md'].spec.commit;
    write(root, SOURCES_FILE, JSON.stringify(data));
    assert.deepEqual(codesOf(await checkSkillSources(root)), ['error skill-sources-record']);
  });
});

describe('the specification changed after the skill was written from it', () => {
  test('when upstream has the same text, it reports nothing', async () => {
    assert.deepEqual(await checkSkillSources(stampedRepo(), { fetch: true, fetchImpl: upstream(SPEC_TEXT) }), []);
  });

  test('when upstream text differs, it reports an error that names both commits', async () => {
    const later = 'fedcba9876543210fedcba9876543210fedcba98';
    const findings = await checkSkillSources(stampedRepo(), { fetch: true, fetchImpl: upstream(`${SPEC_TEXT}more\n`, later) });
    assert.deepEqual(codesOf(findings), ['error skill-spec-stale']);
    assert.match(findings[0].message, /0123456 then, fedcba9 now/);
  });

  test('when upstream is not asked, a changed specification goes unnoticed', async () => {
    assert.deepEqual(await checkSkillSources(stampedRepo(), { fetchImpl: upstream('different') }), []);
  });

  test('when upstream cannot be read, it reports an error instead of passing', async () => {
    const down = async () => new Response('', { status: 503 });
    assert.deepEqual(codesOf(await checkSkillSources(stampedRepo(), { fetch: true, fetchImpl: down })), ['error skill-spec-unreachable']);
  });

  test('when the network throws, it reports an error instead of passing', async () => {
    const broken = async () => { throw new Error('offline'); };
    const findings = await checkSkillSources(stampedRepo(), { fetch: true, fetchImpl: broken });
    assert.deepEqual(codesOf(findings), ['error skill-spec-unreachable']);
    assert.match(findings[0].message, /offline/);
  });

  test('when the commit lookup fails but the text is readable, the fingerprint uses main as the commit', async () => {
    const onlyText = async (url) => (url.endsWith('SPEC.md') ? new Response(SPEC_TEXT) : new Response('', { status: 403 }));
    assert.deepEqual(await fetchSpecFingerprint(onlyText), { sha256: sha(SPEC_TEXT), commit: 'main' });
  });
});

describe('stamping', () => {
  test('when a file cites the specification and no fingerprint is given, it refuses', () => {
    const root = writeRepo(baseFiles());
    assert.throws(() => stampSkill(root), /--spec-from-upstream/);
  });

  test('when a file name is not a Markdown file of a skill, it refuses', () => {
    const root = stampedRepo();
    assert.throws(() => stampSkill(root, { only: ['bundle/en/index.md'] }), /not a Markdown file of a skill/);
  });

  test('when a file links to a page that is not in the bundle, it refuses', () => {
    const root = writeRepo({ ...baseFiles(), 'skills/sample-skill/references/rules.md': '[x](https://okf-best-practices.koeda.me/start/missing/)\n' });
    assert.throws(() => stampSkill(root, { spec: SPEC }), /not in the bundle/);
  });

  test('when nothing changed, a second stamp reports no changes and writes the same file', () => {
    const root = stampedRepo();
    const before = readFileSync(join(root, SOURCES_FILE), 'utf8');
    assert.deepEqual(stampSkill(root, { spec: SPEC }), []);
    assert.equal(readFileSync(join(root, SOURCES_FILE), 'utf8'), before);
  });

  test('when one file is stamped, the records of the other files stay as they were', () => {
    const root = stampedRepo({ 'skills/sample-skill/references/rules.md': 'See [page](https://okf-best-practices.koeda.me/start/what-is-okf/).\n' });
    write(root, 'bundle/en/start/what-is-okf.md', `${PAGE}\nChanged.\n`);
    stampSkill(root, { only: ['skills/sample-skill/SKILL.md'] });
    const data = record(root);
    assert.equal(data.files['skills/sample-skill/SKILL.md'].pages['en/start/what-is-okf.md'], sha(`${PAGE}\nChanged.\n`));
    assert.equal(data.files['skills/sample-skill/references/rules.md'].pages['en/start/what-is-okf.md'], sha(PAGE));
  });

  test('when a recorded skill file was removed, stamping drops its record', () => {
    const root = stampedRepo({ 'skills/sample-skill/references/extra.md': 'See [page](https://okf-best-practices.koeda.me/start/what-is-okf/).\n' });
    writeFileSync(join(root, 'skills/sample-skill/references/extra.md'), 'No links.\n');
    stampSkill(root);
    assert.deepEqual(record(root).files['skills/sample-skill/references/extra.md'], { pages: {} });
  });
});

describe('the check-skill command', () => {
  const run = (root, ...args) => spawnSync('node', [CLI, ...args], { cwd: root, encoding: 'utf8' });
  const runStamp = (root, ...args) => spawnSync('node', [STAMP, ...args], { cwd: root, encoding: 'utf8' });

  test('when the repository itself is checked, it exits 0 and prints no findings', () => {
    const result = spawnSync('node', [CLI], { cwd: REPO, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  });

  function copyOfRepo() {
    const root = mkdtempSync(join(tmpdir(), 'okfbp-copy-'));
    for (const path of ['skills', 'bundle/en', '.claude-plugin', '.agents', 'plugin.json', 'gemini-extension.json', 'server.json', SOURCES_FILE]) {
      if (existsSync(join(REPO, path))) cpSync(join(REPO, path), join(root, path), { recursive: true });
    }
    return root;
  }

  test('when a guide page that SKILL.md links to changes, it prints a warning and exits 0', () => {
    const root = copyOfRepo();
    const page = join(root, 'bundle/en/versions/tools-lag-the-spec.md');
    writeFileSync(page, `${readFileSync(page, 'utf8')}\nA new paragraph.\n`);
    const result = run(root, root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /^warning skill-source-stale skills\/okf-best-practices\/SKILL\.md: en\/versions\/tools-lag-the-spec\.md changed/m);
  });

  test('when a guide page that SKILL.md links to changes and --strict-sources is given, it exits 1', () => {
    const root = copyOfRepo();
    const page = join(root, 'bundle/en/versions/tools-lag-the-spec.md');
    writeFileSync(page, `${readFileSync(page, 'utf8')}\nA new paragraph.\n`);
    const result = run(root, '--strict-sources', root);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /^error skill-source-stale /m);
  });

  test('when the record is deleted from a copy of the repository, it exits 1', () => {
    const root = copyOfRepo();
    writeFileSync(join(root, SOURCES_FILE), '{}');
    assert.equal(run(root, root).status, 1);
  });

  test('when stamp-skill gets an option it does not know, it exits 2', () => {
    assert.equal(runStamp(REPO, '--nope').status, 2);
  });

  test('when stamp-skill gets only one of the two options for a local specification, it exits 2', () => {
    assert.equal(runStamp(REPO, '--spec-file', 'x').status, 2);
  });

  test('when check-skill gets an option it does not know, it exits 2', () => {
    assert.equal(run(REPO, '--nope').status, 2);
  });
});
