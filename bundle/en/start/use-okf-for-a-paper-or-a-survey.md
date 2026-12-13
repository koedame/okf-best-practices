---
type: Practice
title: A bundle for a paper or a survey links a measurement to every claim and states what would refute each claim
description: OKF is not only for software. In a bundle behind a research paper, link every claim to a measurement, and give each claim a section that says what would refute it. In our bundle, the refutation sections caught the gaps that the measurement rule never had to catch.
tags: [start, research, claims]
x-okfbp-nav-title: "A bundle for a paper"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A bundle for a paper or a survey links a measurement to every claim and states what would refute each claim

A paper or a literature survey is a set of claims and the evidence for each. It has no code to trace, so most of what a software bundle checks does not apply. Keep four kinds of document, link a measurement to every claim, and give every claim a section that says what would show it false.

This page is `experienced`: it describes one bundle we keep. Part of it was measured, and "How we know" separates the two.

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
- **Not for a short note.** If your claims fit in a page and nobody will check them, a plain Markdown file is enough. See [You may not need OKF if search already answers, the set is small, or nobody reads the index](when-not-to-use-okf.md).

## How we know

Experienced. We built and used this bundle for one paper.

What we measured:

- The counts above, read from the bundle: five, twelve, fourteen, four and eleven; twelve of twelve claims with a refutation section and with a measurement.
- The replay of all 37 saved versions through today's checks: zero claims without a measurement, eight claims without a refutation section in the first three versions, and one measurement that verifies nothing.
- The judging test: 12 runs, 144 judgments, with the answer key written first. The subject was a language model, not a person, and the twelve claims all came from one bundle.

What we did not measure: whether every claim needs a linked measurement. That rule never fired, so the replay cannot show what it prevents. We did not compare the bundle with a paper written without one, and we do not know whether the sections made the claims better. That is why the page stays `experienced`.
