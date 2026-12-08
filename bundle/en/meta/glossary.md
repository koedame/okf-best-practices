---
type: Reference
title: Glossary of OKF terms and of the words this guide uses
description: Definitions of the OKF v0.3 terms this guide uses, each with the section of the specification that defines it, and of the words the guide uses in one fixed sense, such as bundle, concept, index, producer and consumer.
tags: [meta, glossary, specification]
x-okfbp-nav-title: "Glossary"
x-okfbp-okf-version: "0.3"
---

# Glossary of OKF terms and of the words this guide uses

Each OKF term below gives the section of the [OKF v0.3 specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) that defines it. Where the specification's own words are short enough, they are quoted. The second table lists words this guide always uses in one sense.

## Terms from the specification

| Term | Meaning | Section |
|---|---|---|
| bundle | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." Shipped as a git repository (recommended), an archive, or a subdirectory of a larger repository. | OKF v0.3 §2, §3 |
| bundle root | The top directory of a bundle. Paths that start with `/` resolve from here. A bundle-root `index.md` with frontmatter marks the root when the bundle sits inside a larger repository. | OKF v0.3 §2, §6 |
| concept | A file whose name ends in `.md`, that is not a reserved name, and whose frontmatter has a non-empty `type`. Other `.md` files are skipped. | OKF v0.3 §3.2 |
| concept ID | "The path of the concept's file within the bundle, with the `.md` suffix removed." | OKF v0.3 §2 |
| asset | A file that does not end in `.md`. It can be a link target or a path-field value, and is not a concept. | OKF v0.3 §3.2 |
| reserved names | `index.md` and `log.md`. Never concepts, whatever frontmatter they contain. | OKF v0.3 §3.1 |
| frontmatter | The YAML block between an exact `---` first line and the next exact `---`. It must parse as a YAML 1.2 mapping with the core schema. | OKF v0.3 §4 |
| `type` | The only key that is always required. A short string such as `Playbook` or `Reference`. Not registered centrally, and consumers must accept unknown values. | OKF v0.3 §4.1 |
| `title`, `description`, `resource`, `tags` | Optional frontmatter keys. `description` is one sentence. `resource` is the URI of the underlying asset. `tags` is a YAML list. | OKF v0.3 §4.1 |
| extension key | A key you define, named `x-<producer>-<name>`. Future OKF versions will not define `x-` keys, and producers editing a file must keep keys they do not know. | OKF v0.3 §4.1 |
| `index.md` | An optional file at any level that lists what a directory holds as `* [Title](url) - description` lines under headings. Only the bundle-root index has frontmatter. | OKF v0.3 §8 |
| bundle-root index frontmatter | Optional `okf_version`, `title`, `description` and `license`. The `description` lets an agent choose among many bundles. | OKF v0.3 §8.1 |
| `okf_version` | The OKF version a bundle declares, as a quoted string in the root index. Consumers should read unknown versions on a best-effort basis. | OKF v0.3 §8.1, §12 |
| `log.md` | An optional change log with `## YYYY-MM-DD` headings, newest first, prose entries, and no frontmatter. | OKF v0.3 §9 |
| link | A Markdown link, inline or reference style. "A link asserts an untyped, directed relationship." A `[[wikilink]]` is not a link. Consumers must accept broken links. | OKF v0.3 §2, §6.1 |
| path field | A frontmatter key whose value is a path: `resource`, `sources[].resource`, `computation`, `executor.resource`, `attester.resource`, `superseded_by`. | OKF v0.3 §6.2 |
| bundle graph | The links to concepts inside the bundle plus the edges from path fields. | OKF v0.3 §6.4 |
| producer / consumer | Whoever writes a bundle / whoever reads it. The specification states its rules as obligations on each, for example in its reserved-name and conformance rules. | OKF v0.3 §3.1, §11 |
| `sources` | An optional list of where the content came from. Each item needs `resource`. A claim cites a source by using the source's `id` as a footnote label. | OKF v0.3 §5.1, §4.2 |
| `generated` | `{ by, at }`: who produced the content and when it last changed in meaning. `by` is required. | OKF v0.3 §5.2 |
| `verified` | A list of `{ by, at }` events, both required. One event may be written as a single mapping. | OKF v0.3 §5.2 |
| current | A `verified` event whose `at` is at or after `generated.at`, or any event when there is no `generated`. | OKF v0.3 §5.3 |
| trust tier | Computed from current events only: unverified (none), machine-confirmed (only non-`human:` actors), human-reviewed (at least one `human:` actor). "Trust tiers are advisory signals, not access control." | OKF v0.3 §5.3 |
| trust fields | Not a term the specification defines. This guide uses it for the optional provenance and lifecycle keys: `sources`, `generated`, `verified`, `status`, `stale_after`. | OKF v0.3 §5 |
| `status` | `draft`, `stable` or `deprecated`. Omitted means `stable`. An unknown value is not treated as stable. | OKF v0.3 §5.4 |
| `superseded_by` | One path to the replacement concept. Meaningful only when `status` is `deprecated`. | OKF v0.3 §5.4 |
| `stale_after` | An absolute time. At or after it, the content is stale: "a person or a process must check the content again. It does not mean that the content is false." An unparseable value must not be treated as fresh. | OKF v0.3 §5.5 |
| actor | Who generated or verified content: `<producer>/<version>` for an agent, or `<scheme>:<id>` with the schemes `human:`, `team:` and `process:`. `human:` must be used for content a person wrote or checked. `team:` never reaches human-reviewed. | OKF v0.3 §7 |
| Attested Computation | A concept type whose content is a computation with a required `runtime`. Consumers must not show a value as attested without a `runtime` and an `attester`. | OKF v0.3 §10 |
| conformance | A bundle conforms when every `.md` file's frontmatter parses as a YAML mapping and `index.md` and `log.md` follow their sections. | OKF v0.3 §11 |
| version policy | Versions are `<major>.<minor>`. Before 1.0, a minor version may contain breaking changes, each listed in the Changes section. From 1.0, minor versions add only backward-compatible changes. | OKF v0.3 §12 |
| `references/` | A conventional, not required, directory for copies of outside material, run instructions and code conventions. | OKF v0.3 §6.3 |
| MUST, SHOULD, MAY | The specification uses these words, and this guide reads them in their usual sense of a requirement, a recommendation and a permission. The current v0.3 text does not contain a sentence defining them. | OKF v0.3 (whole text) |

