import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { parseFrontmatter } from './frontmatter.js';
import { unreadableIndex } from '../../site/src/lib/unreadable-index.js';
import { extractLinks, resolveLink } from './links.js';
import { TYPES } from './diataxis.js';
import { longSentences, MAX_SENTENCE_WORDS } from './sentences.js';
import { validateTerms, checkTermsInFile, checkTermsInString, maskNonProse } from './terms.js';

export const SOURCE_LANGUAGE = 'en';
export { TYPES };
export const EVIDENCE = ['measured', 'experienced', 'anticipated', 'reasoned'];
const EVIDENCE_REQUIRED_FOR = ['Practice', 'Pitfall'];
const ROOT_KEYS = ['okf_version', 'title', 'description', 'license'];

/**
 * The longest a page name may be where the site lists pages by name (sidebar, breadcrumb, previous and next page), in characters.
 * Japanese, Chinese and Korean characters are about twice as wide as Latin ones, so they get half the count.
 * A title longer than this needs a shorter "x-okfbp-nav-title"; a nav title is never longer than this.
 */
export const NAV_TITLE_LIMITS = { en: 40, es: 40, ja: 20, 'zh-hans': 20, ko: 20 };
const NAV_TITLE_KEY = 'x-okfbp-nav-title';
const charCount = (text) => [...text.trim()].length;

export const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

/**
 * Checks every language directory under `root` (the `bundle/` directory).
 * `terms` is a glossary from loadTerms() ({ label, data } or { label, error }); without it, words are not checked.
 * `ui` is the site's interface strings from loadUiStrings(); with it (and a glossary) they get the same word checks.
 * Returns { findings: [{ severity, code, path, message }], summary: { errors, warnings } }.
 */
export function checkBundle(root, { strictTranslations = false, terms, ui } = {}) {
  const findings = [];
  const add = (severity, code, path, message) => findings.push({ severity, code, path, message });
  const translationSeverity = strictTranslations ? 'error' : 'warning';

  const languages = readdirSync(root).filter((name) => statSync(join(root, name)).isDirectory()).sort();
  if (!languages.includes(SOURCE_LANGUAGE)) {
    add('error', 'missing-source-bundle', SOURCE_LANGUAGE, `Create the English bundle at ${SOURCE_LANGUAGE}/; every translation is checked against it.`);
    return finish(findings);
  }

  const bundles = new Map(languages.map((lang) => [lang, loadBundle(root, lang)]));
  const source = bundles.get(SOURCE_LANGUAGE);

  for (const [lang, bundle] of bundles) {
    checkBundleFiles(lang, bundle, add, source);
    for (const [rel, { buffer }] of bundle.files) {
      if (!rel.endsWith('.md')) continue;
      for (const line of unrenderedBold(buffer.toString('utf8'))) {
        add('error', 'unrendered-emphasis', `${lang}/${rel}`, `Line ${line}: a ** next to punctuation will not render as bold (CommonMark needs a space or punctuation on the outer side). Move the punctuation outside the bold text, as in **text**。`);
      }
    }
    if (lang !== SOURCE_LANGUAGE) checkTranslations(lang, bundle, source, add, translationSeverity);
  }
  checkSentenceLength(source, add);
  if (terms) checkTerms(bundles, terms, add, ui);
  return finish(findings);
}

const PUNCT = /[\p{P}\p{S}]/u;
const SPACE = /\s/;

/**
 * Line numbers where a ** pair cannot open or close under the CommonMark flanking rules,
 * which happens in CJK text when the bold text starts or ends with punctuation: **文。**次 shows the asterisks.
 * Pairs are taken in order within a line; a line with an odd number of ** is left alone.
 */
