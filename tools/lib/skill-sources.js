import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { bundleFileFor, links, SITE, walk } from './skill.js';

export const SOURCES_FILE = 'tools/skill-sources.json';
export const SPEC_REPOSITORY = 'open-knowledge-format/open-knowledge-format';
export const SPEC_URL = `https://raw.githubusercontent.com/${SPEC_REPOSITORY}/main/SPEC.md`;
const SPEC_COMMIT_URL = `https://api.github.com/repos/${SPEC_REPOSITORY}/commits/main`;
const SPEC_LINK = `https://github.com/${SPEC_REPOSITORY}/blob/main/SPEC.md`;
const SHA256_PATTERN = /^[0-9a-f]{64}$/;
const FORMAT_VERSION = 1;

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

function skillMarkdownFiles(root) {
  const base = join(root, 'skills');
  if (!existsSync(base)) return [];
  return walk(base).filter((f) => f.endsWith('.md')).map((f) => `skills/${f}`);
}

export function dependenciesOf(markdown) {
  const pages = new Set();
  for (const target of links(markdown)) {
    if (!target.startsWith(SITE)) continue;
    const file = bundleFileFor(target);
    const isGuidePage = file && file.startsWith('bundle/en/') && !/(^|\/)index\.md$/.test(file);
    if (isGuidePage) pages.add(file.slice('bundle/'.length));
  }
  const citesSpec = markdown.includes(SPEC_LINK) || /§\s?\d/.test(markdown);
  return { pages: [...pages].sort(), citesSpec };
}

function readRecord(root) {
  const path = join(root, SOURCES_FILE);
  if (!existsSync(path)) return { error: `${SOURCES_FILE} is missing; run tools/stamp-skill` };
  let record;
  try {
    record = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    return { error: `${SOURCES_FILE} is not valid JSON: ${error.message}` };
  }
  const isMapping = typeof record?.files === 'object' && record.files !== null && !Array.isArray(record.files);
  if (record?.formatVersion !== FORMAT_VERSION || !isMapping) {
    return { error: `${SOURCES_FILE} must be {"formatVersion": ${FORMAT_VERSION}, "files": {...}}` };
  }
  return { record };
}

function isSpecFingerprint(entry) {
  return typeof entry === 'object' && entry !== null && SHA256_PATTERN.test(entry.sha256 ?? '') && typeof entry.commit === 'string' && entry.commit !== '';
}

function pageHash(root, page) {
  const path = join(root, 'bundle', page);
  return existsSync(path) ? sha256(readFileSync(path)) : null;
}

async function request(fetchImpl, url) {
  const response = await fetchImpl(url, { headers: { 'User-Agent': 'okf-best-practices-check-skill' } });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}

export async function fetchSpecFingerprint(fetchImpl = fetch) {
  const text = Buffer.from(await (await request(fetchImpl, SPEC_URL)).arrayBuffer());
  let commit = 'main';
  try {
    const sha = (await (await request(fetchImpl, SPEC_COMMIT_URL)).json()).sha;
    if (/^[0-9a-f]{40}$/.test(sha)) commit = sha;
  } catch {
    commit = 'main';
  }
  return { sha256: sha256(text), commit };
}

