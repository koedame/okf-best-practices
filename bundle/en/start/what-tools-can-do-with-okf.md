---
type: Concept
title: "OKF traceability tool: types, frontmatter and x- keys let it check, trace and re-check documents"
description: "What can a tool do with OKF types, frontmatter and x- keys? Our traceability tool keeps document kinds, typed relations and fingerprints there, and uses them to check each kind of document and ask for re-checks; in a replay it raised 305 of 305 needed re-checks. Removing any one of the three parts stopped the matching job. The relation types, checks and staleness rules are the tool's own."
tags: [adoption, traceability, tools, extensions]
x-okfbp-nav-title: "What tools can do with OKF"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF traceability tool: types, frontmatter and x- keys let it check, trace and re-check documents

Our traceability tool links needs, requirements, designs, test designs, code and test results, and tells you what a change reaches. Each thing it does rests on one part of the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), and the files stay readable to anyone who does not run the tool.

This page is `measured`: we removed each part from a copy of one small project bundle and counted what the tool still did. The other numbers come from the linked pages, each with its own evidence level. Your numbers may differ.

![Each of seven parts of the OKF specification gives the traceability tool one job, from rules per document kind to per-document migrations.](what-tools-can-do-with-okf.svg)

## What each part lets the tool do

| Part of the specification | What the tool does with it | What happened |
|---|---|---|
| `type` makes a file a concept (OKF v0.3 §3.2, §4.1) | Checks each kind of document by its own rules | A new bundle got 54 warnings: no requirement had a test design yet |
| Frontmatter is a YAML mapping (§4) | Reads typed relations, computes impact lists and coverage | 305 of 305 needed re-checks raised in a replay, none extra |
| `x-` keys are reserved for producers (§4.1) | Stores fingerprints of pages, code and tests | The fingerprint stayed the same in 69% and 70% of document changes |
| Body links resolve inside the bundle (§6, §6.4) | Writes typed relations into the body as plain links | Five generic tools found 0 of 3 relations without them, 3 of 3 with them |
| `index.md` lines carry descriptions (§8, §8.1) | Rebuilds every directory's index, grouped by type | One rebuild after a bulk commit touched 83 documents |
| `generated` and `verified` give trust tiers (§5.2, §5.3) | Computes the tier and never stores it | Reviews fell to history 40 times in about two weeks |
| `okf_version`, plus an `x-` key for the tool's own shape (§8.1, §4.1) | Migrates only documents still in an old shape | About 160 of about 650 documents listed for one migration |

## `type` decides which rules apply

The specification requires only `type` and leaves the vocabulary open (OKF v0.3 §3.2, §4.1). The tool fixes its own types and writes each rule against them:

```text
requirement-refines-need      error   Requirement --refines--> Need
requirement-has-system-test   error   Requirement <--verifies-- System Test Design
```

A requirement has a coverage duty; a decision record does not. In a new bundle of 84 documents, the checker gave 54 warnings because none of the 54 requirements had a test design yet ([Start a bundle from nothing](starting-from-nothing.md)).

## YAML frontmatter turns relations into data

Frontmatter is a YAML mapping (OKF v0.3 §4), so a relation is a value a program reads. Each relation is written once, on the downstream page ([Write links in one direction](../links/write-links-in-one-direction.md)):

```yaml
x-acme-relations:
  - type: refines
    target: ARCH-0003
    checked_fingerprint: 9c1d0e7a2b4f6a10
```

From these the tool computes the reverse direction, an impact list (which documents and tests a changed file reaches) and a coverage table. A replay of real history at about 220 points in three projects found no missed and no extra change across about 13,000 pointers to code, sources and tests. Over about 400 edits of the tool's own documents, it raised all 305 needed re-checks.

## `x-` keys hold what only the tool needs

Future versions will not define `x-` keys, consumers must not reject them, and producers must keep them (OKF v0.3 §4.1, §11). The tool keeps a few dozen keys there, such as the code paths a document owns, its tests, and fingerprints. See [Tool values under plain keys that a later spec version defined drew a validator warning 4 times in 4, and under x- keys 0 in 4; about 620 non-OKF frontmatter blocks had no such key](../extensions/keep-tool-data-in-extension-keys.md).

```yaml
x-acme-paths: [src/retry/]
x-acme-fingerprint: 4c7d0e9a12b3f655
```

The fingerprint covers `type`, `title`, `description` and a normalized body. Over about 8,700 and 7,200 document changes in two repositories, it stayed the same in 69% and 70% of them ([Fingerprint the normalized content](../extensions/fingerprint-normalized-content.md)).

## Body links carry the relations to every other reader

Generic tools build their graph from body links and named path fields, not from `x-` keys (OKF v0.3 §6.2, §6.4). The tool writes the same relations at the end of the body, between markers, and leaves that block out of the fingerprint:

```markdown
<!-- acme-generated-links: start -->
- Refines: [ARCH-0003 Job processing](../architecture/ARCH-0003.md)
<!-- acme-generated-links: end -->
```

