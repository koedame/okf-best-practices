---
type: Concept
title: OKF gave us one shape and a readable index, not better detection or answers
description: Moving our documentation to OKF gave every page one shape and made the index work as a lookup. It did not improve staleness detection or LLM answer accuracy in our tests, and it cost one index line per page, a checker, and a page-by-page migration.
tags: [adoption, costs, evidence]
x-okfbp-nav-title: "Benefits and costs"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# OKF gave us one shape and a readable index, not better detection or answers

What we gained from OKF was a uniform shape and an index that tells you what exists. What we did not gain was better detection of stale pages or more correct answers from an LLM agent. The costs were small per page and real in total.

This is `experienced`: it happened to a small team with about 3,000 Markdown files across several [bundles](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). Some parts were measured, and those numbers come with what was counted and at what size. Your numbers may differ.

## What happened

We first measured whether moving to the OKF shape (types, links and index files) would improve two things: catching stale pages and getting correct answers from an LLM agent. It improved neither, and we decided not to adopt. Within a week we reversed that decision for a different reason: a uniform shape, an index that shows every page with a description, and files that outside OKF tools can read. Stale-page detection stayed with the system we already had, which reads git history. That sequence is on [Measure before you adopt](../adopt/measure-before-you-adopt.md).

## What we gained

- **One shape for every page.** Each page carries `type`, `title` and `description`, and a checker can say exactly what is missing. Before the decision, 17 of about 380 pages in our main documentation directories had all three keys (4%). When we counted again later, 621 of 624 had them; the other 3 are files we keep outside on purpose. See [Require three keys](../frontmatter/require-three-keys.md).
- **An index you can look things up in.** For a library of about 1,000 reference cards, each `description` names what the card is useful for. Reading the card index, about 1,000 lines, is enough to find one. See [Descriptions make the index a lookup](../index-and-log/descriptions-make-the-index-a-lookup.md). In a lookup test on this guide, a language model given the index of about 150 pages, with titles and descriptions, picked the right page for 11 of 12 questions in each of three runs. Given only a list of short page names, it picked 10 of 12. That gap of one question is too small to tell from chance.
- **Files other tools can read.** The official validator ran over more than a dozen of our bundles with no errors. An agent reads the files as plain Markdown with no special API. See [OKF and a wiki](../compare/okf-and-a-wiki.md).

## What we did not gain

- **Stale-page detection.** Adding source hashes to the frontmatter of about 220 pages produced the same candidates that git history already gave us. See [Staleness from history](../staleness/staleness-from-history.md). Treating links between pages as dependencies multiplied warnings about 14 times and raised recall by 2.6 points, from 54.2% to 56.8%. See [Links are not dependencies](../links/links-are-not-dependencies.md).
- **Answer accuracy.** We asked an LLM agent 24 questions against three versions of the documentation: as it was, with source hashes added, and in OKF shape. All three versions scored 23 of 24. Tool calls were 16, 20 and 20, and tokens were about 117K, 111K and 122K, so the OKF shape used the most. It was one run, and each question asked for one fact that a distinctive word could find with grep. See [Structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md) and [OKF and search](../compare/okf-and-search.md).

## What it cost

- **One index line per page, and indexes grow.** We predicted indexes of 150 to 190 lines. When we counted, two of them were about 220 and 230 lines, and the card index was about 1,000. See [Indexes grow](../index-and-log/indexes-grow.md).
- **A checker.** The specification does not enforce your rules, so we wrote a checker and ran it in tests and before merging. See [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md). It runs often, so we had to make it faster: from 4.0 to 4.9 seconds down to 1.4 to 1.9 seconds over about 1,700 pages. See [Make the checker fast](../checks/make-the-checker-fast.md).
- **A slow migration, on purpose.** About 360 pages took six days from the decision, because each `description` was written after reading the page and the batches ran only on spare capacity: the backlog waited five days, then the batches themselves landed within about 2 hours 20 minutes. About 1,000 reference cards went in eight batches of about 125. See [Migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md).
- **Side effects on other tools.** Frontmatter appeared as stray lines when pages were sent to a wiki, and it counted against a line-count limit. See [Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md). Some files could not take frontmatter at all and needed an exclusion list. See [Exclusions need reasons](../adopt/exclusions-need-reasons.md).
- **A moving specification.** OKF lists four breaking changes across its first two upgrades, v0.1 to v0.3, and we found one more that it does not list (OKF v0.3 §12 allows breaking changes in minor versions before 1.0). We limited our exposure by requiring only three stable keys. See [Four listed breaking changes in two upgrades, and one unlisted](../versions/four-breaking-changes-in-two-upgrades.md).
- **Context size, if you put an index in the wrong place.** In a trial, putting the files an agent loads on every call into OKF shape, with an index among them, raised that text from about 65,000 to about 90,000 bytes. See [Indexes in always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).

| | What we saw |
|---|---|
| Gained | One shape for every page; an index that works as a lookup; files outside tools can read |
| Not gained | Better stale-page detection; better LLM answer accuracy; fewer tokens |
| Cost | One index line per page; a checker you maintain; a page-by-page migration; side effects on exports; a specification that still changes |

## When the trade is worth it

If your problem is that nobody knows what documentation exists, or an agent needs to see what a directory holds before it opens files, the trade worked for us. If your problem is stale pages or wrong answers, OKF alone did not fix either in our case. What a tool built on the format can add, and where its rules come from, is on [What a traceability tool does with OKF](what-tools-can-do-with-okf.md). Read [When not to use OKF](when-not-to-use-okf.md) before you start.

## How we know

The page as a whole is `experienced`: one small team, one documentation set, recorded as it happened. The parts with numbers were measured: a replay of about five months of history (about 2,200 commits) for stale-page detection, one run of 24 questions against three versions of the documentation, index line counts, and checker timings before and after each change. For this guide we recounted part of it on today's files. The three indexes are about 220, 230 and 1,000 lines. The official validator reports 0 errors on each of the 11 bundles our checker covers, about 1,700 concepts. Every one of those concepts carries `type`, `title` and `description`, since our checker requires all three and reports 0 problems. The migration commits renamed no file and deleted no body line. The central claim, that the shape and the index were worth these costs, is a judgement and stays `experienced`. We have not repeated these on another team's documentation.

Measured for this page later: the share of pages with all three keys, before the decision and after, read from version history: 17 of about 380, then 621 of 624. And the lookup test: 12 questions written before the runs, each keyed to one page, three runs per condition. The index found 11 of 12 and a list of short names 10 of 12, at about 150 pages; with 12 pages both found 12 of 12. The short names in that list come from our OKF frontmatter, so the test compares two ways of reading the same bundle, not OKF against no OKF. The page stays `experienced`: the answer-accuracy result is one run of 24 questions, and the index's edge over a plain list was within chance.
