---
type: Practice
title: "OKF frontmatter vs body: put what a tool compares in frontmatter and what a reader weighs in the body"
description: "What belongs in OKF frontmatter and what stays in the body. In our traceability bundles a document's frontmatter is a median of 17 lines and varies little by type, so it outweighs the body only where the body is short. Keep values a tool compares, follows or counts in frontmatter, keep reasons and examples in the body, and keep one copy of each fact."
tags: [frontmatter, extensions, tools]
x-okfbp-nav-title: "Frontmatter or body"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter vs body: put what a tool compares in frontmatter and what a reader weighs in the body

A bundle that a tool maintains collects a lot of frontmatter: we measured about 40% of a typical document's lines, steady rather than growing. Values a tool compares, follows or counts go in frontmatter; reasons, history and examples that a person weighs stay in the body. The counts are measured; the split comes from our design records and was not tested against another.

## What we counted

We had noticed that frontmatter seemed to fill much of each file. We split every concept at its `---` lines ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)) and counted both sides, in our traceability tool's own bundle, about 20 project bundles that use the tool, and hand-written bundles that require only `type`, `title` and `description`.

| Bundles | Documents | Median frontmatter lines | Median body lines | Median frontmatter share of lines | Frontmatter longer than body |
|---|---|---|---|---|---|
| The tool's own bundle | about 650 | 17 | 27 | 39% | 9% |
| About 20 project bundles | about 2,240 | 17 | 24 | 40% | 40% |
| The largest of them | about 1,350 | 19 | 16 | 57% | 61% |
| The others | about 890 | 15 | 31 | 34% | 9% |
| Hand-written bundles | about 580 | 5 | 54 | 9% | 1.6% |

The impression holds in part. In the median traceability document, frontmatter is about 40% of the lines, four times the hand-written share. But it did not grow. In the tool's bundle the median share was 48% at the first commit and is 39% now: frontmatter went from 14 to 17 lines, the body from 17 to 27. Three project bundles, sampled five times each, fell or stayed level (59% to 57% in the largest).

Across the 20 types with at least 30 documents, the median frontmatter runs from 11 to 23 lines and the median body from 13 to 87, so the body decides the share. Frontmatter outweighs the body where the body is one short item: requirements and system test designs in the largest bundle, imported in bulk with one short scenario per document; 12 of 13 external references; 5 of 5 indicators. It never does in 286 decision records or 131 test reports.

## What fills the frontmatter, and what stays in the body

We counted the characters of every key name and value in the traceability bundles, and sorted them by what they are for:

- **Where the code and tests are**: 34%. Test names alone are 18%, because our test names are full sentences ([Name each checker test "when X, Y"](../checks/test-names-as-specification.md)).
- **Fingerprints and check records**: 27%. Hashes, times, how a check was done, and how long a diff was on screen.
- **The keys an index is built from** (`type`, `title`, `description`, `tags`): 17%.
- **Trust and lifecycle** (`status`, `generated`, `verified`, `sources`): 10%.
- **Identity and document-shape version**: 7%.
- **The relations themselves**, relation type and target: 2.6%. The records attached to each link take more than three times as many characters as the link.
- **Classification values** (priority, how a test is run, quality characteristics): 2.1%.

By who writes them, 61% of those characters come from a person or an agent and 39% from the tool. In the tool's own bundle it is close to half and half.

The body holds what a reader weighs. The most common headings are the statement, acceptance criteria and rationale for requirements; purpose, steps and expected results for test designs; context, decision and consequences for decision records; responsibility, contract and invariants for detailed designs. 31% of documents have a table in the body, 9% a code block and 3% a figure. 72% also carry a block of links that the tool writes from the frontmatter; that block is 4.7% of all body lines.

## The split we follow

**A value a tool compares, follows or counts goes in frontmatter. A reason, history or example goes in the body.** One concept often splits in two:

```markdown
---
type: Requirement
title: Exports finish before the morning report
description: The nightly export completes within 30 minutes so the morning report reads complete data.
status: stable
x-acme-id: REQ-12
x-acme-priority: must
x-acme-scenario: { stimulus: nightly export starts, response: all files written, measure: 30 min }
x-acme-relations:
  - { type: derives, target: NEED-3, checked_fingerprint: 9b2e41c07d5a3f18 }
x-acme-fingerprint: 4c7d0e9a12b3f655
---

# Requirement

The export writes every file before the report job starts.

# Rationale

The report reads whatever files exist when it starts, and says nothing about missing ones.
```

