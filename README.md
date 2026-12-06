# OKF Best Practices

Field-tested practices for the [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format):
what worked, what failed, and why.

> **Status: early work in progress.** The guide, the website and the agent skill are being written in this repository.

This is an unofficial, community-maintained guide. It is not affiliated with or endorsed by the maintainers of the
OKF specification. The specification itself lives in the
[open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) repository and is the
normative source; where this guide and the specification disagree, the specification wins.

## What is here

| Path | Contents |
|---|---|
| `bundle/` | The guide itself, kept as an OKF bundle (Markdown with YAML frontmatter). `bundle/en/` is the source; `ja`, `zh-hans`, `es` and `ko` are translations that mirror its paths. |
| `site/` | The static website ([Astro](https://astro.build) with [Basecoat UI](https://basecoatui.com)). It reads `bundle/` in place and builds one page per Markdown file in each language, plus the Markdown sources, `llms.txt`, `sitemap.xml`, `robots.txt`, `/.well-known/security.txt` and archives of each language. |
| `i18n/` | The glossary of the words each translation uses (`terms.yaml`) and the [guide for translators](./i18n/README.md). |
| `tools/` | `check-bundle` validates the bundle and checks translations against the glossary; `stamp-translation` records which English version a translation was written against. |
| `.github/` | Workflows (bundle checks, dependency audit, CodeQL) and Dependabot settings. |

More will be listed here as it lands.

## Issues and pull requests

This repository does not take issues or pull requests; both are turned off. The guide records what one team
measured and experienced, so every claim has to trace back to that team's own evidence.
Security problems are the exception: report them privately as described in [SECURITY.md](./SECURITY.md).

## Working on the bundle

Requires Node.js 22 or newer.

```sh
cd tools
npm ci
npm test              # tests of the checks themselves
./check-bundle        # validates every language under ../bundle
```

`check-bundle` prints one line per finding, `<severity> <code> <path>: <message>`, followed by a count, and exits 1 if
there are errors. A translation whose English original has changed, and an English page with no translation, are
warnings; add `--strict-translations` to make them errors, or `--json` for machine-readable output.

After you update a translation to match the English page, record that with
`./stamp-translation ../bundle/ja/start/what-is-okf.md`. It rewrites only the `x-okfbp-source-sha256` line.

Translations are also checked against `i18n/terms.yaml`: a word the glossary tells that language to avoid is an
error, another spelling of a glossary word is a warning. How to translate, and how to add a term or a language, is
in [i18n/README.md](./i18n/README.md).

## Working on the site

Requires Node.js 22.12 or newer. Nothing is loaded from outside the site: no CDN, no web fonts, no analytics.

```sh
cd site
npm ci
npm run build                      # writes site/dist
npm test                           # unit tests of the URL and table-of-contents helpers
npx playwright install chromium    # once
npm run test:pages                 # opens every built page in Chromium (needs a build first)
npm run screenshots                # writes site/screenshots
```

`npm run test:pages` serves `dist/` with the rules from `site/public/_headers` and checks every page for console
errors, Content-Security-Policy violations, requests to other hosts, the head elements, unique titles and
descriptions, reciprocal `hreflang` links, working internal links, a real 404 status, keyboard access and
axe-core (WCAG 2.2 AA) in both light and dark themes.

The production address is set in one place, `site/site.config.mjs`, together with the list of languages.
URLs: English pages have no prefix (`/start/what-is-okf/`), the other languages live under `/<language>/`.
A language that lacks a page shows the English one with a notice; a translation whose English original changed
shows a notice linking to the English page.

### Frontmatter

Concept pages (any Markdown file other than `index.md` and `log.md`) need `type`, `title` and `description`.
`type` is one of `Overview`, `Concept`, `Practice`, `Pitfall`, `Comparison`, `Playbook`, `Reference`, `Policy`.
Optional: `tags` (a list), `x-okfbp-okf-version`, and `x-okfbp-evidence` (`measured`, `experienced`, `anticipated` or
`reasoned`; required for `Practice` and `Pitfall`). Translations also need `x-okfbp-translation-of` (the English
page's bundle path) and `x-okfbp-source-sha256`.

## License

- Code and tooling: [Apache-2.0](./LICENSE)
- The guide (everything under `bundle/`): [CC BY 4.0](./bundle/LICENSE)
