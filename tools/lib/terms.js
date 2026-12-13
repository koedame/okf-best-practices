import { readFileSync } from 'node:fs';
import { decodeUtf8 } from './utf8.js';
import { parse } from 'yaml';
import { locateFrontmatter } from './frontmatter.js';

/**
 * How a word is told apart from the text around it, per language (`matching` in i18n/terms.yaml).
 * - word:   languages that put spaces between words. A match may not touch another letter or digit on either side.
 * - japanese: a Han character at either end of the word may not touch another Han character, so a one-character
 *             word such as 束 is not found inside 約束 or 拘束 (kana usually separates words). Kana ends are not bounded.
 * - chinese:  no boundary for Han characters: running Chinese text is all Han, so a boundary would hide every match.
 *             Longer words that contain an avoided word (包 in 包含) are listed under "allow".
 * - korean:   a word may not start right after another Hangul syllable, but may be followed by one (particles attach).
 * In every mode, a Latin letter or digit at either end of the word may not touch another Latin letter or digit.
 */
export const MATCHING = ['word', 'japanese', 'chinese', 'korean'];

const ENTRY_KEYS = ['use', 'avoid', 'allow', 'variants', 'sources', 'note'];
const LANGUAGE_KEYS = ['name', 'matching', 'style'];
const TERM_KEYS = ['en', 'meaning'];
const TOP_KEYS = ['version', 'languages', 'terms'];

const LATIN = /[\p{Script=Latin}\p{N}]/u;
const HAN = /\p{Script=Han}/u;
const HANGUL = /\p{Script=Hangul}/u;
const NOT_LATIN_BEFORE = '(?<![\\p{Script=Latin}\\p{N}])';
const NOT_LATIN_AFTER = '(?![\\p{Script=Latin}\\p{N}])';