export async function checkSkillSources(root, { strictSources = false, fetch: compareWithUpstream = false, fetchImpl = fetch } = {}) {
  const findings = [];
  const add = (severity, code, path, message) => findings.push({ severity, code, path, message });
  const files = skillMarkdownFiles(root);
  if (files.length === 0) return findings;
  const { record, error } = readRecord(root);
  if (error) {
    add('error', 'skill-sources-record', SOURCES_FILE, error);
    return findings;
  }

  let upstream = null;
  if (compareWithUpstream) {
    try {
      upstream = await fetchSpecFingerprint(fetchImpl);
    } catch (fetchError) {
      add('error', 'skill-spec-unreachable', SPEC_URL, `could not read the specification to compare with: ${fetchError.message}; a check that cannot run does not pass`);
    }
  }

  for (const file of files) {
    const { pages, citesSpec } = dependenciesOf(readFileSync(join(root, file), 'utf8'));
    const entry = record.files[file];
    if (!entry) {
      if (pages.length > 0 || citesSpec) add('error', 'skill-source-unrecorded', file, `no entry in ${SOURCES_FILE}; read the sources, then run tools/stamp-skill ${file}`);
      continue;
    }
    const recordedPages = entry.pages ?? {};
    for (const page of pages) {
      if (!Object.hasOwn(recordedPages, page)) {
        add('error', 'skill-source-unrecorded', file, `links to ${page}, which ${SOURCES_FILE} has no hash for; read the page, then run tools/stamp-skill ${file}`);
      } else if (!SHA256_PATTERN.test(String(recordedPages[page]))) {
        add('error', 'skill-sources-record', SOURCES_FILE, `${file}: the hash of ${page} is not a SHA-256`);
      } else if (recordedPages[page] !== pageHash(root, page)) {
        add(strictSources ? 'error' : 'warning', 'skill-source-stale', file, `${page} changed since this file was reviewed against it; read the page, update the file if the claim moved, then run tools/stamp-skill ${file}`);
      }
    }
    for (const page of Object.keys(recordedPages)) {
      if (!pages.includes(page)) add('error', 'skill-source-unlinked', file, `${SOURCES_FILE} records ${page}, which the file no longer links to; run tools/stamp-skill ${file}`);
    }
    if (citesSpec && !entry.spec) {
      add('error', 'skill-source-unrecorded', file, `cites the specification, which ${SOURCES_FILE} has no fingerprint of; read it, then run tools/stamp-skill --spec-from-upstream ${file}`);
    } else if (!citesSpec && entry.spec) {
      add('error', 'skill-source-unlinked', file, `${SOURCES_FILE} records the specification, which the file no longer cites; run tools/stamp-skill ${file}`);
    } else if (entry.spec && !isSpecFingerprint(entry.spec)) {
      add('error', 'skill-sources-record', SOURCES_FILE, `${file}: spec needs a sha256 and a commit`);
    } else if (entry.spec && upstream && entry.spec.sha256 !== upstream.sha256) {
      add('error', 'skill-spec-stale', file, `the specification changed since this file was written from it (${entry.spec.commit.slice(0, 7)} then, ${upstream.commit.slice(0, 7)} now); read ${SPEC_LINK}, fix the file, then run tools/stamp-skill --spec-from-upstream ${file}`);
    }
  }
  for (const file of Object.keys(record.files)) {
    if (!files.includes(file)) add('error', 'skill-source-unlinked', SOURCES_FILE, `records ${file}, which does not exist; run tools/stamp-skill`);
  }
  return findings;
}

export function stampSkill(root, { only = [], spec } = {}) {
  const path = join(root, SOURCES_FILE);
  const existing = existsSync(path) ? readRecord(root) : { record: { formatVersion: FORMAT_VERSION, files: {} } };
  if (existing.error) throw new Error(existing.error);
  const record = existing.record;
  const all = skillMarkdownFiles(root);
  const targets = only.length > 0 ? only : all;
  for (const file of targets) {
    if (!all.includes(file)) throw new Error(`${file} is not a Markdown file of a skill; give a path from the repository root such as skills/<name>/SKILL.md`);
  }
  const changes = [];
  for (const file of targets) {
    const { pages, citesSpec } = dependenciesOf(readFileSync(join(root, file), 'utf8'));
    const before = record.files[file] ?? { pages: {} };
    const next = { pages: {} };
    for (const page of pages) {
      const hash = pageHash(root, page);
      if (hash === null) throw new Error(`${file} links to ${page}, which is not in the bundle`);
      next.pages[page] = hash;
      if (before.pages?.[page] !== hash) changes.push({ file, source: page, was: before.pages?.[page] ?? null, now: hash });
    }
    if (citesSpec) {
      next.spec = spec ?? before.spec;
      if (!isSpecFingerprint(next.spec)) throw new Error(`${file} cites the specification: give --spec-from-upstream, or --spec-file <SPEC.md> --spec-commit <sha>`);
      if (before.spec?.sha256 !== next.spec.sha256) changes.push({ file, source: 'specification', was: before.spec?.sha256 ?? null, now: next.spec.sha256 });
    }
    record.files[file] = next;
  }
  for (const file of Object.keys(record.files)) {
    if (!all.includes(file)) delete record.files[file];
  }
  record.files = Object.fromEntries(Object.entries(record.files).sort(([a], [b]) => a.localeCompare(b)));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`);
  return changes;
}

export const fingerprintOfFile = (file) => sha256(readFileSync(file));
