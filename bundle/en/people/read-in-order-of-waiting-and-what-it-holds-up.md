---
type: Practice
title: "OKF review queue: read what waits for a person in order of how much it holds up, and count what was built on unreviewed pages"
description: "How to order an OKF review queue: by what each waiting item holds up, not by days waited. In one bundle, 237 items waited for a person, the longest for 17 days. The item holding up the most, about 500 downstream pages, tests and files, had waited 0 days. Order the reading by scope, criteria, weight and downstream count before waiting days."
tags: [people, review, ordering, waiting]
x-okfbp-nav-title: "Read in order of what it holds up"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF review queue: read what waits for a person in order of how much it holds up, and count what was built on unreviewed pages

A list of items waiting for a person is not yet a reading order. Sorted by waiting days alone, it puts the oldest first, and the oldest is often not the one with the most work built on it. We count what each item holds up and sort by that as well.

## What happened

In our traceability tool, an item is waiting for a person when it is an open question nobody has decided or a page with no human review. We count how long it has waited from version-control history, so there is nothing to keep up to date.

We ran the tool's status report once, on one bundle, to see what the queue looked like. The bundle has about 360 concepts and about 1,300 source files in scope.

- **237 items were waiting:** 1 open question and 236 pages awaiting review. The longest wait was 17 days.
- **Together they held up** 103 documents, 155 tests and about 1,000 implementation files. The tool counts these as the work that would be redone if the item were sent back.
- **One item held up about 500 of those** (40 documents, 43 tests and about 410 files), and it had waited 0 days. Another had waited 13 days and held up 37.
- **81 unreviewed pages had other work resting on them:** 103 documents, 147 tests and about 1,000 files were built on top of them without anyone reading the pages below.

The bundle had no rule limiting which pages need a human to read them, so every page counted as something to read.

## What we did

We order the queue by five keys, in this order, then by id, and compute the numbers every time from the pages and the history. Nothing is stored.

```text
sort waiting items by:
  1. inside the release scope first
  2. does not meet the criteria (not yet verified) first
  3. weight of the requirement, heaviest first
  4. number of things downstream, largest first
  5. days waiting, longest first
  6. id, to keep the order stable
```

Two further rules keep the list short.

- **Items that meet the criteria and are not heavy are sampled, not listed.** A page that meets the criteria enters the list only when its weight is high or above. The rest are checked by reading a sample of them.
- **Scope comes first.** Pages outside the release scope are left out of the list and reported as a count.

The "built on unreviewed pages" line is the same count turned around. It tells you how much has moved ahead of the review, so you can see whether the queue is growing faster than it is read.

## What it costs, and when not to do it

- **Weight is a judgment.** Someone assigns it to each requirement, and the order is only as good as those assignments.
- **A bundle without a scope rule shows a list of hundreds.** Add the rule before you rely on the order.
- **Counting downstream needs the links to be right.** A missing link makes an item look like it holds up nothing.

## How we know

Measured, once: one bundle, one day, one run of the status report. The figures above are what that run printed, re-counted for this page. They show that waiting days and downstream count point at different items in that bundle. We did not measure whether reading in this order cleared the queue faster or reduced rework. Your numbers will differ.

See [Visibility over enforcement](visibility-over-enforcement.md) and [Put trust fields only on the pages that must keep up with a source](../trust/trust-fields-where-they-pay.md).