/** Reads and parses a glossary file. Returns { label, data } or { label, error }. */
export function loadTerms(file, label = file) {
  let data;
  try {
    data = parse(decodeUtf8(readFileSync(file)));
  } catch (error) {
    return { label, error: error.message.split('\n')[0] };
  }
  return { label, data };
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isMapping = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isHttps = (value) => typeof value === 'string' && /^https:\/\/[^\s]+$/.test(value);

/** Returns a list of problems with the glossary, as sentences. An empty list means it can be used. */
export function validateTerms(data) {
  const problems = [];
  if (!isMapping(data)) return ['The glossary must be a YAML mapping with "languages" and "terms".'];
  for (const key of Object.keys(data)) if (!TOP_KEYS.includes(key)) problems.push(`Unknown top-level key "${key}".`);
  if (!isMapping(data.languages) || Object.keys(data.languages).length === 0) {
    problems.push('Add "languages": a mapping from each translation language code to its name, matching mode and style rules.');
    return problems;
  }
  if (!Array.isArray(data.terms) || data.terms.length === 0) {
    problems.push('Add "terms": a list of terms.');
    return problems;
  }

  const languages = Object.keys(data.languages);
  for (const [lang, info] of Object.entries(data.languages)) {
    const where = `languages.${lang}`;
    if (!isMapping(info)) { problems.push(`${where} must be a mapping.`); continue; }
    for (const key of Object.keys(info)) if (!LANGUAGE_KEYS.includes(key)) problems.push(`${where} has an unknown key "${key}".`);
    if (!isText(info.name)) problems.push(`${where} needs a "name".`);
    if (!MATCHING.includes(info.matching)) problems.push(`${where}.matching must be one of ${MATCHING.join(', ')}.`);
    if (!Array.isArray(info.style) || info.style.length === 0) {
      problems.push(`${where}.style needs at least one rule.`);
    } else {
      info.style.forEach((rule, i) => {
        if (!isMapping(rule) || !isText(rule.rule) || !isHttps(rule.source)) {
          problems.push(`${where}.style[${i}] needs "rule" (a sentence) and "source" (an https URL).`);
        }
      });
    }
  }

  const seen = new Set();
  data.terms.forEach((term, i) => {
    const name = isMapping(term) && isText(term.en) ? term.en : `#${i + 1}`;
    const where = `term "${name}"`;
    if (!isMapping(term) || !isText(term.en)) { problems.push(`Term ${name} needs "en", the English term.`); return; }
    if (seen.has(term.en.toLowerCase())) problems.push(`${where} is listed more than once.`);
    seen.add(term.en.toLowerCase());
    if (!isText(term.meaning)) problems.push(`${where} needs "meaning", one line on what it means in this guide.`);
    for (const key of Object.keys(term)) {
      if (!TERM_KEYS.includes(key) && !languages.includes(key)) problems.push(`${where} has an unknown key "${key}".`);
    }
    for (const lang of languages) {
      const entry = term[lang];
      const at = `${where}, ${lang}`;
      if (!isMapping(entry)) { problems.push(`${at}: add an entry with at least "use".`); continue; }
      for (const key of Object.keys(entry)) if (!ENTRY_KEYS.includes(key)) problems.push(`${at}: unknown key "${key}".`);
      if (!isText(entry.use)) { problems.push(`${at}: "use" must be the word to write.`); continue; }
      for (const key of ['avoid', 'allow', 'variants']) {
        if (key in entry && !(Array.isArray(entry[key]) && entry[key].every(isText))) problems.push(`${at}: "${key}" must be a list of words.`);
      }
      const sources = entry.sources ?? [];
      if (!Array.isArray(sources) || !sources.every(isHttps)) {
        problems.push(`${at}: "sources" must be a list of https URLs.`);
      } else if (sources.length === 0) {
        if (entry.use.toLowerCase() !== term.en.toLowerCase() || !isText(entry.note)) {
          problems.push(`${at}: without sources, "use" must be the English term and "note" must say that it could not be verified.`);
        }
      }
      const mode = data.languages[lang]?.matching;
      if (MATCHING.includes(mode) && Array.isArray(entry.avoid) && entry.avoid.every(isText)) {
        const allow = Array.isArray(entry.allow) ? entry.allow.filter(isText) : [];
        for (const word of entry.avoid) {
          if (findWord(entry.use, word, mode, allow).length) problems.push(`${at}: the word to avoid "${word}" is found inside the word to use "${entry.use}".`);
        }
      }
      if (Array.isArray(entry.variants) && entry.variants.some((v) => isText(v) && v.toLowerCase() === entry.use.toLowerCase())) {
        problems.push(`${at}: a variant repeats the word to use.`);
      }
    }
  });
  return problems;
}

const blank = (text) => text.replace(/[^\n]/g, ' ');

/**
 * Replaces everything that is not prose with spaces, keeping every line's length:
 * the frontmatter, fenced code, inline code, link targets, reference definitions, autolinks and bare URLs.
 */
export function maskNonProse(text) {
  const block = locateFrontmatter(text);
  let out = block ? blank(text.slice(0, block.bodyStart)) + text.slice(block.bodyStart) : text;
  out = out
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, blank)
    .replace(/``[^\n]*?``|`[^`\n]*`/g, blank)
    .replace(/\]\([^)\n]*\)/g, (link) => `]${blank(link.slice(1))}`)
    .replace(/^([ \t]*\[[^\]\n]+\]:)([^\n]*)$/gm, (_, label, rest) => label + blank(rest))
    .replace(/<[a-z][a-z0-9+.-]*:[^\s>]*>/gi, blank)
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s<>()]+/gi, blank);
  return out;
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function before(ch, mode) {
  if (mode === 'word') return '(?<![\\p{L}\\p{N}])';
  if (LATIN.test(ch)) return NOT_LATIN_BEFORE;
  if (mode === 'japanese' && HAN.test(ch)) return '(?<!\\p{Script=Han})';
  if (mode === 'korean' && HANGUL.test(ch)) return '(?<!\\p{Script=Hangul})';
  return '';
}

function after(ch, mode) {
  if (mode === 'word') return '(?![\\p{L}\\p{N}])';
  if (LATIN.test(ch)) return NOT_LATIN_AFTER;
  if (mode === 'japanese' && HAN.test(ch)) return '(?!\\p{Script=Han})';
  return '';
}

const wordPattern = (word, mode) => {
  const chars = [...word];
  const body = escape(word).replace(/\s+/g, '\\s+');
  return new RegExp(before(chars[0], mode) + body + after(chars[chars.length - 1], mode), 'giu');
};

/** Returns the [start, end) positions of `word` in `text` under `mode`, skipping matches inside an allowed word. */
export function findWord(text, word, mode, allow = []) {
  const allowed = [];
  for (const a of allow) {
    for (const m of text.matchAll(new RegExp(escape(a).replace(/\s+/g, '\\s+'), 'giu'))) allowed.push([m.index, m.index + m[0].length]);
  }
  const found = [];
  for (const m of text.matchAll(wordPattern(word, mode))) {
    const start = m.index;
    const end = start + m[0].length;
    if (!allowed.some(([s, e]) => s <= start && end <= e)) found.push([start, end]);
  }
  return found;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/**
 * Finds words to avoid and other spellings in one translated file.
 * Returns [{ severity, code, message }].
 */
export function checkTermsInFile(text, frontmatter, lang, glossary) {
  const places = [{ text: maskNonProse(text), where: (index, t) => `Line ${lineOf(t, index)}` }];
  for (const key of ['title', 'description']) {
    const value = frontmatter?.data?.[key];
    if (typeof value === 'string') places.push({ text: value, where: () => `Frontmatter "${key}"` });
  }
  return checkTermsInPlaces(places, lang, glossary);
}

/**
 * Same checks for one interface string (a value in site/src/i18n.js). `where` names it in the message.
 * Returns [{ severity, code, message }].
 */
export function checkTermsInString(text, where, lang, glossary) {
  return checkTermsInPlaces([{ text, where: () => where }], lang, glossary);
}

function checkTermsInPlaces(places, lang, glossary) {
  const mode = glossary.data.languages[lang].matching;
  const label = glossary.label;
  const results = [];
  for (const term of glossary.data.terms) {
    const entry = term[lang];
    const allow = entry.allow ?? [];
    for (const { text: t, where } of places) {
      for (const word of entry.avoid ?? []) {
        for (const [start, end] of findWord(t, word, mode, allow)) {
          results.push({
            severity: 'error',
            code: 'avoided-term',
            message: `${where(start, t)}: "${t.slice(start, end)}" is listed in ${label} as a word to avoid for "${term.en}"; write "${entry.use}".`,
          });
        }
      }
      for (const word of entry.variants ?? []) {
        for (const [start, end] of findWord(t, word, mode, allow)) {
          results.push({
            severity: 'warning',
            code: 'term-variant',
            message: `${where(start, t)}: "${t.slice(start, end)}" is listed in ${label} as another form of "${entry.use}" (${term.en}); write "${entry.use}" to keep one form.`,
          });
        }
      }
    }
  }
  return results;
}