export function unrenderedBold(text) {
  const code = (span) => 'x'.repeat(span.length);
  const lines = maskNonProse(text.replace(/``[^\n]*?``|`[^`\n]*`/g, code)).split('\n');
  const bad = [];
  lines.forEach((line, i) => {
    const at = [...line.matchAll(/(?<!\*)\*\*(?!\*)/g)].map((m) => m.index);
    if (at.length === 0 || at.length % 2) return;
    const ok = at.every((pos, n) => {
      const prev = line[pos - 1] ?? ' ';
      const next = line[pos + 2] ?? ' ';
      const [inner, outer] = n % 2 === 0 ? [next, prev] : [prev, next];
      if (SPACE.test(inner)) return false;
      return !PUNCT.test(inner) || SPACE.test(outer) || PUNCT.test(outer);
    });
    if (!ok) bad.push(i + 1);
  });
  return bad;
}

/** English is the source of every translation, so its sentences are kept short enough to translate the same way four times. */
function checkSentenceLength(source, add) {
  for (const [rel, { buffer, frontmatter }] of source.files) {
    for (const s of longSentences(buffer.toString('utf8'), frontmatter.data?.description)) {
      const start = s.text.length > 70 ? `${s.text.slice(0, 70)}...` : s.text;
      add('error', 'long-sentence', `${SOURCE_LANGUAGE}/${rel}`, `Line ${s.line}: a sentence of ${s.words} words, over the limit of ${MAX_SENTENCE_WORDS}; split it or cut it. It starts "${start}"`);
    }
  }
}

export function finish(findings) {
  const order = { error: 0, warning: 1 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || a.path.localeCompare(b.path) || a.code.localeCompare(b.code));
  const errors = findings.filter((f) => f.severity === 'error').length;
  return { findings, summary: { errors, warnings: findings.length - errors } };
}

function loadBundle(root, lang) {
  const files = new Map();
  const assets = new Set();
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, lang, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(rel);
      else if (!entry.name.endsWith('.md')) assets.add(rel);
      else {
        const buffer = readFileSync(join(root, lang, rel));
        files.set(rel, { buffer, frontmatter: parseFrontmatter(buffer.toString('utf8')) });
      }
    }
  };
  walk('');
  return { lang, files, assets };
}

const kindOf = (rel) => {
  const name = posix.basename(rel);
  if (name === 'index.md') return rel === 'index.md' ? 'root-index' : 'index';
  if (name === 'log.md') return 'log';
  return 'maybe-concept';
};

const isFilled = (value) => typeof value === 'string' && value.trim() !== '';

function checkBundleFiles(lang, bundle, add, source) {
  const here = (rel) => `${lang}/${rel}`;
  const conceptPaths = [];

  if (!bundle.files.has('index.md')) {
    add('error', 'missing-root-index', here('index.md'), 'Add an index.md at the root of the bundle; it is the entry point every concept must be reachable from.');
  }

  for (const [rel, { frontmatter }] of bundle.files) {
    const kind = kindOf(rel);
    if (frontmatter.error) {
      add('error', 'bad-frontmatter', here(rel), `The frontmatter is not valid YAML (${frontmatter.error}).`);
      continue;
    }
    if (kind === 'root-index') {
      const data = frontmatter.data ?? {};
      for (const key of ROOT_KEYS) {
        if (!isFilled(data[key])) add('error', 'missing-root-key', here(rel), `Add "${key}" to the frontmatter of the root index.md.`);
      }
    } else if (kind === 'index' || kind === 'log') {
      if (frontmatter.present) {
        add('error', 'unexpected-frontmatter', here(rel), `Remove the frontmatter; ${posix.basename(rel)} files other than the root index.md have none.`);
      }
    } else if (!frontmatter.present) {
      add('warning', 'no-frontmatter', here(rel), 'This file has no frontmatter, so it is not treated as a concept. Add frontmatter or remove the file.');
    } else {
      conceptPaths.push(rel);
      checkConceptFrontmatter(lang, rel, frontmatter.data, add);
    }
  }

  checkLinks(lang, bundle, conceptPaths, add, source);
  checkIndexLines(lang, bundle, conceptPaths, add);
  checkIndexesAreReadable(lang, bundle, add);
}

const INDEX_LINE = /^\s*[*-]\s+\[(.+?)\]\(([^)\s]+)\)\s+-\s+(.*?)\s*$/;
const squash = (text) => text.trim().replace(/\s+/g, ' ');

/**
 * An index line repeats the page's description (`* [Title](page.md) - description`). When the page's description is
 * edited and the line is not, a reader who only reads the index gets the old summary. Report each line whose text
 * differs from the description of the concept it links to, with the line to write instead.
 */
function checkIndexLines(lang, bundle, conceptPaths, add) {
  for (const [rel, { buffer }] of bundle.files) {
    if (posix.basename(rel) !== 'index.md') continue;
    let inFence = false;
    buffer.toString('utf8').split('\n').forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;
      const match = INDEX_LINE.exec(line);
      if (!match) return;
      const [, label, target, text] = match;
      const resolved = resolveLink(target, rel);
      if (resolved === null || !conceptPaths.includes(resolved)) return;
      const description = bundle.files.get(resolved).frontmatter.data?.description;
      if (!isFilled(description) || squash(description) === squash(text)) return;
      add('warning', 'index-line-drift', `${lang}/${rel}`,
        `Line ${i + 1}: the text after the link differs from the description of ${resolved}. Write the line as: * [${label}](${target}) - ${squash(description)}`);
    });
  }
}

function checkIndexesAreReadable(lang, bundle, add) {
  for (const [rel, { buffer }] of bundle.files) {
    if (posix.basename(rel) !== 'index.md' || !unreadableIndex(buffer.toString('utf8'))) continue;
    add('error', 'unreadable-index', `${lang}/${rel}`,
      'The site reads no entry from this index.md, so it shows no table of contents. Write each item as "- [Title](/path.md): description" (a half-width or full-width colon, or a dash, between the link and the description).');
  }
}

function checkConceptFrontmatter(lang, rel, data, add) {
  const path = `${lang}/${rel}`;
  for (const key of ['type', 'title', 'description']) {
    if (!isFilled(data[key])) add('error', 'missing-key', path, `Add a non-empty "${key}" to the frontmatter.`);
  }
  if (isFilled(data.type) && !TYPES.includes(data.type)) {
    add('error', 'bad-type', path, `"type: ${data.type}" is not in the vocabulary, so it has no reader purpose (tools/lib/diataxis.js); use one of ${TYPES.join(', ')}.`);
  }
  if ('tags' in data && !(Array.isArray(data.tags) && data.tags.every((tag) => typeof tag === 'string'))) {
    add('error', 'bad-tags', path, '"tags" must be a YAML list of strings, for example [a, b].');
  }
  const evidence = data['x-okfbp-evidence'];
  if (evidence === undefined || evidence === null) {
    if (EVIDENCE_REQUIRED_FOR.includes(data.type)) {
      add('error', 'missing-evidence', path, `Add "x-okfbp-evidence" (${EVIDENCE.join(', ')}); it is required for ${data.type} pages.`);
    }
  } else if (!EVIDENCE.includes(evidence)) {
    add('error', 'bad-evidence', path, `"x-okfbp-evidence: ${evidence}" is not valid; use one of ${EVIDENCE.join(', ')}.`);
  }
  checkNavTitle(lang, path, data, add);
  if ('x-okfbp-okf-version' in data && !isFilled(data['x-okfbp-okf-version'])) {
    add('error', 'bad-okf-version', path, 'Write "x-okfbp-okf-version" as a quoted string such as "0.3"; an unquoted 0.3 is read as a number.');
  }
}

function checkNavTitle(lang, path, data, add) {
  const limit = NAV_TITLE_LIMITS[lang];
  const title = data.title;
  const nav = data[NAV_TITLE_KEY];
  if (nav !== undefined && nav !== null && !isFilled(nav)) {
    add('error', 'bad-nav-title', path, `"${NAV_TITLE_KEY}" must be a non-empty string; remove it if the title is short enough to stand alone.`);
    return;
  }
  if (limit === undefined) {
    add('error', 'nav-title-no-limit', path, `NAV_TITLE_LIMITS in tools/lib/check.js has no entry for "${lang}"; add the longest name length for this language.`);
    return;
  }
  if (isFilled(nav) && charCount(nav) > limit) {
    add('error', 'long-nav-title', path, `"${NAV_TITLE_KEY}" is ${charCount(nav)} characters; shorten it to ${limit} or fewer.`);
  }
  if (!isFilled(nav) && isFilled(title) && charCount(title) > limit) {
    add('error', 'missing-nav-title', path, `The title is ${charCount(title)} characters, more than the ${limit} a sidebar entry can hold; add "${NAV_TITLE_KEY}" with a name of ${limit} characters or fewer.`);
  }
}

function checkLinks(lang, bundle, conceptPaths, add, source) {
  const targetFile = (resolved) => {
    if (bundle.files.has(resolved)) return resolved;
    const asDir = posix.join(resolved, 'index.md');
    return bundle.files.has(asDir) ? asDir : null;
  };
  // A translation may link to a page that is not translated yet: that is reported as
  // "missing-translation" and the site falls back to the English page, so it is not a broken link here.
  const existsElsewhere = (resolved) =>
    bundle.assets.has(resolved) || (source !== bundle && (source.files.has(resolved) || source.assets.has(resolved)));

  const outgoing = new Map();
  for (const [rel, { buffer }] of bundle.files) {
    const reached = [];
    for (const target of extractLinks(buffer.toString('utf8'))) {
      const resolved = resolveLink(target, rel);
      if (resolved === null) continue;
      const found = targetFile(resolved);
      if (found) reached.push(found);
      else if (!existsElsewhere(resolved)) {
        add('error', 'broken-link', `${lang}/${rel}`, `The link "${target}" points at ${lang}/${resolved}, which does not exist; fix the path or remove the link.`);
      }
    }
    outgoing.set(rel, reached);
  }

  const reachable = new Set();
  const queue = bundle.files.has('index.md') ? ['index.md'] : [];
  while (queue.length) {
    const rel = queue.pop();
    if (reachable.has(rel)) continue;
    reachable.add(rel);
    queue.push(...outgoing.get(rel));
  }
  for (const rel of bundle.files.keys()) {
    const isConcept = conceptPaths.includes(rel);
    if ((isConcept || kindOf(rel) === 'index') && !reachable.has(rel)) {
      add('error', 'orphan', `${lang}/${rel}`, `Nothing links to this ${isConcept ? 'concept' : 'index'}; add a link to it from an index.md${isConcept ? '' : ' that is itself reachable from the root index.md'}.`);
    }
  }
}

function checkTerms(bundles, glossary, add, ui) {
  if (glossary.error) {
    add('error', 'bad-terms', glossary.label, `The glossary is not valid YAML (${glossary.error}).`);
    return;
  }
  const problems = validateTerms(glossary.data);
  for (const problem of problems) add('error', 'bad-terms', glossary.label, problem);
  if (problems.length) return;

  for (const [lang, bundle] of bundles) {
    if (lang === SOURCE_LANGUAGE) continue;
    if (!(lang in glossary.data.languages)) {
      add('error', 'terms-missing-language', lang, `${glossary.label} has no entries for "${lang}"; add the language and its words before adding translations.`);
      continue;
    }
    for (const [rel, { buffer, frontmatter }] of bundle.files) {
      for (const r of checkTermsInFile(buffer.toString('utf8'), frontmatter, lang, glossary)) add(r.severity, r.code, `${lang}/${rel}`, r.message);
    }
  }
  if (ui) checkUiStrings(ui, glossary, add);
}

function checkUiStrings(ui, glossary, add) {
  if (ui.error) {
    add('error', 'bad-ui-strings', ui.label, `The interface strings cannot be read (${ui.error}).`);
    return;
  }
  for (const [lang, entries] of ui.strings) {
    if (lang === SOURCE_LANGUAGE || !(lang in glossary.data.languages)) continue;
    for (const { key, text } of entries) {
      for (const r of checkTermsInString(text, `Language ${lang}, "${key}"`, lang, glossary)) add(r.severity, r.code, ui.label, r.message);
    }
  }
}

function checkTranslations(lang, bundle, source, add, severity) {
  const here = (rel) => `${lang}/${rel}`;

  for (const [rel, { frontmatter }] of bundle.files) {
    if (!source.files.has(rel) && kindOf(rel) !== 'maybe-concept') {
      add('error', 'missing-source', here(rel), `There is no ${SOURCE_LANGUAGE}/${rel}; remove this file or add the English original first.`);
      continue;
    }
    if (kindOf(rel) !== 'maybe-concept' || !frontmatter.present || frontmatter.error) continue;
    const data = frontmatter.data;
    const translationOf = data['x-okfbp-translation-of'];
    const stamped = data['x-okfbp-source-sha256'];
    if (!isFilled(translationOf)) add('error', 'missing-key', here(rel), 'Add "x-okfbp-translation-of" with the bundle path of the English original, for example /start/what-is-okf.md.');
    if (!isFilled(stamped)) add('error', 'missing-key', here(rel), 'Add "x-okfbp-source-sha256"; run tools/stamp-translation on this file.');

    const expected = `/${rel}`;
    if (isFilled(translationOf) && translationOf !== expected) {
      add('error', 'translation-path-mismatch', here(rel), `"x-okfbp-translation-of" is ${translationOf} but this file sits at ${expected}; a translation lives at the same path as its original.`);
    }
    const original = source.files.get(rel);
    if (!original) {
      add('error', 'missing-source', here(rel), `There is no ${SOURCE_LANGUAGE}${expected}; the translation points at nothing. Fix the path or add the English original.`);
      continue;
    }
    if (isFilled(translationOf) && translationOf !== expected) {
      const named = translationOf.replace(/^\/+/, '');
      if (!source.files.has(named)) {
        add('error', 'missing-source', here(rel), `"x-okfbp-translation-of: ${translationOf}" names ${SOURCE_LANGUAGE}${translationOf}, which does not exist.`);
      }
      continue;
    }
    if (isFilled(stamped) && stamped !== sha256(original.buffer)) {
      add(severity, 'stale-translation', here(rel), `The English original changed since this was translated; update the translation, then run tools/stamp-translation ${here(rel)}.`);
    }
  }

  for (const rel of source.files.keys()) {
    if (!bundle.files.has(rel)) {
      add(severity, 'missing-translation', here(rel), `${SOURCE_LANGUAGE}/${rel} has no ${lang} translation yet; add ${here(rel)}.`);
    }
  }
}
