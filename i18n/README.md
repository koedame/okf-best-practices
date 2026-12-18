# Translating the guide

English (`bundle/en/`) is the source. Each translation (`bundle/ja/`, `bundle/zh-hans/`, `bundle/es/`, `bundle/ko/`)
mirrors its paths and carries the same claims at the same strength: no added enthusiasm, no softened failure.

[`terms.yaml`](terms.yaml) fixes, for each language, the word to write for each recurring term, the words not to
write, and the house style. `tools/check-bundle` reads it and fails a translation that uses a word to avoid.

The rule behind every entry: **use the word a practitioner in that language actually reads and writes**, taken from
documentation they use (the language editions of MDN, Microsoft Learn, GitHub Docs, the Git book, the Kubernetes and
Python documentation, cloud providers' documentation, static site generators' documentation). A word-for-word
rendering is not good enough: "bundle" is "バンドル" in Japanese, not "束", because that is what Japanese developers
write. Where practitioners keep the English word (frontmatter, RAG, YAML), the glossary keeps it too. Nobody coins
words.

## Translating a page

Whoever translates, a person or a tool, follows the same steps.

1. Read the `languages.<code>.style` rules for your language and the entries for your language in `terms.yaml`.
2. Translate the English page at the same path. Translate meaning, not words. Keep in English: frontmatter keys,
   `type` values (`Practice`, `Pitfall`, ...), evidence levels where they appear as values (`measured`), file
   paths, URLs and code. Set `x-okfbp-translation-of` to the English page's bundle path.
   `x-okfbp-nav-title` is needed only when the translated title is longer than the limit for the language (20
   characters for Japanese, Chinese and Korean, 40 for Spanish; see `NAV_TITLE_LIMITS` in `tools/lib/check.js`). A
   translation whose title fits leaves it out, even if the English page has one.
3. Where a term has an entry, write its `use` word. Where a recurring term has no entry, do not decide by feel:
   find how practitioners write it (see "Adding or changing a term") and add the entry in the same change.
4. Record which English version you translated:

   ```sh
   cd tools
   ./stamp-translation ../bundle/ja/start/what-is-okf.md
   ```

5. Run the checks and fix what they report:

   ```sh
   ./check-bundle
   ```

   - `error avoided-term`: the page uses a word the glossary lists under `avoid` for your language. Write the
     `use` word instead. The message gives the line (counted in the whole file) and the word.
   - `warning term-variant`: the page writes a term in another form the glossary lists under `variants` (a
     spelling with or without a long vowel mark, or a second word in use for the same thing). Write the `use` form.
   - `error bad-terms`: `terms.yaml` itself is broken; the message says where.
   - `error ja-style` (Japanese only): textlint found a departure from the JTF style guide. The message gives the line,
     the column and the rule; the settings, and the one rule that is switched off, are in `tools/.textlintrc.yml`.

   Code blocks, inline code, link targets and URLs are not checked, nor are frontmatter keys. The `title` and
   `description` values are.

   The interface strings of the site (`site/src/i18n.js`: labels, evidence levels and their meanings) go through
   the same two checks for their language, and a finding names the language and the key, such as
   `Language ja, "ui.homeTagline"`. A word added to the glossary applies to them as well.

6. Ask for a reading by a native speaker (see the last section). Until one has read the translations, the site shows
   a notice on every translated page saying that an AI model made the translation and no native speaker has read it
   (`translationNoteTitle` and `translationNoteBody` in `site/src/i18n.js`). When a native speaker has read a
   language, record who and when in that language's `log.md`, and change the notice for that language.

## How `terms.yaml` is laid out

```yaml
languages:
  ja:
    name: Japanese
    matching: japanese          # how words are told apart; see below
    style:
      - rule: "One rule of the house style, in our own words."
        source: https://...     # the style guide the rule comes from
terms:
  - en: bundle
    meaning: A self-contained directory tree of OKF files distributed as a unit.
    ja:
      use: バンドル              # the word to write
      avoid: [束]               # words that are wrong here; using one is an error
      allow: [束ね]             # longer words that contain an avoided word and are fine
      variants: []              # other spellings or words for the same thing; using one is a warning
      sources:                  # pages where practitioners use the word
        - https://...
      note: Why this word, why English is kept, why a word is avoided.
```

Every term needs an entry for every language listed under `languages`. Only `use` is always required.
`sources` may be empty only when `use` is the English term and `note` says the translation could not be verified.

### How words are matched

Languages do not mark word boundaries the same way, so each language names a `matching` mode.

| Mode | Used for | A match is |
|---|---|---|
| `word` | Spanish and other languages with spaces between words | not touching another letter or digit on either side, in any case (so `paquete` is not found in `empaquetado`) |
| `japanese` | Japanese | a Han character at either end of the word does not touch another Han character, so `束` is not found in `約束`, `拘束` or `結束`. Kana around the word does not stop a match, so the verb `束ねる` is listed under `allow` |
| `chinese` | Chinese | found anywhere: running Chinese text is all Han characters, so there is no boundary to use. List longer words that are fine (`包含` for `包`) under `allow`, and prefer avoided words of two or more characters |
| `korean` | Korean | not preceded by another Hangul syllable; it may be followed by one, because particles attach to nouns (`묶음을`) |

In every mode, a Latin letter or digit at either end of the word must not touch another Latin letter or digit.

## Adding or changing a term

- **Cite where the word is used.** Each language entry lists, under `sources`, https URLs of pages in that
  language where practitioners use the word in this sense. Open the page and confirm the word is there; do not cite
  a page you have not read. A glossary page of a widely used product counts; a single blog post does not.
- **If you cannot find a source**, keep the English term and say so in `note`. Do not guess.
- **Add to `avoid` only words a translator would plausibly pick** and that are wrong or unnatural here, and say
  why in `note`. Check that the avoided word does not hit ordinary words of your language; if it does, add those
  words to `allow` (the checks also refuse an avoided word that matches inside the `use` word).
- **When you change a `use` word, change the existing translations in the same commit.** Add the old word to
  `avoid` (if it is wrong) or to `variants` (if it is only another form), so that `check-bundle` finds every
  place still using it.
- Write `meaning`, `note` and style rules in English, in your own words. Style guides are copyrighted; summarize
  a rule, do not copy it.
- Run `npm test` and `./check-bundle` in `tools/` before you push.

## Adding a language

1. Pick the language code the site will use in URLs (lowercase, such as `pt-br`).
2. Add `languages.<code>` to `terms.yaml`: `name`, `matching`, and the house style rules, each with the URL of the
   style guide it comes from (a Microsoft localization style guide for the language is a good start).
3. Add an entry for that language to every term. `check-bundle` reports `bad-terms` for each term without one.
4. Create `bundle/<code>/` with an `index.md` and a `log.md`, then translate pages as above. A language directory
   that `terms.yaml` does not list fails with `terms-missing-language`.
5. Add the language to the list in `site/site.config.mjs`.

## Asking for a native speaker's reading

The checks catch only the words already in the glossary. Before a translated page is published, ask someone who
reads the language natively, works in the field, and did not translate the page to read it. Give them the
English page, the translation and the entries for their language in `terms.yaml`, and ask them to mark:

- words a practitioner in their language would not use, with the word they would use;
- sentences that read as translated rather than written;
- claims that came out stronger or weaker than the English (an `anticipated` problem written as if it happened, a
  measured number rounded into "much");
- breaks of the house style for the language.

Each word they change becomes a glossary change with a source, as described above, so that the next page gets it
right without another reading.
