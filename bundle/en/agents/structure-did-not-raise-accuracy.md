---
type: Pitfall
title: "OKF answer accuracy: putting documents into OKF shape did not raise an agent's answer accuracy"
description: "Whether OKF shape makes an LLM agent answer more correctly. On 24 factual questions under three test conditions, the same agent answered 23 correctly every time, and the OKF-shaped condition used the most tokens. Adopt OKF for a consistent shape and a readable index, not for correctness on questions that search already reaches."
tags: [agents, accuracy, measurement]
x-okfbp-nav-title: "Structure did not raise accuracy"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF answer accuracy: putting documents into OKF shape did not raise an agent's answer accuracy

We expected types, links and an index to help an LLM agent answer questions about our systems. In our test they did not. The agent got 23 of 24 questions right with our documentation as it was, and 23 of 24 with the same documentation in OKF shape.

## What happened

Before moving our documentation to OKF, we measured whether the shape would help. The documentation was about 220 operational guides and rules for a small team's internal systems, mostly describing scripts and configuration files. Agents read these pages every day to do their work, so answer accuracy was the benefit we most hoped for.

## What we measured

We compared three test conditions on the same set of pages:

| Condition | What changed in the pages |
|---|---|
| 0: as is | Nothing |
| 1: hashes | A `sources` list with a hash of each source file, body untouched (about 215 pages) |
| 2: OKF shape | Condition 1, plus `type`, `title` and `description`, mentions of other pages turned into links, and two `index.md` files (about 220 pages) |

The test ran under OKF v0.2, the version current at the time. The parts it tested (`type`, `title`, `description`, links and `index.md`) were not among the breaking changes from v0.2 to v0.3 (OKF v0.3 §13.1).

The questions:

- 24 questions, each asking for one fact about the systems.
- The correct answer to each was decided by reading the current code and configuration, not the documentation. Facts on which the documentation disagreed with the code were left out, so no condition was penalized for stale text.
- The same model answered in every condition, in four batches of six questions.
- Each condition ran once.

Our threshold for an improvement: the OKF shape had to answer at least three more questions correctly than condition 1.

## Results

| | Condition 0 | Condition 1 | Condition 2 (OKF shape) |
|---|---|---|---|
| Correct answers | 23 of 24 | 23 of 24 | 23 of 24 |
| Tool calls | 16 | 20 | 20 |
| Tokens | 117.1K | 110.7K | 122.2K |

![Every condition answered 23 of 24 questions correctly; the OKF shape used the most tokens.](accuracy-by-condition.svg)

The question missed in every condition asked for the name of a command-line argument that no page documented. The answer was only in the code. Structure cannot help with knowledge that is not written down.

The OKF shape also had a cost the agent paid on every call. One of its index files sat in the instructions our agents load at the start of every call, and the text loaded on every call grew from about 65 KB to about 90 KB (condition 1: about 73 KB). See [Indexes in always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).

## What we did

We did not adopt OKF for accuracy. A few days later we did adopt it, for other reasons: a consistent shape across pages, an index that shows what exists with a description per page, and a format outside tools can read. See [Measure before you adopt](../adopt/measure-before-you-adopt.md) and [Benefits and costs](../start/benefits-and-costs.md).

## Limits of this result

This result is narrower than "OKF does not help agents". What it covers:

- **Questions search could reach.** Each question asked for one fact, and a distinctive word in it could find the answer with grep. Questions where structure might matter more, such as "what kinds of documents exist?" or questions that need several pages, were not tested in this run. We tested them later and found the same: see [Questions that need several pages, a list, or an admission did not make the OKF shape raise accuracy either](structure-and-harder-questions.md). See also [OKF and search](../compare/okf-and-search.md).
- **One run, one model, 24 questions.** A difference of one or two questions would be within noise. The result was a difference of zero, so the conclusion against our threshold does not depend on noise, but a smaller effect could exist.
- **One team, one documentation set.** Pages written for a different audience, or a much larger set, may behave differently.
- **No retrieval system.** We did not compare against retrieval over embeddings in this test. [OKF and RAG](../compare/okf-and-rag.md) did, with other questions.

## How we know

This is `measured`: 24 questions, three test conditions, one run each, one model, on about 220 pages from one small team. Your numbers may differ.
