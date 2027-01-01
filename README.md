<div align="center">

# OKF Best Practices

**Field-tested practices for the Open Knowledge Format (OKF): what worked, what failed, and why.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png">
  <img alt="The home page of the OKF Best Practices website: the title and the four levels of evidence every page states, with the commands that add the MCP server and the skill to an agent" src="docs/images/hero-light.png">
</picture>

[![CI](https://github.com/koedame/okf-best-practices/actions/workflows/ci.yml/badge.svg)](https://github.com/koedame/okf-best-practices/actions/workflows/ci.yml)
![Languages: 5](https://img.shields.io/badge/languages-5-1d4ed8)
![MCP: read-only](https://img.shields.io/badge/MCP-read--only-1d4ed8)
![Code: Apache-2.0](https://img.shields.io/badge/code-Apache--2.0-1d4ed8)
![Guide: CC BY 4.0](https://img.shields.io/badge/guide-CC%20BY%204.0-1d4ed8)

[Read the guide](https://okf-best-practices.koeda.me) · [Highlights](#highlights) · [For AI agents](#for-ai-agents) · [What is here](#what-is-here) · [Contributing](#contributing) · [Disclaimer](#disclaimer)

</div>

An unofficial guide to the [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format),
written from the Koedame developer community's own adoption.
Read it at **<https://okf-best-practices.koeda.me>**, in English, Japanese, Simplified Chinese, Spanish and Korean.

**For AI agents:** [add the MCP server or install the skill](#for-ai-agents) to use the guide from Claude Code, Codex, Gemini CLI, GitHub Copilot, Cursor and other agents.

## For AI agents

The page [Use this guide from an agent](https://okf-best-practices.koeda.me/meta/use-with-agents/) has the details
and more configuration examples.

**MCP.** `https://okf-best-practices.koeda.me/mcp` is a read-only MCP server (Streamable HTTP, no sign-in, no
session) with the tools `search`, `get_page` and `list_pages`, every page as a resource, and the skill through the MCP
skills extension. Add it to your agent:

| Agent | Command or setting |
|---|---|
| Claude Code | `claude mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| Codex (CLI and IDE extension) | `codex mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| Gemini CLI | `gemini mcp add --scope user --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot CLI | `copilot mcp add --transport http okf-best-practices https://okf-best-practices.koeda.me/mcp` |
| OpenCode | `opencode mcp add okf-best-practices --url https://okf-best-practices.koeda.me/mcp` |
| GitHub Copilot in VS Code | the `servers` entry in `.vscode/mcp.json` |
| Cursor | the `mcpServers` entry in `~/.cursor/mcp.json` or `.cursor/mcp.json` |
| Windsurf | the `serverUrl` entry in `~/.codeium/windsurf/mcp_config.json` |
| Claude Desktop and claude.ai | Customize, Connectors, Add custom connector; enter the URL and choose No sign-in |
| ChatGPT | Plugins, Add custom MCP server; enter the URL and choose No authentication |

The server is also listed in the official MCP Registry as `io.github.koedame/okf-best-practices`.

The settings-file entries are on the [agent page](https://okf-best-practices.koeda.me/meta/use-with-agents/#connect-to-the-mcp-endpoint).

**Skill.** Every route installs the same `skills/okf-best-practices/` directory.

In Claude Code, type `/okf-bp` followed by your request as a short form of `/okf-best-practices`. The plugin installs both
names.

| Agent | Install |
|---|---|
| Claude Code | `/plugin marketplace add koedame/okf-best-practices`, then `/plugin install koedame@okf-best-practices` |
| Codex (CLI and IDE extension) | `codex plugin marketplace add koedame/okf-best-practices`, then `codex plugin add okf-best-practices@koedame` |
| Gemini CLI | `gemini extensions install https://github.com/koedame/okf-best-practices` (the skill and the MCP server together) |
| GitHub Copilot CLI | `copilot plugin marketplace add koedame/okf-best-practices`, then `copilot plugin install koedame@okf-best-practices` |
| Any agent that has the skills CLI | `npx skills add koedame/okf-best-practices` |
| Claude Desktop and claude.ai | zip the `okf-best-practices` directory; Customize, Skills, upload the zip |
| Everything else | copy the directory by hand (below) |

From a shell, the Claude Code route is `claude plugin marketplace add koedame/okf-best-practices` followed by
`claude plugin install koedame@okf-best-practices`.

By hand, copy `skills/okf-best-practices/` to where your agent reads skills: `.agents/skills/` in a project or
`~/.agents/skills/` for every project (Codex, Gemini CLI, GitHub Copilot, Cursor, OpenCode and Windsurf read it), or
`.claude/skills/` and `~/.claude/skills/` for Claude Code:

```sh
git clone --depth 1 https://github.com/koedame/okf-best-practices.git
mkdir -p ~/.agents/skills
cp -R okf-best-practices/skills/okf-best-practices ~/.agents/skills/
```

The guide is also available as [`llms.txt`](https://okf-best-practices.koeda.me/llms.txt), as Markdown at every page's
address with `.md` instead of the trailing slash, and as one `.tar.gz` archive per language.

## Highlights

- **Every page says how we know.** Each practice and pitfall carries one of four levels of evidence: measured, experienced, anticipated or reasoned.
- **Five languages.** English is the source; Japanese, Simplified Chinese, Spanish and Korean mirror its paths and are checked against a glossary.
- **Made for agents.** A read-only MCP server with 3 tools (`search`, `get_page`, `list_pages`), an agent skill, `llms.txt`, and Markdown at every page's address.
- **Search on the site.** A search form (press `/`) looks through the pages of the language you are reading, in the browser, so the words you type are not sent anywhere.
- **Nothing loaded from outside.** No CDN, no third-party fonts and no analytics; the site serves everything itself.
- **Checked on itself.** Sentence length, Japanese style, translations and the skill are checked in CI, and the checks are a worked example for your own bundle.
- **The specification wins.** The guide is not the normative source; where it disagrees with the OKF specification, the specification is right.

## What is here

| Path | Contents |
|---|---|
| `bundle/` | The guide itself, kept as an OKF bundle (Markdown with YAML frontmatter). `bundle/en/` is the source; `ja`, `zh-hans`, `es` and `ko` are translations that mirror its paths. |
| `site/` | The website: static pages plus a small Worker (`site/worker/`) that answers `/mcp`. The static part is built with [Astro](https://astro.build) and [Basecoat UI](https://basecoatui.com). It reads `bundle/` in place and builds one page per Markdown file in each language, plus the Markdown sources, `llms.txt`, `sitemap.xml`, `robots.txt`, `/.well-known/security.txt` and archives of each language. |
| `skills/` | The `okf-best-practices` agent skill ([Agent Skills](https://agentskills.io/) format): steps for creating, converting, fixing and checking an OKF bundle, with the v0.3 rules, templates and checks under `references/`. `okf-bp` is a short name that loads it. |
| `.claude-plugin/` | The plugin and marketplace manifests that let Claude Code (and GitHub Copilot CLI) install the skill from this repository. |
| `plugin.json`, `.agents/plugins/`, `gemini-extension.json` | The manifests that let Codex (and other agents that read the Agent Plugins format) and Gemini CLI install the skill from this repository. They point at the same `skills/` directory. |
| `i18n/` | The glossary of the words each translation uses (`terms.yaml`) and the [guide for translators](./i18n/README.md). |
| `tools/` | The checks this repository runs on itself. They are also a worked example for people who write a checker for their own bundle (not a supported tool; see the skill's `references/checks.md`). `check-bundle` validates the bundle and checks translations against the glossary; `stamp-translation` records which English version a translation was written against; `check-skill` checks the skill and the plugin manifests, and that the skill still agrees with the pages and specification it was written from; `stamp-skill` records that it was checked. |
| `.github/` | Workflows (bundle and skill checks; site build, tests and deploy; MCP Registry publishing; dependency audit; CodeQL) and Dependabot settings. |

More will be listed here as it lands.

## Contributing

This repository does not take issues or pull requests; both are turned off. Questions, corrections to a page, and
what you found while using OKF go to [Discussions](https://github.com/koedame/okf-best-practices/discussions): use
**Q&A** for a question or a mistake in the guide, **Ideas** for a page or a change you would like, and **Show and tell**
for what happened when you tried something from the guide.

The guide records what the Koedame developer community measured and experienced, so every claim has to trace back to
its own evidence. A finding from a discussion is added to the guide only after the maintainers have checked it
themselves and given it its level of evidence, and the text of a post is not copied into the guide. Please do not
put anything in a discussion that you cannot share publicly.

Security problems are the exception: report them privately as described in [SECURITY.md](./SECURITY.md), not in
Discussions.

<details>
<summary><b>Working on the bundle</b></summary>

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

`./check-skill` checks the skill under `skills/` and the manifests in `.claude-plugin/`: the `SKILL.md` frontmatter,
relative links and heading anchors, links to guide pages (each must have a page in `bundle/en/`), files that no link
reaches, and that neither manifest sets `version` (so every commit reaches users as an update).

It also checks that the skill still agrees with what it was written from. `tools/skill-sources.json` records the SHA-256
of every guide page a skill file links to, and of the OKF specification for files that cite it. A page that changed since
is a warning (an error with `--strict-sources`). `--fetch` compares the specification on its main branch with the
recorded one, and treats a specification it cannot read as an error. After you read what changed and update the skill
file, run `./stamp-skill --spec-from-upstream skills/okf-best-practices/SKILL.md` (without the option if the
specification did not change; with no file name, every skill file is stamped). The check that runs on every pull request
is the plain `./check-skill`, which only warns about a changed page. Run `./check-skill --fetch --strict-sources` to
see everything that has drifted, including the specification.

After you update a translation to match the English page, record that with
`./stamp-translation ../bundle/ja/start/what-is-okf.md`. It rewrites only the `x-okfbp-source-sha256` line.

Translations are also checked against `i18n/terms.yaml`: a word the glossary tells that language to avoid is an
error, another spelling of a glossary word is a warning.

`check-bundle` also checks the prose itself, and fails on either of these:

- **English sentence length.** No sentence in `bundle/en` runs past 50 words (`long-sentence`). A list item counts as one
  sentence, a code span as one word; headings, tables and fenced code are skipped. Split the sentence or cut it. The
  limit and the reason for it are on the [tone of voice](./bundle/en/meta/tone-of-voice.md) page.
- **Japanese style.** Every file in `bundle/ja` goes through [textlint](https://textlint.org/) with the rules of
  the [JTF Japanese style guide](https://www.jtf.jp/pdf/jtf_style_guide.pdf)
  (`textlint-rule-preset-jtf-style`, MIT). Each finding is an error (`ja-style`) that names the line and the rule. The
  settings are in `tools/.textlintrc.yml`; a rule is switched off there only with the reason beside it. To see the
  findings with textlint's own output, run `npx textlint "../bundle/ja/**/*.md"` in `tools/`.

How to translate, and how to add a term or a language, is in [i18n/README.md](./i18n/README.md).

</details>

<details>
<summary><b>Working on the site</b></summary>

Requires Node.js 22.12 or newer. Nothing is loaded from outside the site: no CDN, no third-party fonts, no analytics.
The typefaces (Inter, Plus Jakarta Sans, JetBrains Mono) come from npm and are served from the site itself; the build
writes their licences and those of the other bundled code to `/THIRD-PARTY-NOTICES.txt`. Code blocks are highlighted
at build time, so the pages ship no highlighting script and no inline styles.

```sh
cd site
npm ci
npm run build                      # writes site/dist
npm test                           # unit tests of the URL helpers and the MCP Worker
npm run test:mcp                   # runs the Worker in wrangler dev and calls it with the official MCP client (needs a build first)
npx playwright install chromium    # once
npm run test:pages                 # opens every built page in Chromium (needs a build first)
npm run screenshots                # writes site/screenshots
```

The social card `site/public/og.png` and the PNG icons are drawn from `site/og/og.html` and `site/public/favicon.svg`.
After changing either, run `node scripts/make-og.mjs` (needs the Chromium from Playwright) and commit the images.

`npm run test:pages` serves `dist/` with the rules from `site/public/_headers` and checks every page for console
errors, Content-Security-Policy violations, requests to other hosts, the head elements, unique titles and
descriptions, reciprocal `hreflang` links, working internal links, a real 404 status, keyboard access and
axe-core (WCAG 2.2 AA) in both light and dark themes.

### Search

The search form is `site/public/search.js`. `astro build` writes one index per language to `dist/search-index/<lang>.json`
(title, description, tags and text of every page written in that language, from `site/src/lib/search-index.js`), and the script
fetches the index of the page's language the first time the form is opened. Matching is by part of a word, so Japanese and
Chinese, which have no spaces, are found by any part of a phrase. The index is loaded and searched in the browser, which the
Content-Security-Policy requires: a search library that compiles WebAssembly (Pagefind) would need `wasm-unsafe-eval`, and a search
endpoint would send what readers type to a server.

### The MCP endpoint

`site/wrangler.jsonc` sends only `/mcp` to the Worker (`assets.run_worker_first`); every other address is a static
file. The Worker reads the page data and skill files that the build writes to `dist/mcp-data/` and `dist/skills/`,
always under fixed paths, never paths taken from a request. It has no runtime dependencies.

| File | Role |
|---|---|
| `site/worker/index.js` | HTTP: Origin check, CORS, method, size limit, rate limit, content types, security headers |
| `site/worker/protocol.js` | JSON-RPC and both protocol revisions (2026-07-28 and 2025) |
| `site/worker/catalog.js` | Tools, resources and skills, with input validation |
| `site/worker/headers.js` | The security headers, the same as the `/*` rule in `site/public/_headers` (a unit test keeps them equal) |

Cross-origin requests are allowed from any `https` page and from local development pages without credentials,
because the endpoint serves only public text and uses no cookies; plain `http` origins on public hosts are refused.
The size limit and the rate limit are set in `site/wrangler.jsonc`.

The production address is set in one place, `site/site.config.mjs`, together with the list of languages.
URLs: English pages have no prefix (`/start/what-is-okf/`), the other languages live under `/<language>/`.
A language that lacks a page shows the English one with a notice; a translation whose English original changed
shows a notice linking to the English page. Every translated page also says that an AI model made the translation and
that no native speaker has read it yet.

### Frontmatter

Concept pages (any Markdown file other than `index.md` and `log.md`) need `type`, `title` and `description`.
`type` is one of `Overview`, `Concept`, `Practice`, `Pitfall`, `Comparison`, `Playbook`, `Reference`, `Policy`.
Optional: `tags` (a list), `x-okfbp-okf-version`, `x-okfbp-nav-title` (a short name for the sidebar, the breadcrumb and the
previous and next links; required when the title is longer than 40 characters, 20 in Japanese, Chinese and Korean, and never
longer than that), and `x-okfbp-evidence` (`measured`, `experienced`, `anticipated` or
`reasoned`; required for `Practice` and `Pitfall`). Translations also need `x-okfbp-translation-of` (the English
page's bundle path) and `x-okfbp-source-sha256`.

</details>

## Disclaimer

This is an unofficial guide, maintained by the Koedame developer community. It is not affiliated with or endorsed by the maintainers of the
OKF specification. The specification itself lives in the
[open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) repository and is the
normative source; where this guide and the specification disagree, the specification wins.

## License

- Code and tooling: [Apache-2.0](./LICENSE)
- The guide (everything under `bundle/`): [CC BY 4.0](./bundle/LICENSE)
