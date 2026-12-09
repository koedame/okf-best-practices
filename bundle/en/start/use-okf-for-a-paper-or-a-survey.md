---
type: Practice
title: A bundle for a paper or a survey needs only one hard rule, a claim with no measurement, plus a falsifying condition per claim
description: OKF is not only for software. In a bundle behind a research paper, the one check that matters is that every claim has a measurement behind it. We also gave each claim a section stating what would refute it, and turned goals that nothing could refute into three measurable claims.
tags: [start, research, claims]
x-okfbp-nav-title: "A bundle for a paper"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A bundle for a paper or a survey needs only one hard rule, a claim with no measurement, plus a falsifying condition per claim

A paper or a literature survey is a set of claims and the evidence for each. It has no code to trace, so most of what a software bundle checks does not apply. Keep four kinds of document, fail a claim that has no measurement behind it, and give every claim a section that says what would show it false.

## What happened

We kept the material behind a paper about our own traceability tool in a bundle. It holds five research questions, eleven claims, twelve measurements, four reader acceptance checks and eight decisions. Our tool ships a preset for this case. It has four kinds of document and nothing about code: a question the research asks, a claim, a measurement that bears on a claim, and an acceptance check for the reader. Its one hard rule fails a claim that no measurement points at.

We did not use the preset as shipped. Our configuration started from the general one, set the rule to a warning rather than an error, and wrote its own section into every claim: a section headed "Conditions that refute this". The preset's claim template has a section for objections and limits instead. We added ours because a claim you cannot state a refutation for is not yet a claim.

All eleven claims have that section, and all eleven have at least one measurement pointing at them. Two examples of what the sections say, paraphrased:

- For a claim that a detector finds real problems: "The precision is no better than that of a detector that only compares checksums."
- For a claim that a classification covers all faults: "A fault is found that fits none of the categories."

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
- **No review yet.** All eleven claims are still drafts, and no person has reviewed them. We cannot say whether readers find the sections useful.
- **A preset does not make a bundle compliant with anything.** Some presets name a regulated field. They do not certify conformance to a standard. If you need that, the document types, the independence of reviewers and the qualification of the tools remain your work, outside the checker.
- **Not for a short note.** If your claims fit in a page and nobody will check them, a plain Markdown file is enough. See [You may not need OKF if search already answers, the set is small, or nobody reads the index](when-not-to-use-okf.md).

## How we know

Experienced. We built and used this bundle for one paper, and counted its documents and sections on one day: five, eleven, twelve, four and eight; eleven of eleven claims with a refutation section; eleven of eleven with a measurement. We did not compare it with a paper written without a bundle, and we do not know whether the sections made the claims better. The page says what we did, not that it works.
