---
type: Comparison
title: "OKF vs search: for questions that search already reaches, OKF structure did not help"
description: "Does OKF structure help when keyword search finds your answers? In 24 questions answered by the same LLM over the same documents in three shapes, every shape scored 23 of 24, and the OKF shape used the most tokens. If keyword search finds your answers, adopt OKF for other reasons or not at all."
tags: [search, agents, measurement, comparison]
x-okfbp-nav-title: "OKF and search"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs search: for questions that search already reaches, OKF structure did not help

We gave an LLM agent the same 24 questions over the same documents in three shapes. All three got 23 of 24 right. The OKF-shaped documents did not reduce tool calls or tokens either. When an agent can find an answer by searching for a distinctive word, structure has little left to do.

This is one run by one small team, on one set of documents. Your numbers may differ, and the limits below matter as much as the result.

## What search is better at

Search over plain files needs no setup and no upkeep, works on any page, and is exact for names, error messages and identifiers. For single-fact lookups in a collection where every answer contains a distinctive word, search is enough, and OKF adds work without adding accuracy. The measurement below is a case of exactly that.

Search also reaches what frontmatter does not. Most values in our pages are stated only in page bodies, so a check for conflicting values has to search body text as well as titles and descriptions. See [Searching only frontmatter for a conflicting value misses values stated in page bodies](../agents/frontmatter-search-misses-conflicts-in-bodies.md).

## What we measured

**The documents.** About 220 how-to and rule pages that describe a working system: its scripts, configuration, and procedures.

**The questions.** 24 questions, each asking for one fact. We fixed the correct answer by reading the current scripts and configuration, not the documents. Where a document disagreed with the code, we dropped the question, so a wrong document could not make a correct answer look wrong.

**The three conditions.**

| Condition | What the pages looked like |
|---|---|
| 0: as is | Plain Markdown, unchanged |
| 1: sources only | Condition 0 plus a `sources` list and a content hash on each page; body unchanged |
| 2: OKF shape | Condition 1 plus `type`, `title` and `description`, mentions of other pages turned into links, and two `index.md` files; about 220 pages |

The OKF shape followed version 0.2 of the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), the version we worked from at the time. The two breaking changes from 0.2 to 0.3 concern how paths are resolved and how trust tiers are computed (OKF v0.3 §13.1). We do not expect either to change how an agent answers a question, but we did not re-run the test on 0.3.

**The run.** The same LLM answered in every condition, in four batches of six questions. We ran it once. The bar for calling condition 2 an improvement was at least three more correct answers than condition 1.

## What we found

| | Condition 0 | Condition 1 | Condition 2 (OKF shape) |
|---|---|---|---|
| Correct answers | 23 of 24 | 23 of 24 | 23 of 24 |
| Tool calls | 16 | 20 | 20 |
| Tokens | about 117K | about 111K | about 122K |

The same question failed in all three conditions. Its answer, the name of a command-line argument, was in no document at all; only the code had it. Every other question was answered correctly in every condition.

The OKF shape used the most tokens and as many tool calls as condition 1. It did not make the agent faster or cheaper.

## Why structure did not help these questions

Each question named something distinctive: a script, a setting, a file. An agent that searches the files for that word lands on the right page in a step or two, whatever the shape of the page. An index, a type, or a link helps an agent that does not know which word to search for, or that needs a list. These questions needed neither.

So this result is about one kind of question. It does not show that structure is useless. It shows that structure does not help with questions that search already reaches.

## Where OKF fits

OKF earns its cost on other questions: "what do we have about this?", "which of these pages are current?", "who last checked this, and when?". Those need an index (OKF v0.3 §8), a `status` (OKF v0.3 §5.4), and `verified` records (OKF v0.3 §5.2). Our test asked none of them.

We decided against OKF after this test, then adopted it within a week for different reasons: the same shape across pages, an index that shows what exists, and readability by outside OKF tools. We did not adopt it for answer accuracy, and we kept staleness detection out of the format. That story is on [measure before you adopt](../adopt/measure-before-you-adopt.md).

## Limits of this measurement

- **One run.** We did not repeat it, so we cannot say how much the counts would vary. With a difference of zero correct answers, more runs are unlikely to reach the bar of three. We cannot tell whether the tool-call and token differences would hold.
- **One kind of question.** All 24 asked for one fact reachable by keyword. We had no questions that needed a list, a comparison across pages, or a judgment about freshness. We tested lists and several-page questions in a later run, with the same result: see [Structure and harder questions](../agents/structure-and-harder-questions.md). Freshness is still untested.
- **One collection.** About 220 pages written by a small team for its own system.
- **Search only.** The agent searched files. We did not test embedding search in this test. [OKF and RAG](okf-and-rag.md) did, with other questions.
- **Earlier version of the specification.** Version 0.2, as described above.

## How we know

Measured: 24 questions, three conditions, one run, about 220 pages, the same LLM throughout, with answers fixed from the source code before the run.
