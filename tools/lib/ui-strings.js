import { pathToFileURL } from 'node:url';
import { TYPES, EVIDENCE } from './check.js';

const isText = (value) => typeof value === 'string' && value.trim() !== '';

/** Collects every string in `value` with its dotted key; plural forms such as { one, other } become key.one, key.other. */
function collect(value, key, out) {
  if (isText(value)) out.push({ key, text: value });
  else if (value !== null && typeof value === 'object') {
    for (const [name, inner] of Object.entries(value)) collect(inner, `${key}.${name}`, out);
  }
}

/**
 * Reads the interface strings of the site (site/src/i18n.js) through its exports, so the file needs no
 * special format and this tool needs nothing from the site's dependencies (the file must import nothing).
 * `languages` are the language codes to read. Returns { label, strings: Map(lang -> [{ key, text }]) } or { label, error }.
 */
export async function loadUiStrings(file, languages, label = file) {
  let mod;
  try {
    mod = await import(pathToFileURL(file).href);
  } catch (error) {
    return { label, error: String(error.message).split('\n')[0] };
  }
  for (const name of ['ui', 'typeLabel', 'evidenceLabel', 'evidenceMeaning']) {
    if (typeof mod[name] !== 'function') return { label, error: `it does not export the function "${name}"` };
  }
  const fallback = mod.ui('en');
  const strings = new Map();
  for (const lang of languages) {
    // An unknown language falls back to English in the site; that text is not this language's.
    const own = mod.ui(lang);
    if (own === fallback && lang !== 'en') continue;
    const out = [];
    collect(own, 'ui', out);
    for (const type of TYPES) collect(mod.typeLabel(lang, type), `typeLabel.${type}`, out);
    for (const level of EVIDENCE) {
      collect(mod.evidenceLabel(lang, level), `evidenceLabel.${level}`, out);
      collect(mod.evidenceMeaning(lang, level), `evidenceMeaning.${level}`, out);
    }
    strings.set(lang, out);
  }
  return { label, strings };
}
