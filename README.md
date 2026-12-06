# OKF Best Practice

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
| `tools/` | `check-bundle` validates the bundle; `stamp-translation` records which English version a translation was written against. |
| `.github/` | Workflows (bundle checks, dependency audit, CodeQL) and Dependabot settings. |

More will be listed here as it lands.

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

### Frontmatter

Concept pages (any Markdown file other than `index.md` and `log.md`) need `type`, `title` and `description`.
`type` is one of `Overview`, `Concept`, `Practice`, `Pitfall`, `Comparison`, `Playbook`, `Reference`, `Policy`.
Optional: `tags` (a list), `x-okfbp-okf-version`, and `x-okfbp-evidence` (`measured`, `experienced`, `anticipated` or
`reasoned`; required for `Practice` and `Pitfall`). Translations also need `x-okfbp-translation-of` (the English
page's bundle path) and `x-okfbp-source-sha256`.

## License

- Code and tooling: [Apache-2.0](./LICENSE)
- The guide (everything under `bundle/`): [CC BY 4.0](./bundle/LICENSE)
