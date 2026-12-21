---
type: Practice
title: "OKF frontmatter keys: add the OKF keys on top of the frontmatter you already have"
description: "How to add OKF frontmatter keys to pages that already have frontmatter: put type, title and description at the top and leave every existing key as it is. Accept the validator notices this produces, and rename a key only when it collides with a key the specification defines."
tags: [frontmatter, migration, extensions]
x-okfbp-nav-title: "Add keys to existing frontmatter"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter keys: add the OKF keys on top of the frontmatter you already have

Pages that already have frontmatter can join a bundle without losing it. We added three keys to the top of about 1,000 existing pages and changed nothing else, so the script that reads those pages kept working without a change. We measured both halves: every card gained exactly three lines and lost none, and the script returned identical output before and after.

## What happened

We had a library of about 1,000 reference cards. Each card already carried frontmatter: an identifier, a name, a list of situations where the card applies, its sources and a few more fields. A script reads those keys to search and list the cards. Renaming them to fit OKF would have meant changing the script, its tests and every card at once.

## What we did

We put `type`, `title` and `description` at the top of each card and left every existing line where it was. `title` repeats the card's existing name. A test fails if the two ever differ, so the duplication cannot drift.

![Only three lines are added; every key the existing tool reads stays byte for byte.](add-keys-without-breaking-existing-ones.svg)

Before:

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

After:

```markdown
---
type: Reference
title: Retry with jitter
description: Spread retries with a random delay so that clients that failed together do not retry together.
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

Insert lines; do not load the YAML and write it back out. A YAML library that re-serializes the block can reorder keys, change quoting and drop comments. We tried it afterwards on the cards as they were before the migration: loading each frontmatter block with a common Python YAML library and dumping it again with default settings changed the bytes of every card, mostly by re-wrapping long lines, which also [hides phrases from line-based search](../agents/wrapped-lines-hide-phrases-from-search.md). With line wrapping turned off, it still changed 36% of them, and the few cards with comments lost them. Some libraries also change values, not only their layout: [loading frontmatter and writing it back rewrites keys you did not touch](yaml-round-trips-rewrite-untouched-keys.md) compares five of them. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) says a producer that changes an existing file SHOULD NOT reformat values it did not change, and MUST keep keys it does not know (OKF v0.3 §4, §4.1). See [preserve what you did not touch](../extensions/preserve-what-you-did-not-touch.md).

## What the validator said, and why we accepted it

The official validator reported two kinds of findings on the cards, none of them errors:

- About 1,000 notices for keys without an `x-` prefix, one per card. The specification says producers SHOULD name their own keys `x-<producer>-<name>` (OKF v0.3 §4.1). Our `id`, `name` and the rest predate the bundle.
- About 1,500 warnings for `sources`, spread over every card. The cards used `sources` for their own list of references, in their own shape. The specification also defines `sources`, and requires a `resource` in each item (OKF v0.3 §5.1). Our items had a URL under a different key, so the validator flagged them.

We accepted both. Consumers MUST NOT reject unknown keys (OKF v0.3 §4.1, §11), so the cards stay readable by any OKF tool, which skips what it does not understand. Renaming would have cost a coordinated change to the script and every card for no reader we had.

The second finding is the one to check before you start. Compare your existing key names with the keys the specification defines: `type`, `title`, `description`, `resource`, `tags` (OKF v0.3 §4.1) and `sources`, `generated`, `verified`, `status`, `stale_after`, `superseded_by` (OKF v0.3 §5). A collision means an OKF consumer reads your value with OKF's meaning. For `sources` that produced warnings. For `status` it would change behavior: a value outside `draft | stable | deprecated` is treated as not stable and drops out of current knowledge (OKF v0.3 §5.4).

## What it costs, and when not to do it

The cost is a noisy validator. About 2,500 non-error findings from one directory make a real problem hard to spot, so filter the known ones out of the report or read it by category.

Rename instead of layering when:

- An existing key collides with a specification key and means something different.
- The tool that reads the keys is cheap to change. Moving its data into `x-` keys gives a cleaner bundle; see [keep tool data in extension keys](../extensions/keep-tool-data-in-extension-keys.md), and pick the prefix once, as [choose your prefix early](../extensions/choose-your-prefix-early.md) explains.

## How we know

This is measured, on one library of about 1,000 cards. We read the diff of every card in the migration: each one gained the same three lines at the top of its frontmatter, and no existing line was removed or changed. We ran the reading script on the cards from before and after the migration with five different queries, and all five outputs were identical. We reran the official v0.3 validator and counted its findings on the cards by kind: about 1,000 notices and about 1,500 warnings, no errors. The YAML round trip was a separate experiment on a copy, with one library and its default settings; a library that preserves comments and layout may change less. Each check is deterministic and was run once. We did not test other OKF tools against the cards beyond the official validator.
