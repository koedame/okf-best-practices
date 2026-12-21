---
type: Overview
title: "OKF best practices checklist: 16 practices from one team's measurements"
description: A checklist of 16 OKF best practices, from adopting the Open Knowledge Format to keeping a bundle true, each with the number we measured and a link to its page.
tags: [checklist, best-practices, overview]
x-okfbp-nav-title: "OKF best practices checklist"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF best practices checklist: 16 practices from one team's measurements

This is the short version of the guide: 16 OKF best practices, one line each, with the number behind it and a link to the page that has the whole story. Read it top to bottom before you adopt the [Open Knowledge Format (OKF)](https://github.com/open-knowledge-format/open-knowledge-format), or use it as a checklist for a bundle you already have.

The [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) is the normative text, and it leaves most conventions to you. These are the choices the Koedame developer community made where it leaves a choice. Every item below is `measured`, which means we ran it and counted. Our numbers come from one team's documentation and from tests on made-up bundles, so yours may differ. The levels are explained in [Every practice states one of four evidence levels](meta/evidence-levels.md).

## Before you adopt

1. **Decide what you expect from OKF, then measure it.** We tested two expectations, better staleness detection and better agent answers, and found no gain. We adopted it five days later for a uniform shape and a readable index. See [Decide what you expect from OKF, then measure it](adopt/measure-before-you-adopt.md).
2. **Start where change happens.** Write detailed documents for the code that is changing and cover the rest coarsely. Twelve small bundles filled from what there was to copy gained 0 detailed documents while their code moved. See [In an existing codebase, document where change happens first, then cover the rest coarsely](adopt/start-where-change-happens.md).
3. **Migrate one directory at a time.** Have someone read each page and write its description. One scripted pass over about 1,000 documents left about 640 template descriptions and about 840 broken links. See [Migrate one directory at a time, and check what the script generated when you cannot](adopt/migrate-one-directory-at-a-time.md).
4. **Keep file names and locations.** A concept's ID is its path, and other files already point at your pages by path. Add frontmatter and an index line instead of moving files. See [Keep file names and locations when you migrate](adopt/keep-paths-stable.md).

## Write the bundle

5. **Require title and description, not only type.** On this guide renamed to numbered files, an LLM reader found the right page from the index 95 times in 100 with titles and 6 without. See [Require title and description](frontmatter/require-three-keys.md).
6. **Write each description after reading the page.** We wrote about 360 descriptions one page at a time. Taking each page's first sentence would have described 179 of our 182 decision records with their status line. See [Write each description after reading the page](frontmatter/write-descriptions-by-reading.md).
7. **Fix your type vocabulary in one small table.** LLM writers who could not see other pages' types chose 35% of them outside our table without it, and none with it. See [Fix your type vocabulary in one small table](frontmatter/fix-the-type-vocabulary.md).
8. **Check that every concept is reachable from an index.** Have the check print the exact line to add and the index file to add it to. See [Check that every concept is reachable from an index, and print the missing line](index-and-log/every-concept-reachable-from-an-index.md).
9. **Keep links for reading, and declare dependencies separately.** When every link counted as a staleness dependency, the links added about 14 times as many warnings as the baseline. See [Links are not dependencies](links/links-are-not-dependencies.md).
10. **Write each relationship once.** An LLM agent made 20 link changes one at a time. Links written on both pages were left stale 10 times, and links with a computed reverse 0 times. See [Write links in one direction](links/write-links-in-one-direction.md).
11. **Keep a tool's data in `x-<producer>-` keys, and choose the prefix first.** Tool values under plain keys that a later specification version defined drew a validator warning 4 times in 4, and under `x-` keys 0 in 4. Renaming our prefix two days in touched 17 pages. See [Keep tool data in extension keys](extensions/keep-tool-data-in-extension-keys.md) and [Renaming an extension prefix](extensions/choose-your-prefix-early.md).

## Keep it true

12. **Enforce rules with checks, not prose.** An LLM agent followed five written docs rules in 18 of 20 code changes, and in 20 of 20 with a checker in front. That gap is too small to call, so our advice rests on incidents. See [Enforce with checks, not prose](checks/enforce-with-checks-not-prose.md).
13. **Treat the official validator as the floor, and make checkers fail closed.** The official validator found all 14 of our bundles conformant and 11 real link errors. The problems that cost us time came from rules it does not cover. A checker that cannot run must not report a pass. See [Passing the official validator is the starting point](checks/the-official-validator-is-a-floor.md) and [When a checker cannot run, the answer is not "pass"](checks/checkers-must-fail-closed.md).
14. **Freeze the violations you have and fail only new ones.** A check that stopped on every violation made agents mark unread files as confirmed. A check that only warned let unlinked test files grow from 0 to about 170 in 12 days. See [Freeze the violations you already have and fail only the ones you add](checks/freeze-existing-violations-block-new-ones.md).
15. **Do not block on a warning that is rarely right.** Only 4 of 40 sampled staleness warnings pointed at a page that had become wrong or incomplete. We moved them to a weekly judgement. See [A staleness warning that is right one time in ten must not block](staleness/low-precision-means-no-blocking.md).
16. **Record a human review only when a person checked that document.** Told only that a reviewer approved, an LLM agent marked 150 of 150 documents human-reviewed. With a two-sentence rule it marked 20 of 150. See [What a human confirmation means](people/what-human-confirmation-means.md).

## What the measurements did not show

Not every expectation held. Putting documents into OKF shape did not raise an agent's answer accuracy on 24 factual questions, and OKF costs a line in an index for every page. Adopt it for a consistent shape and a readable index. See [Putting documents into OKF shape did not raise an agent's answer accuracy](agents/structure-did-not-raise-accuracy.md) and [When not to use OKF](start/when-not-to-use-okf.md).

## Where to go next

- [Start here](start/index.md): what OKF is, what it cost one team, and how to build a first bundle.
- [Use this guide from an agent](meta/use-with-agents.md): add the read-only MCP server or the skill, so your agent can search these pages.