Five generic tools found 0 of 3 relations kept only in `x-` keys and 3 of 3 once the block was there. An agent that can search answered correctly either way, because the IDs are plain text ([Generic tools ignore your extension keys](../limits/generic-tools-ignore-your-extensions.md)).

## The tool rebuilds `index.md`

Index lines take the form `* [Title](url) - description`, and a producer that regenerates the root index must keep its frontmatter (OKF v0.3 §8, §8.1). The tool writes each directory's index from the documents, one heading per type:

```markdown
# Design

* [DES-0012 Retry queue](DES-0012-retry-queue.md) - Failed jobs wait in a queue and are retried with a growing delay.
```

In one new bundle, a bulk commit that skipped the rebuild failed a check on the main branch; the rebuild touched 83 documents, 41.3% of that bundle's document changes ([Start a bundle from nothing](starting-from-nothing.md)).

## Trust tiers come from `generated` and `verified`

Only `verified` events at or after `generated.at` count. A current `human:` event makes a page human-reviewed, any other current event machine-confirmed, and none leaves it unverified (OKF v0.3 §5.2, §5.3, §7):

```yaml
generated: { by: team:acme, at: "…" }
verified:
  - { by: "human:docs-lead", at: "…" }   # older than generated.at, so history
```

The tool moves `generated.at` on each meaningful edit and computes the tier when asked. With `status` (§5.4), a `draft` page that breaks a rule gets a warning and a `stable` page an error ([Use only draft, stable and deprecated](../trust/three-status-values.md)). On the tool's own documents, reviews fell to history 40 times in about two weeks ([AI edits demote human review](../trust/ai-edits-demote-human-review.md)).

## Two version numbers

The root index declares `okf_version` (OKF v0.3 §8.1), and before 1.0 a minor version may break (§12). The tool writes `okf_version` when it creates a bundle. Separately, each document records the tool's own shape version in an `x-` key, so an upgrade migrates only documents still in an old shape:

```yaml
x-acme-shape-version: "3"
```

In 23 of 24 traceability bundles, documents carry between 2 and 94 version values. For one migration, the check listed about 160 of the tool's about 650 documents ([Give each document the version of its shape](../extensions/version-your-document-shape.md)).

## Remove one part and the job stops

We copied one project bundle of 33 documents and removed one part at a time from every document. Then we counted what the tool did. Each run gave the same output twice.

| Removed from every document | Documents it knew | Rule targets | Documents and tests a change reaches | Re-checks after we edited all 33 |
|---|---|---|---|---|
| Nothing | 33 | 50 | 21 | 27 |
| `type` | 0 | 0 | no answer | 0 |
| The relations in an `x-` key | 33 | 50 | 0 | 0 |
| The fingerprints in `x-` keys | 33 | 50 | 21 | 0 |
| The whole frontmatter | 0 | 0 | no answer | 0 |

Without `type`, the tool did not count a file as a document, even with its ID key still there. Without the relation key, it found no reach, although the body still listed the same relations as links. Without fingerprints, it flagged all 33 documents and about 70 links as unchecked. It could no longer pick the 27 that a change reached.

## Before OKF, a format of our own

We first kept this information in a YAML format of our own, checked by our own code. What we wanted turned out to be possible in OKF, so we moved. A format of your own needs every reader written by you; anything that reads Markdown and YAML reads an OKF bundle. The tool's own requirements give the reason in one line: documents conform to OKF so they share one format with documents written for other purposes. We kept no counts from the earlier format, so this page does not compare the two.

## What the specification does not give the tool

- **Relation types.** Links are untyped (OKF v0.3 §2), and typed relations are deferred (§12.2). The tool's four relation types are its own, and the official validator did not report a broken path inside an `x-` key.
- **Staleness.** No standard key holds a content hash (§4.1, §5). Fingerprints and re-checks are the tool's work.
- **Rules.** Only `type` is required. The tool's checker runs more than 130 checks, none from the specification; conformance (§11) is a floor.
- **Better detection or answers.** Moving documents into OKF shape did not improve staleness detection or LLM answer accuracy in our tests ([Benefits and costs](benefits-and-costs.md)).

What is left to you is on [What the specification leaves to you](what-the-spec-leaves-to-you.md). If you need none of the parts above, read [When not to use OKF](when-not-to-use-okf.md).

## How we know

The page is `measured` for its title. We removed `type`, the relation key, the fingerprints, or the whole frontmatter from a copy of one bundle of 33 documents. We counted known documents, rule targets, reach from the two top-level needs, and re-checks after editing every document. Each removal took its job to zero. This is one tool and one bundle; another tool could read other keys.

The mapping in the first table comes from reading the tool's documentation, settings and code; the other numbers from the linked pages. The replay comes from the tool's own record of one run, early in its life; we did not rerun it. It detects only changes to files some document points at (12 of 221 commits that touched code touched no such file), and its document part covers only the tool's own documents, written by one team. We did not count whether a team without these parts of the specification gets less, how often people use the impact lists, or anything about the earlier format.
