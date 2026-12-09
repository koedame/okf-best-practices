# OKF v0.3 rules, in short

A working summary of the rules that matter when you write or fix a bundle. Section numbers (§N) point to
[SPEC.md v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). This is a paraphrase:
when a detail matters, read the section itself.

## Files

| Rule | § |
|---|---|
| A bundle is a directory tree of Markdown files. The bundle root is the top directory; an `index.md` with frontmatter marks it when the bundle sits inside a larger repository. | §2, §3 |
| A concept's ID is its path inside the bundle without `.md`. Moving a file changes its ID. | §2 |
| `index.md` and `log.md` are reserved at every level. They are never concepts, whatever frontmatter they carry. | §3.1 |
| A `.md` file is a concept only if it has frontmatter with a non-empty `type`. Other `.md` files (README, AGENTS, SKILL) are skipped and do not affect conformance; validators should warn about them. | §3.2 |
| Files that do not end in `.md` are assets: they can be linked to or embedded, but are not concepts. | §3.2 |
| Files and directories whose names start with `.` are not part of the bundle. Symbolic links that leave the root are not followed. | §3.2 |

## Frontmatter

| Rule | § |
|---|---|
| The file starts with a line that is exactly `---`; the block ends at the next line that is exactly `---`. | §4 |
| The block parses as a YAML 1.2 mapping (core schema). No duplicate keys. No custom tags. | §4 |
| Quote values that look like numbers or booleans: `okf_version: "0.3"`, `version: "1.10"`, `enabled: "yes"`. | §4 |
| When editing, do not re-serialize values you did not change. | §4 |
| `type` is the only required key. No type values are registered; consumers accept any. | §4.1 |
| Optional common keys: `title`, `description` (one sentence), `resource` (URI of the thing described), `tags` (a list). | §4.1 |
| Extension keys are allowed at any level, also inside `sources` entries and `generated`. Name yours `x-<producer>-<name>`; OKF will never define keys starting with `x-`. | §4.1 |
| A producer that edits a file keeps the keys it does not know. | §4.1 |

## Body

| Rule | § |
|---|---|
| CommonMark plus GFM tables and `[^label]` footnotes. Do not rely on other extensions. | §4.2 |
| No sections are required. `# Schema`, `# Examples` and `# Computation` have a conventional meaning. | §4.2 |
| Cite a source with a footnote whose label equals a `sources[].id`. Do not keep a citation list in the body. | §4.2, §5.1 |

## Provenance, trust and lifecycle

All optional (§5). Timestamps are RFC 3339 date-times (`"2026-06-30T14:00:00Z"`) or dates (`"2026-06-30"`, the start
of that day in UTC). A date-time without an offset is invalid. Prefer date-times for `generated.at` and `verified[].at`.

| Key | Rule | § |
|---|---|---|
| `sources` | A list of `{ resource, id?, title?, author?, usage_count?, last_modified? }`. `resource` is required: a URL, an in-bundle path, or a description of a scope. | §5.1 |
| `usage_window` | `{ from, to }`, the period that `usage_count` covers. | §5.1 |
| `generated` | `{ by, at }`: who made the last meaningful change, and when. Formatting and link repairs do not count. `by` is required. | §5.2 |
| `verified` | A list of `{ by, at }` events; both keys required. A single mapping counts as a list of one. | §5.2 |
| trust tier | Computed by consumers from current events only: an event is current if its `at` is not before `generated.at`. None: unverified. Only non-human: machine-confirmed. Any `human:`: human-reviewed. | §5.3 |
| `status` | `draft`, `stable` (the default) or `deprecated`. Any other value is not `stable`. | §5.4 |
| `superseded_by` | One path to the replacement, meaningful only with `status: deprecated`. | §5.4 |
| `stale_after` | An absolute instant; the page is stale when now is on or after it. Stale means "check again", not "wrong". An unparseable value is never fresh. Leave it out when no review date is known. | §5.5 |

## Links and paths

| Rule | § |
|---|---|
| A value with a scheme (`https:`) is an absolute URL. A value starting with `/` resolves from the bundle root. Anything else resolves from the directory of the file that contains it. Both in-bundle forms are valid. | §6 |
| Values are URI references: percent-encode spaces (`my%20page.md`). Paths are case-sensitive. | §6 |
| Only `[text](target)` and reference-style links are links. `[[wikilinks]]` are not. | §6.1 |
| A link states an untyped relationship; the surrounding text says what kind. | §6.1 |
| Broken links are allowed. A missing target may be knowledge nobody has written yet. | §6.1 |
| Path fields: `resource`, `sources[].resource`, `superseded_by`, `computation`, `executor.resource`, `attester.resource`. They follow the same resolution rules. | §6.2 |
| `references/` is a conventional place for copies of outside material and code. Not required. | §6.3 |

