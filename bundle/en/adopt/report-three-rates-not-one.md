---
type: Practice
title: "OKF adoption rates: report documented, reviewed and verified as three rates, and measure a history-based guess before you use it"
description: "How to report OKF adoption without one misleading percentage. In one bundle 74.9% of code files had a document, 2.2% of the documents had a person's review, and the verified share could not be read at all. A tool that guesses intent from history found the owner's requirement for 46.1% of files here, so measure its hit rate on your own history first."
tags: [adoption, measurement, brownfield]
x-okfbp-nav-title: "Report three adoption rates"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF adoption rates: report documented, reviewed and verified as three rates, and measure a history-based guess before you use it

When you bring an existing codebase under OKF, "how far along are we" has three different answers. How much code has a document, how many documents a person has reviewed, and how many requirements have passing tests are separate numbers, and they move at different speeds. Report them side by side. If you use a tool that proposes the intent behind a file from its history, measure how often it is right on your own history before you trust it.

## What happened

We ran our traceability tool's status command on our largest bundle and read three rates from it. One day's output, on a bundle of 365 documents covering 1,281 code files in scope:

- **Documented: 74.9%.** 959 of 1,281 files are mapped to a document. That tells you every one of those files has an owner. It does not tell you the document is right, and a coarse overview that covers many files counts the same as a detailed one.
- **Reviewed: 2.2%.** 8 of the 365 documents have a human review. The other 357 have none. See [What human confirmation means](../people/what-human-confirmation-means.md).
- **Verified: not readable.** The status output lists the shortfall, 141 with no evidence and 12 with no tests, but not the number that passed. We could not report a rate without going to the underlying results.

![74.9% of code files had a document, 2.2% of documents were reviewed by a person, and the verified rate could not be read.](report-three-rates-not-one.svg)

A single "documentation coverage" figure would have been the first one, 74.9%, and would have read as mostly done.

## A history-based guess needs its own measurement

For a file with no document, our tool can propose an owner and a requirement from the commit history. It has a mode that tests itself: for files that already have an owner, it checks whether the owner shows up among the candidates it would have proposed. On our history of 16,466 commits, for the 959 files with an owner:

| Question | Files | Rate |
|---|---|---|
| The owner was among the candidates | 296 | 30.9% |
| The owner's requirement was among the candidates | 442 | 46.1% |
| The tool made no guess | 38 | 4.0% |

The tool's own changelog gives 92 files from its own history, with rates of 56.5% (52 files) and 79.3% (73 files). We did not re-measure that. The two histories give rates that differ by a factor of about 1.7 to 1.8, and we did not find out why. A different team's history could be better or worse than either.

## What we did

- **Report three numbers, never their sum.** Put documented, reviewed and verified in one line, each with its own denominator. If a rate cannot be read, say that, as above.
- **Count coarse documents separately.** A document that covers a folder with a rough label is not the same as one written for a file.
- **Test the guess before you use it.** Run the self-test on your own history and read the hit rate. If it is low, ask the person who knows the code instead of letting candidates fill in documents.
- **Confirm each candidate against the commits.** A candidate goes into a document only after someone has read the commits it came from.

## What it costs, and when not to do this

- **A less cheerful report.** Three rates read worse than one. That is the point, but expect the question "why is it only 2%?".
- **A rate is not a target.** We have no view on what a good level of any of the three is, and did not measure what happens to code quality as the reviewed share rises.
- **The self-test only covers files that already have an owner.** It says nothing about files that never had one, which may be the hardest ones.

## How we know

Measured. We read the three rates from the tool's status output and the hit rates from its self-test on one day, on one bundle, once. The 92-file figures are from the tool's changelog and were not re-measured. Your numbers will differ.