## Words this guide uses in one sense

| Term | Use it for | Not |
|---|---|---|
| bundle | A directory tree of OKF files distributed as a unit | repo, vault, knowledge base |
| concept | One Markdown file with frontmatter that declares a `type` | note, doc ("page" is fine in running text; write "concept" where the specification's definition matters) |
| index | An `index.md` that lists what a directory holds | table of contents, README |
| producer / consumer | Whoever writes a bundle / whoever reads it, human or tool | author / user |
| the specification | The OKF specification text, at a stated version | "the standard", "OKF says" |
| we | The maintainers of this guide | the OKF project |
| LLM Wiki | The pattern described in [Andrej Karpathy's "LLM Wiki" gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): an LLM writes and maintains a Markdown wiki from raw sources a person collects, guided by a schema document, with an `index.md` and a `log.md`. The post that announced OKF describes OKF as formalizing this pattern; the specification does not use the term. See [OKF and the LLM Wiki pattern](../compare/okf-and-the-llm-wiki-pattern.md). | OKF itself, or any wiki an LLM can read |
| evidence level | One of `measured`, `experienced`, `anticipated`, `reasoned`, stated on each practice and pitfall. See [Evidence levels](evidence-levels.md). | - |

Who maintains this guide, and how it relates to the specification, is on [How this guide is maintained](how-this-guide-is-maintained.md).
