---
type: Pitfall
title: "OKF index size: indexes grow past what you planned"
description: "How big an OKF index.md gets: we expected our largest indexes to reach 150 to 190 lines. Within weeks they reached about 220 and 230, and a card library's index passed 1,000. Every page added or removed costs one index line, so split large groups into their own index from the start."
x-okfbp-nav-title: "Indexes grow past what you planned"
tags: [index, scale]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF index size: indexes grow past what you planned

An index gains one line for every page. When we adopted OKF, we estimated our two largest indexes would reach 150 to 190 lines. A few weeks later both were past 200, and one section's index was over 1,000 lines.

## What happened

When we decided to move our pages into OKF, we wrote down the expected cost: the indexes for our how-to pages and our decision records would grow to 150 to 190 lines each. About two and a half weeks later we counted:

| Index | Expected | Counted |
|---|---|---|
| How-to pages | 150 to 190 lines | about 220 lines |
| Decision records | 150 to 190 lines | about 230 lines |
| Reference cards | (not estimated) | about 1,000 lines, one per card |

![Both estimated indexes passed the upper estimate within weeks, and the card index passed 1,000 lines.](indexes-grow.svg)

Later we read the history of each index file, commit by commit, to see where the estimate went wrong. It went wrong in two different ways:

| Index | On the day of the estimate | When the migration finished, six days later | About two and a half weeks after the estimate |
|---|---|---|---|
| How-to pages | about 150 pages still to move | about 180 lines, inside the estimate | about 220 lines |
| Decision records | about 190 records already written | about 220 lines, already over | about 230 lines |

- **The decision-record estimate was too low from the start.** One line per record, plus a few headings, already reached the upper bound on the day we wrote it. We had estimated the index without counting the directory.
- **The how-to estimate was right, briefly.** The index finished the migration inside the range and passed the upper bound two days later, as new pages arrived. In the ten days after the migration it grew by about 40 lines; the decision-record index grew by about 14.

Nothing about the format was at fault; the index is a list, and lists grow with their contents. Count the directory before you estimate, and expect the index to keep growing after the migration ends.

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

This is measured, on one set of bundles. We had a written estimate from the time of the decision. We then counted the lines of each index file at every commit that changed it, from the day of the estimate to about two and a half weeks later, and the number of pages in each directory on the day of the estimate. The line counts include headings and blank lines; the entries alone are about 10 to 35 fewer per index (for example, about 190 entries in the how-to index and about 1,000 in the card index). Reading history is deterministic, so we ran it once. Your growth rate depends on how fast you add pages.
