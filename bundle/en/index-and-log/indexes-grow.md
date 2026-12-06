---
type: Pitfall
title: Indexes grow past what you planned
description: We expected our largest indexes to reach 150 to 190 lines. Within weeks they reached about 220 and 230, and a card library's index passed 1,000. Every page added or removed costs one index line, so split large groups into their own index from the start.
tags: [index, scale]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Indexes grow past what you planned

An index gains one line for every page. When we adopted OKF, we estimated our two largest indexes would reach 150 to 190 lines. A few weeks later both were past 200, and one section's index was over 1,000 lines.

## What happened

When we decided to move our pages into OKF, we wrote down the expected cost: the indexes for our how-to pages and our decision records would grow to 150 to 190 lines each. About two and a half weeks later we counted:

| Index | Expected | Counted |
|---|---|---|
| How-to pages | 150 to 190 lines | about 220 lines |
| Decision records | 150 to 190 lines | about 230 lines |
| Reference cards | (not estimated) | about 1,000 lines, one per card |

![Both estimated indexes passed the upper estimate within weeks, and the card index passed 1,000 lines.](indexes-grow.svg)

We did not analyse where the estimate went wrong. Both directories kept receiving new pages during those weeks, and each new page added a line. Nothing about the format was at fault; the index is a list, and lists grow with their contents.

## What we did

We kept the rule that every page is reachable from an index and that adding or removing a page edits one index line. A check enforces both directions: a page with no line fails, and a line pointing at a deleted page fails. See [every concept reachable from an index](every-concept-reachable-from-an-index.md).

For large groups, we used sub-indexes. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) allows an `index.md` at any level, without frontmatter below the root (OKF v0.3 §8). The reference cards have their own index in their own directory, and the root index links to it.

```text
bundle/
  index.md              # okf_version, title, description; links to each section
  how-to/
    index.md            # no frontmatter (OKF v0.3 §8)
    rotate-keys.md
  cards/
    index.md            # one line per card
    retry-with-jitter.md
    circuit-breaker.md
```

Our checker points each missing line at the nearest index above the page, so once a sub-index exists, new cards land there and not in the root.

## What it costs, and when it matters less

Every added or removed page carries an index change. That is small per page but constant, and it means index files change in many unrelated commits.

A long index costs readers more than writers. A person scanning 1,000 lines needs descriptions they can skim; see [descriptions make the index a lookup](descriptions-make-the-index-a-lookup.md). An agent that loads the index pays for every line on every load; see [indexes in always-loaded context](indexes-in-always-loaded-context.md).

If you generate indexes from frontmatter (OKF v0.3 §8 allows it), the writing cost disappears. The reading cost does not, so splitting large groups into their own index still helps.

## How we know

This is experienced. We had a written estimate from the time of the decision and counted the actual lines once, a few weeks later, by counting lines in each index file. The counts include headings and blank lines, so the number of entries is a little lower. One set of bundles, one count; your growth rate depends on how fast you add pages.
