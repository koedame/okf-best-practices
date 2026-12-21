---
type: Overview
title: "OKF 0.3 bundle: a directory of Markdown files with YAML frontmatter"
description: "What is OKF 0.3? An OKF bundle is a directory tree of Markdown files, and a file becomes a concept when its frontmatter declares a non-empty type. The specification asks for little beyond that, and its normative text is SPEC.md in the specification repository."
tags: [okf, specification, bundle]
x-okfbp-nav-title: "What is OKF"
x-okfbp-okf-version: "0.3"
---

# OKF 0.3 bundle: a directory of Markdown files with YAML frontmatter

The Open Knowledge Format (OKF) stores knowledge as a directory of Markdown files, each opening with a block of YAML frontmatter. A file whose frontmatter declares a non-empty `type` is a concept, and nearly everything else in the format is optional.

OKF was introduced as a formal version of the LLM Wiki pattern, in which an LLM writes and maintains a wiki of Markdown pages. The [post that announced OKF](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing) calls it "an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format." How the two differ is on [An LLM Wiki starts from one prompt, and OKF fixes its shape so other tools can rely on it](../compare/okf-and-the-llm-wiki-pattern.md).

This page describes OKF version 0.3. The [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) is the normative text. This guide is unofficial and not normative.

## A bundle is the unit you distribute

The specification defines a [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) as "a self-contained, hierarchical collection of knowledge documents. The unit of distribution." (OKF v0.3 §2). A bundle can ship as a git repository, which the specification recommends, as a tar or zip archive, or as a subdirectory of a larger repository (OKF v0.3 §3). In the last case, a bundle-root `index.md` with frontmatter marks where the bundle starts (OKF v0.3 §2).

![Only Markdown files with a non-empty type are concepts; index.md and log.md are reserved, other files are assets or skipped.](bundle-anatomy.svg)

```text
acme-handbook/
├── index.md              # bundle-root index; frontmatter declares okf_version
├── log.md                # change log with dated headings, newest first
├── onboarding/
│   ├── index.md          # lower-level index, no frontmatter
│   └── first-week.md     # concept: frontmatter with type: Playbook
├── reference/
│   └── billing-api.md    # concept: type: Reference
├── README.md             # no type, so not a concept; consumers skip it
├── diagrams/flow.png     # not a .md file, so an asset
└── .drafts/              # starts with a dot, so not part of the bundle
```

The rules that sort these files (OKF v0.3 §3.1, §3.2):

- A file is a concept when its name ends in `.md`, it is not a reserved name, and its frontmatter has a non-empty `type`.
- A file without frontmatter, or without `type`, is not a concept. Consumers skip it, it does not affect conformance, and a validator should warn about it. This is why a `README.md` can live inside a bundle.
- A file that does not end in `.md` is an asset. It can be a link target or the value of a path field.
- Files and directories whose names start with `.` are not part of the bundle. Symbolic links that leave the bundle root are not followed.
- `index.md` and `log.md` are reserved. Producers must not use them for concepts, and consumers must not treat them as concepts, whatever frontmatter they contain.

A concept is identified by its path within the bundle with `.md` removed (OKF v0.3 §2). In the tree above, `onboarding/first-week` is a concept ID.

## A concept needs one key

The frontmatter starts on the first line with exactly `---`, ends at the next exact `---`, and must parse as a YAML 1.2 mapping with the core schema (OKF v0.3 §4). The specification is direct about the minimum: "`type` is the only key that is always required. A concept that has only `type` is fully conformant." (OKF v0.3 §4.1).

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

There is no central list of `type` values, and consumers must accept types they do not know (OKF v0.3 §4.1). `title`, `description` (one sentence), `resource` and `tags` are optional. Your own keys go under an `x-` prefix, which future OKF versions will not use (OKF v0.3 §4.1). The body is CommonMark with GitHub Flavored Markdown tables and footnotes (OKF v0.3 §4.2).

## Indexes and logs are optional files with fixed shapes

An `index.md` may sit at any level. Its body is headings followed by `* [Title](url) - description` lines, and each entry should carry the concept's `description` (OKF v0.3 §8). Only the bundle-root index has frontmatter: `okf_version`, `title`, `description` and `license`, all optional, though the specification says producers should put a root index with `okf_version` in each bundle (OKF v0.3 §8.1).

A `log.md` records changes under `## YYYY-MM-DD` headings, newest date first, with prose entries and no frontmatter (OKF v0.3 §9).

## Links are untyped, and trust fields are optional

Links are ordinary Markdown links. "A link asserts an untyped, directed relationship." (OKF v0.3 §2). A `[[wikilink]]` is not a link (OKF v0.3 §6.1). A path that starts with `/` resolves from the bundle root, any other path from the file's own directory, and consumers must resolve both (OKF v0.3 §6).

Provenance and lifecycle keys (`sources`, `generated`, `verified`, `status`, `stale_after`) are all optional (OKF v0.3 §5). Trust tiers computed from them "are advisory signals, not access control." (OKF v0.3 §5.3).

## Conformance asks for two things

A bundle conforms when every `.md` file's frontmatter parses as a YAML mapping and the reserved files follow their sections (OKF v0.3 §11). Consumers must not reject a bundle for missing optional fields, unknown types, unknown extension keys, broken links or a missing `index.md` (OKF v0.3 §11). What a conformant bundle still leaves to you is on [What the specification leaves to you](what-the-spec-leaves-to-you.md).

## Where to read the specification

The normative text is `SPEC.md` in the [specification repository](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), licensed under Apache-2.0. Proposed changes to the specification start as issues in that repository.

OKF has not reached 1.0. Before 1.0, a minor version may contain breaking changes, and each one must be listed in the specification's Changes section (OKF v0.3 §12). The specification does not say when 1.0 will come.

Other sites summarize OKF, and a summary can describe an earlier version. Check the version a summary refers to. When a summary, including this guide, disagrees with the specification, the specification is right.

To decide whether OKF fits your documentation, read [Benefits and costs](benefits-and-costs.md). To try it on one directory, follow [Your first bundle](your-first-bundle.md). Terms are defined in the [glossary](../meta/glossary.md).
