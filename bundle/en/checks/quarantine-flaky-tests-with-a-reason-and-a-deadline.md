---
type: Practice
title: Quarantine a flaky test with a reason and a deadline, and never hide its failures
description: A test that passes and fails on the same code makes a requirement look verified on the runs that pass. Our traceability tool finds such tests in three ways and lets a design quarantine them, with a written reason and an end date, without changing how failures count.
tags: [checks, flaky-tests, evidence]
x-okfbp-nav-title: "Quarantine flaky tests"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Quarantine a flaky test with a reason and a deadline, and never hide its failures

When a test gives different results on the same code, the runs that pass make the requirement look verified. That is not evidence. Mark the test as flaky, say why it cannot be fixed yet and by when, and keep counting its failures. A quarantine that has no end date is a way of forgetting a test.

We decided this and built it into our traceability tool. We have not measured how well it works: none of our own bundles uses a quarantine yet.

## What we did

Our traceability tool finds a flaky test without any configuration, in three ways:

| How it is found | It applies when |
|---|---|
| A retry | A test changed its result between attempts inside one run, for example a retried test in a JUnit XML report. |
| The same commit | Two result files for one commit disagree, one saying pass and the other fail. |
| History | In the last 10 results, the test flipped between pass and fail 3 or more times. |

A test that fails at one commit and passes at the next, because someone fixed it, is not flaky. The history rule needs the old results to be kept, which in CI means caching the results directory from one run to the next.

If the test cannot be fixed now, the test design carries a quarantine:

```yaml
---
type: Test Design
title: Checkout timing tests
x-acme-relations:
  - type: verifies
    target: REQ-0031
x-acme-quarantine:
  reason: "the CI clock jitters, so the timeout check is unstable; being fixed in the runner"
  until: "<a date a few weeks away>"
---
```

What the quarantine does, and what it does not:

- **Failures still count.** The way evidence is counted does not change. A quarantined test that fails still fails its design.
- **The advice stays quiet until the end date.** The tool's health advice about the flaky test is not raised before `until`.
- **The day after `until`, a warning is raised.** The tool warns that the quarantine has ended, and prints the reason, so the person who sees it knows what was promised.
- **A requirement whose only passing designs are flaky gets its own mark.** In the traceability view it is shown differently from a firmly verified one.
- **A broken declaration is an error.** An empty reason, an end date that is not a date, or a quarantine on a page that is not a test design is reported.

The expiry check is a comparison of two dates:

```text
for design in test_designs:
    q = design.quarantine
    if q and q.until < today():
        warn(f"quarantine of {design.id} ended on {q.until} ({q.reason}); fix the test or renew with a new reason")
```

## What it costs, and when not to do it

- **A reason and a date are a small tax on every quarantine.** That is the point: a flaky test with no owner stays flaky.
- **The thresholds are defaults, not findings.** We chose 10 results and 3 flips without testing them against real histories. A test that flips twice in ten runs is not found, and a small bundle with few runs may never reach the window. Tune the numbers on your own history.
- **Quarantine does not make the test reliable.** It records a debt. If you renew a quarantine every time it expires, the check is working and the test is still broken.

## How we know

This is `reasoned`. The reasoning is that a pass on one run, followed by a fail on the next run of the same code, tells you nothing about the code. We wrote the rules from that, and the requirement behind them says the same in words: a person who sees the failed run ignores it, and a person who sees a passing run believes it. We found no case of it happening in our own projects, and no quarantine is in use yet. We have not counted how many flaky tests the three rules would find in our history, how many were fixed because a deadline passed, or whether the thresholds fit.

Two things were checked later, and neither raises the level. First, we ran the tool's own tests for this feature on a fresh copy: 56 passed and 4 were skipped. Each rule on this page has a passing test: the three ways of finding a flaky test, failures still counted, and the deadline. The 4 skipped tests cover the mark in the traceability view, because no browser was installed, so that mark is unchecked. These tests were written by the people who wrote the tool. Second, we looked for flaky tests in the result files left from the tool's own release checks: 10 runs over 7 commits, 3 of them run more than once, with about 2,400 to 5,000 tests per run. No test failed, so no test was split between pass and fail on the same commit. Only the runs whose files were kept could be counted. The title's claim, that a reason and a deadline get a quarantined test fixed, still has no case to count.
