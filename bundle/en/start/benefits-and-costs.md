---
type: Concept
title: "OKF benefits and costs: after OKF, 621 of 624 pages had all three keys and the index found 86 of 100 lookups to a short-name list's 66, but answers stayed at 23 of 24"
description: "What does adopting OKF give you, and what does it cost? Moving our documentation to OKF gave pages one shape, 621 of 624 with type, title and description against 17 of about 380 before. In 100 lookups over 156 pages, a language model found 86 pages with the index and 66 with a list of short names. Staleness detection and answer accuracy did not improve in our tests."
tags: [adoption, costs, evidence]
x-okfbp-nav-title: "Benefits and costs"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF benefits and costs: after OKF, 621 of 624 pages had all three keys and the index found 86 of 100 lookups to a short-name list's 66, but answers stayed at 23 of 24

What we gained from OKF was a uniform shape and an index that tells you what exists. What we did not gain was better detection of stale pages or more correct answers from an LLM agent. The costs were small per page and real in total.

The title is `measured`: the share of pages with all three keys, read from version history; a lookup test with a language model on this guide; and one run of 24 questions against three versions of our documentation. Whether the gains were worth the costs is a judgement from a small team with about 3,000 Markdown files across several [bundles](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), and it stays experience. Your numbers may differ.

## What happened

We first measured whether moving to the OKF shape (types, links and index files) would improve two things: catching stale pages and getting correct answers from an LLM agent. It improved neither, and we decided not to adopt. Within a week we reversed that decision for a different reason: a uniform shape, an index that shows every page with a description, and files that outside OKF tools can read. Stale-page detection stayed with the system we already had, which reads git history. That sequence is on [Measure before you adopt](../adopt/measure-before-you-adopt.md).

## What we gained

- **One shape for every page.** Each page carries `type`, `title` and `description`, and a checker can say exactly what is missing. Before the decision, 17 of about 380 pages in our main documentation directories had all three keys (4%). When we counted again later, 621 of 624 had them; the other 3 are files we keep outside on purpose. See [Require three keys](../frontmatter/require-three-keys.md).
- **An index you can look things up in.** For a library of about 1,000 reference cards, each `description` names what the card is useful for. Reading the card index, about 1,000 lines, is enough to find one. See [Descriptions make the index a lookup](../index-and-log/descriptions-make-the-index-a-lookup.md). In a lookup test on this guide's 156 pages, a language model answered 20 questions, five times with the index of titles and descriptions and five times with a list of short page names. Each question asked about a page's second point, not its headline. The index found the keyed page 86 times in 100, the name list 66. Every index run scored 17 or 18, every name-list run 12 to 15. On questions about each page's headline, the name list already found 18 or 19 of 20, so the index helps most when the question is not about what the name says.
- **Files other tools can read.** The official validator ran over more than a dozen of our bundles with no errors. An agent reads the files as plain Markdown with no special API. See [OKF and a wiki](../compare/okf-and-a-wiki.md).

## What we did not gain

- **Stale-page detection.** Adding source hashes to the frontmatter of about 220 pages produced the same candidates that git history already gave us. See [Staleness from history](../staleness/staleness-from-history.md). Treating links between pages as dependencies multiplied warnings about 14 times and raised recall by 2.6 points, from 54.2% to 56.8%. See [Links are not dependencies](../links/links-are-not-dependencies.md).
- **Answer accuracy.** We asked an LLM agent 24 questions against three versions of the documentation: as it was, with source hashes added, and in OKF shape. All three versions scored 23 of 24. Tool calls were 16, 20 and 20, and tokens were about 117K, 111K and 122K, so the OKF shape used the most. It was one run, and each question asked for one fact that a distinctive word could find with grep. See [Structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md) and [OKF and search](../compare/okf-and-search.md).

## What it cost

- **One index line per page, and indexes grow.** We predicted indexes of 150 to 190 lines. When we counted, two of them were about 220 and 230 lines, and the card index was about 1,000. See [Indexes grow](../index-and-log/indexes-grow.md).
- **A checker.** The specification does not enforce your rules, so we wrote a checker and ran it in tests and before merging. See [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md). It runs often, so we had to make it faster: from 4.0 to 4.9 seconds down to 1.4 to 1.9 seconds over about 1,700 pages. See [Make the checker fast](../checks/make-the-checker-fast.md).
- **A slow migration, on purpose.** About 360 pages took six days from the decision, because each `description` was written after reading the page and the batches ran only on spare capacity: the backlog waited five days, then the batches themselves landed within about 2 hours 20 minutes. About 1,000 reference cards went in eight batches of about 125. See [Migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md).
- **Side effects on other tools.** Frontmatter appeared as stray lines when pages were sent to a wiki, and it counted against a line-count limit. See [Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md). Some files could not take frontmatter at all and needed an exclusion list. See [Exclusions need reasons](../adopt/exclusions-need-reasons.md).
- **A moving specification.** OKF lists four breaking changes across its first two upgrades, v0.1 to v0.3, and we found one more that it does not list (OKF v0.3 §12 allows breaking changes in minor versions before 1.0). We limited our exposure by requiring only three stable keys. See [Breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md).
- **Context size, if you put an index in the wrong place.** In a trial, putting the files an agent loads on every call into OKF shape, with an index among them, raised that text from about 65,000 to about 90,000 bytes. See [Indexes in always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).

| | What we saw |
|---|---|
| Gained | One shape for every page; an index that works as a lookup; files outside tools can read |
| Not gained | Better stale-page detection; better LLM answer accuracy; fewer tokens |
| Cost | One index line per page; a checker you maintain; a page-by-page migration; side effects on exports; a specification that still changes |

## When the trade is worth it

If your problem is that nobody knows what documentation exists, or an agent needs to see what a directory holds before it opens files, the trade worked for us. If your problem is stale pages or wrong answers, OKF alone did not fix either in our case. What a tool built on the format can add, and where its rules come from, is on [What a traceability tool does with OKF](what-tools-can-do-with-okf.md). Read [When not to use OKF](when-not-to-use-okf.md) before you start.

## How we know

Measured, for the claim in the title. The share of pages with all three keys was read from version history: 17 of about 380 in our main documentation directories before the decision, 621 of 624 when we counted later. The lookup test used 20 questions written from the bodies of 20 randomly chosen pages, avoiding the words of their names and titles, and keyed to one page each. Two rounds of trial runs with the name list, which we did not count, made us rewrite the questions: the first set was too easy, at 18 or 19 of 20. We then ran each form five times. Counting three neighbouring pages we had accepted in advance as also right, the index found 96 of 100 and the name list 79. The short names come from our OKF frontmatter too, so the test compares an index with descriptions against one without them, not OKF against no OKF. It is one bundle, one model setting and 20 questions, written by us. The 23 of 24 answers were one run in each of three versions, with questions that a distinctive word could find with grep.

Also measured: a replay of about five months of history (about 2,200 commits) for stale-page detection, index line counts, and checker timings before and after each change. For this guide we recounted part of it on today's files. The three indexes are about 220, 230 and 1,000 lines. The official validator reports 0 errors on each of the 11 bundles our checker covers, about 1,700 concepts. Every one of those concepts carries `type`, `title` and `description`, since our checker requires all three and reports 0 problems. The migration commits renamed no file and deleted no body line.

Not counted, and still experience: that the shape and the index were worth these costs, and that the trade works when nobody knows what documentation exists. We have not repeated any of this on another team's documentation.
