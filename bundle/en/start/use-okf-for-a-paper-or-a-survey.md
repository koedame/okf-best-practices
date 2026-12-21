---
type: Practice
title: "OKF for research papers: a refutation section per claim caught 8 gaps in a paper's bundle, and with it a model called 72 of 72 refuting results refuting, without it 35 of 72"
description: "Can OKF document a research paper or survey? In a bundle behind a paper, give each claim a section that says what would refute it, and link every claim to a measurement. The refutation check flagged 8 claims; the measurement rule never fired. In 288 judgments over 24 claims, a model with the section matched the key every time, and without it missed 37 of 72 refuting results."
tags: [start, research, claims]
x-okfbp-nav-title: "A bundle for a paper"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF for research papers: a refutation section per claim caught 8 gaps in a paper's bundle, and with it a model called 72 of 72 refuting results refuting, without it 35 of 72

A paper or a literature survey is a set of claims and the evidence for each. It has no code to trace, so most of what a software bundle checks does not apply. Keep four kinds of document, give every claim a section that says what would show it false, and link a measurement to every claim.

The title is `measured`: a replay of one bundle's history, and a judging test with a language model on 24 claims from two sources. Linking a measurement to every claim is our practice, and we have not counted what it prevents. "How we know" separates the two.

## What happened

We kept the material behind a paper about our own traceability tool in a bundle. It holds five research questions, twelve claims, fourteen measurements, four reader acceptance checks and eleven decisions. Our tool ships a preset for this case. It has four kinds of document and nothing about code: a question the research asks, a claim, a measurement that bears on a claim, and an acceptance check for the reader.

The preset has three rules about claims and measurements. Two are errors: a claim that no measurement points at, and a measurement that does not verify anything. The third is a warning: a claim without a section headed "Conditions that refute this". The preset's claim template has that section and a section for objections and limits.

We did not start with the preset. For the first part of a day the bundle used our general configuration, and we wrote the refutation section into each claim by hand. We moved the bundle to the preset on the same day. A claim you cannot state a refutation for is not yet a claim.

All twelve claims now have that section, and all twelve have at least one measurement pointing at them. Two examples of what the sections say, paraphrased:

- For a claim that a detector finds real problems: "The precision is no better than that of a detector that only compares checksums."
- For a claim that a classification covers all faults: "A fault is found that fits none of the categories."

## Which rule caught something

We replayed every saved version of the bundle, 37 in all, through today's checks. In the first three versions, the refutation rule flagged eight claims that had no refutation section. It flagged none after we wrote the sections.

The rule for a claim with no measurement never fired, in any version: each claim had a measurement linked from the start. The rule for a measurement that verifies nothing flagged the same measurement in 28 versions. That measurement records a decision, not a claim. Our first version of this page said the bundle needs only one hard rule. The replay does not support that: the hard rule never had to stop anything, and the gaps it found came from the refutation warning.

## What the refutation section changes

We tested whether the section changes how a reader judges a result. We wrote 24 invented results, two for each of the twelve claims: one that should refute the claim and one that should not. We wrote the answer key before the runs. A language model judged each result against each claim, in two conditions. In condition A, it saw the claim with its refutation section. In condition B, it saw the claim without that section. Each condition ran three times on each of two halves of the results, so 72 judgments per condition.

| Condition | Matches the key | Refuting results called refuting | Other results called not refuting | Items with the same answer in all 3 runs |
|---|---|---|---|---|
| A: with the section | 72 of 72 | 36 of 36 | 36 of 36 | 24 of 24 |
| B: without it | 59 of 72 | 23 of 36 | 36 of 36 | 23 of 24 |

Without the section, the model missed refuting results for five claims, four of them in all three runs. With the section, it missed none. The section did not change how consistent the answers were.

Those twelve claims all came from one bundle, so we ran the same test on a second set. We took 12 claims from the measurement plans behind this guide, each with the line its plan wrote down before measuring as the refutation section. We wrote two results per claim before the runs, and labelled each as close to the line or clear of it. Most of the refuting results were close: the result moved the way the claim said, but not as far as the line.

| Condition | Matches the key | Refuting results called refuting | Other results called not refuting | Items with the same answer in all 3 runs |
|---|---|---|---|---|
| A: with the section | 72 of 72 | 36 of 36 | 36 of 36 | 24 of 24 |
| B: without it | 48 of 72 | 12 of 36 | 36 of 36 | 24 of 24 |

Every miss was a refuting result close to the line. Without the section, the model saw an improvement and kept the claim, for 8 of 10 such results, in all three runs. Results that clearly went against a claim were called refuting with or without the section. Over both sets, the model with the section matched the key in 144 of 144 judgments. Without it, it called 35 of 72 refuting results refuting.

## Goals that cannot be refuted

An early claim said, in effect, that the tool lets you "explain accurately" what is going on. Nothing can refute that. We replaced it with three claims, each with a number attached:

1. How often a candidate the tool proposes is the right one (a hit rate).
2. Who does the confirming, as a breakdown of how many confirmations come from people and how many from tools.
3. How well the detector finds problems: recall and precision, measured together.

A claim that the finished system is "complete" went the same way, into three: the classification is closed (no fault found outside it), no part can be removed without a loss, and the design sits at a balanced point. Each has its own refutation.

```markdown
## Conditions that refute this

- Precision on the sample is within 5 points of a checksum-only detector.
- A fault found in the wild fits none of the six categories.
```

(The thresholds in this example are invented.)

## What it costs, and when not to do this

- **Writing the refutation is the hard part.** It forces you to choose the number before you see the data. That is the cost and also the benefit.
- **No review yet.** All twelve claims are still drafts, and no person has reviewed them. We cannot say whether human readers find the sections useful.
- **A preset does not make a bundle compliant with anything.** Some presets name a regulated field. They do not certify conformance to a standard. If you need that, the document types, the independence of reviewers and the qualification of the tools remain your work, outside the checker.
- **Not for a short note.** If your claims fit in a page and nobody will check them, a plain Markdown file is enough. See [When not to use OKF](when-not-to-use-okf.md).

## How we know

Measured, for the claim in the title. The 8 claims come from replaying all 37 saved versions of the bundle through today's checks. The 72 and 35 of 72 come from a judging test: 24 claims from two sources, two invented results per claim written before the runs with an answer key, three runs per condition, 288 judgments in all. The subject was a language model, not a person. In the second set we wrote the results ourselves and put most refuting ones close to the line, so the size of the gap depends on that mix. What the test shows is narrower: without the line, a reader judges a near result by a line of its own.

Also measured: the counts read from the bundle (five, twelve, fourteen, four and eleven; twelve of twelve claims with a refutation section and with a measurement), and the replay's other two rules. The rule for a claim with no measurement never fired, and the rule for a measurement that verifies nothing flagged one measurement in 28 versions.

Not measured: whether every claim needs a linked measurement. That rule never fired, and no other bundle we keep has it, so we cannot show what it prevents; we keep it as practice. We did not compare the bundle with a paper written without one, and no person has reviewed the claims, so we do not know whether the sections make claims better for human readers.