Our design records show the same line drawn three times:

- **Quality scenarios became frontmatter keys** rather than a body section. Reading a section would need parsing rules, and variation in how people write would become variation in the findings. The keys stay outside the fingerprint, so adding one does not void a review.
- **A provisional answer to an open question is a body section.** Its deadline, owner and what happens at expiry are one frontmatter key.
- **Unchecked concerns in a decision record stay as body bullets**, with three line markers the checker reads ("Checked:", "Not checking:", "Revisit:"). A revisit date uses the standard `stale_after` (OKF v0.3 §5.5) instead of a new key.

**Values the tool writes are never edited by hand.** The tool's documentation lists, for each key, who writes it. Hashes, times and check records belong to the tool. See [Tool values under plain keys that a later spec version defined drew a validator warning 4 times in 4, and under x- keys 0 in 4; about 620 non-OKF frontmatter blocks had no such key](../extensions/keep-tool-data-in-extension-keys.md).

**One fact, one copy. If a second copy is needed, generate it.** Relations live in frontmatter, and the body's link block is regenerated from them, because generic tools read only body links (OKF v0.3 §6.4; [Generic tools ignore your extension keys](../limits/generic-tools-ignore-your-extensions.md)). We broke this rule once. The reason given for a batch of re-checks was copied in full onto every link, code and test entry it covered. The tool's change note records one bundle where these copies were 356 lines, about 30% of its frontmatter. The reason now lives once in a file in the bundle, and each entry holds an ID. Three project bundles carry only IDs. In the tool's own bundle the older entries have not been migrated: about 1,100 copied reasons remain in 164 documents, 11% of its frontmatter characters.

Results from slow tools, such as mutation runs and proofs, stay out of both: they live in separate record files the tool reads, and the document holds only the declaration.

The count behind the table is under 100 lines of code: split at the `---` lines, count each side, take medians. Run it on your own bundle before you decide anything.

## What it costs, and when not to do it

- **Diffs are mostly bookkeeping.** Of about 7,200 changes to documents in the tool's history, 72% changed only frontmatter, and 77% of all changed lines were frontmatter lines. In the project bundles it was 71% and 47%. See [Fingerprint the normalized content](../extensions/fingerprint-normalized-content.md).
- **The body is far from the top of the file.** A person opening a document reads a median 17 lines before the first body line.
- **Generic renderers show the frontmatter as text**, on every page we tried ([Frontmatter breaks tools that read your pages as plain text](../adopt/frontmatter-breaks-exports.md)).
- **Parallel writers collide on tool-written values.** On our coarse design documents, 59% of changes rewrote only fingerprints ([Parallel agents, one bundle](../agents/parallel-agents-share-one-bundle.md)).
- **A field does not get filled because it exists.** 9 of about 670 requirements carry a quality scenario, 9 of 286 decision records have the unchecked-concerns section, and none of 99 open questions uses a provisional answer.

If no tool reads a value, it belongs in the body. A hand-written bundle needs only the three keys an index uses; see [Require title and description: with numbered file names, an LLM reader found the right page from the index 95 times in 100 with titles and 6 without](require-three-keys.md). Its median frontmatter is 5 lines, and it is longer than the body in 1.6% of pages. The amount follows what a tool compares and records: in our history it rose by three lines while its share fell.

## How we know

Measured, by one team, on about 650 documents in the tool's bundle, about 2,200 in about 20 project bundles and about 580 hand-written, each count run once. Frontmatter includes both `---` lines; the body is the rest, minus the blank lines after the block. Characters are counted per key name and value and assigned to a writer by the tool's documented table. History covers about two weeks: 8 points in the tool's bundle, 5 in each of three project bundles. By bytes the frontmatter share is lower, because much of the body text is not ASCII. We did not measure whether another split would cost less, how long readers take to reach the body, or whether each body reads well without its frontmatter. Your numbers may differ.
