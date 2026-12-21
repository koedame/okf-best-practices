---
type: Practice
title: "OKF adoption: decide what you expect from OKF, then measure it"
description: "How to decide whether to adopt OKF. We measured it against the two things we expected, better staleness detection and better agent answers, found no gain, and declined. Five days later we adopted it for a different reason, a uniform shape and a readable index, with one remedy for each of the three costs the measurement had exposed."
tags: [adoption, measurement, costs]
x-okfbp-nav-title: "Measure before you adopt"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF adoption: decide what you expect from OKF, then measure it

Write down what you expect OKF to improve before you adopt it, and test that expectation on your own documents. Our test said no to the reasons we started with. The costs it exposed are what made the later yes workable.

## What happened

We had a documentation folder and a set of rule files for a coding agent, about 220 pages in all. They kept falling out of date as the scripts and configuration they described changed. We expected two things from OKF: that its structure would help us detect stale pages, and that an agent would answer questions about our system more accurately from a typed, indexed bundle.

The specification was at v0.2 then. We compared three versions of the same repository and set the thresholds before the run: at least 10 points more staleness recall, or at least 3 more correct answers.

| Condition | What we added | Pages touched |
|---|---|---|
| 0 | Nothing | 0 |
| 1 | A `sources` list with a content hash on each page | about 220 |
| 2 | Condition 1, plus `type`, `title`, `description`, mentions of other pages rewritten as links, and two `index.md` files | about 220, plus 2 indexes |

## What we measured

**Staleness.** We replayed about 150 days of history, about 2,200 commits. A pair counted as "went stale" when a file named in a page changed, and within 14 days the page was edited to remove that name. There were about 1,400 such pairs.

- Recall: 54.2% in condition 1, 56.8% in condition 2 (+2.6 points).
- Warnings: about 1,900 in condition 1. Condition 2 added about 26,000 more, about 14 times as many, because a change spread along links through hub pages.
- Precision: of a random sample of 40 warnings from condition 1, 4 (10%) pointed at a page that had become wrong or incomplete.

**Answers.** 24 single-fact questions, with correct answers fixed by reading the current scripts and configuration. Same model, one run per condition.

| | Condition 0 | Condition 1 | Condition 2 |
|---|---|---|---|
| Correct | 23/24 | 23/24 | 23/24 |
| Tool calls | 16 | 20 | 20 |
| Tokens | 117.1K | 110.7K | 122.2K |

The one question every condition missed had its answer only in code.

**Cost.** The text the agent loads on every call grew from about 65 KB to about 73 KB in condition 1 and about 90 KB in condition 2, because one index sat in a folder the agent always loads.

## Why we declined

Neither threshold was met. We recorded three costs of adopting:

1. Warnings grew about 14 times when links between pages counted as dependencies.
2. An index file in the agent's rule folder entered its always-loaded context.
3. The specification had breaking changes between minor versions: two from v0.1 to v0.2 ([OKF v0.3 Appendix B.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)) and two from v0.2 to v0.3 (OKF v0.3 §13.1). Before 1.0, a minor version may break compatibility (OKF v0.3 §12).

## Why we adopted it five days later

The day before the reversal, we had converted one design specification into a bundle. Working with it changed what we expected. The new reasons were not detection or accuracy:

- Every folder has the same shape: frontmatter with `type`, `title` and `description`.
- The bundle's `index.md` shows what exists, each entry with a one-sentence description.
- Tools written by other people can read the bundle without custom code.

We replaced only the "do not adopt" decision. The rest of the earlier decision stayed: staleness is still detected from version history, outside OKF (see [Staleness can come from history](../staleness/staleness-from-history.md)), and warnings still do not block anyone.

![Separating the reasons let us decline OKF for detection and accuracy, then adopt it for shape with each measured cost handled.](measure-before-you-adopt.svg)

Each cost got one remedy:

| Cost | Remedy |
|---|---|
| Warnings about 14 times | Links are for reading; dependencies are declared separately. See [Links are not dependencies](../links/links-are-not-dependencies.md). |
| Index in always-loaded context | The agent's rule folder stays outside every bundle. See [Decide what stays outside the bundle](decide-what-stays-outside.md). |
| Breaking changes between versions | We require only `type`, `title` and `description`, keys that had not changed across the versions we had seen. See [Require three keys](../frontmatter/require-three-keys.md). |

## What it cost, and when not to do this

The experiment needed a replay harness and a script that applied each condition and removed it again. After removal the tree was byte-identical, so the test left nothing behind. Build that reversibility in; it lets you test on the real repository instead of a copy that drifts.

Measuring is worth it when your expectation can be counted: detection, answer accuracy, tokens. It will not settle a reason like "a readable index". We did not measure that, and this page does not claim a number for it. If your main reason is answer accuracy on questions a text search already reaches, our result suggests structure will not help; see [Structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md).

## How we know

Measured, once, by a small team on one repository of about 220 pages, against v0.2 of the specification. The questions each asked for one fact and could mostly be answered by searching for a distinctive word, which gives structure little room to help. Each question ran once per condition. Your numbers may differ. The reasons we adopted for are a judgment from working with one converted bundle, not a measurement.