## Actors

Used in `generated.by`, `verified[].by` and `sources[].author` (§7).

| Form | Meaning |
|---|---|
| `<tool>/<version>` | An agent or tool, for example `my-agent/model-name`. |
| `human:<id>` | A person. The only form that gives the human-reviewed tier. Content a person wrote or confirmed must use it. |
| `team:<id>` | A group of people. Counts as machine-confirmed, because it does not name who checked. |
| `process:<id>` | An automated process. |

## Index files

| Rule | § |
|---|---|
| Any directory may have an `index.md` listing its contents, so readers see what exists before opening files. | §8 |
| A subdirectory `index.md` has no frontmatter. Only the root `index.md` may have it. | §8 |
| The body is sections: a heading, then entries `* [Title](relative-url) - description`. Link subdirectories as `[Name](subdir/)`. | §8 |
| Entries should repeat the concept's `description`. | §8 |
| Root metadata, all optional: `okf_version` (quoted), `title`, `description` (scope and when to use the bundle), `license` (SPDX expression or path). Extension keys are allowed. | §8.1 |
| A tool that regenerates the root `index.md` keeps its frontmatter. Every bundle should declare `okf_version`. | §8.1 |

## Log files

| Rule | § |
|---|---|
| `log.md` may appear at any level and records changes in that scope. | §9 |
| Entries are grouped under `## YYYY-MM-DD` headings, newest first. A `#` title line may come before the first date. | §9 |
| Entries are prose. A leading bold word (`**Update**`, `**Creation**`, `**Deprecation**`) is a convention. | §9 |
| `log.md` has no frontmatter. | §9 |

## Conformance

A bundle conforms to v0.3 when every frontmatter block parses as a YAML mapping and every `index.md` and `log.md`
follows §8 and §9 (§11.1). Consumers must not reject a bundle for missing optional fields, unknown types, unknown keys,
broken links or missing index files (§11.2). Null, empty string and empty list mean the same as an absent key, and a
single value where a list is expected counts as a one-item list; a scalar `tags` value is one tag, not split at commas
(§11.2).

## Not covered here

| Topic | Where to read it |
|---|---|
| Attested Computation concepts (`type: Attested Computation`, with `runtime`, `parameters`, `computation`, `executor` and `attester`): a sanctioned way to compute a value, which a consumer can confirm. | §10 and Appendix A of the specification. This skill does not tell you how to write one. |
| The details of how a consumer resolves, filters and ranks concepts. | §11 and §12 of the specification. |

## Reading and upgrading older bundles

OKF is before 1.0, so a minor version may break the previous one (§12). A consumer that does not know a declared
version reads it on a best-effort basis instead of refusing it (§12).

v0.3 changed two things that alter how a v0.2 value is read (§13.1):

| Change | What breaks in a v0.2 bundle | What to do |
|---|---|---|
| A path field without a leading `/` resolves from its file's directory, not from the root (§6.2). | Paths written from the root, such as `superseded_by: metrics/margin.md` in a subdirectory, stop resolving. | Rewrite them with a leading `/` or as relative paths. Readers of 0.2 or unversioned bundles may fall back to the root (§12.1). |
| Only current `verified` events count (§5.3). | Pages verified before their last rewrite drop to a lower tier. | Nothing to fix in the files. Ask for a new review where it matters. |

Bundles from v0.1 used `timestamp` instead of `generated.at` and a `# Citations` body list instead of `sources`
(Appendix B). Readers may still accept both.

To upgrade a bundle to 0.3:

1. Find every path field (`resource`, `sources[].resource`, `superseded_by`, computation fields) without a leading `/`
   or scheme, check whether it resolves from its file's directory, and fix the ones that do not.
2. Check date-times: an offset is required; a bare date is allowed again.
3. Check `status` values: anything other than `draft`, `stable` or `deprecated` hides the page from current-knowledge filters.
4. Remove frontmatter from `log.md` files and from subdirectory `index.md` files.
5. Search the page text for sentences that name the old version and update them.
6. Set `okf_version: "0.3"` in the root `index.md` last, in the same change, and add a line to `log.md`.
