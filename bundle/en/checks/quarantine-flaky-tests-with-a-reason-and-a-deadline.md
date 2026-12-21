---
type: Practice
title: "OKF flaky tests: in about 5,000 of our CI runs, at most 4 test failures passed again at the same commit, and no test was quarantined"
description: "How to quarantine flaky tests with a reason and a deadline in an OKF project. Most runs that failed and then passed at the same commit in 7 repositories failed outside the tests, such as jobs that never got a machine. Of about 120 skip markers in our tests, none quarantined a flaky test or had an end date. The quarantine rules below are reasoned."
tags: [checks, flaky-tests, evidence]
x-okfbp-nav-title: "Quarantine flaky tests"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF flaky tests: in about 5,000 of our CI runs, at most 4 test failures passed again at the same commit, and no test was quarantined

When a test gives different results on the same code, the runs that pass make the requirement look verified. That is not evidence. Mark the test as flaky, say why it cannot be fixed yet and by when, and keep counting its failures. A quarantine that has no end date is a way of forgetting a test.

We decided this and built it into our traceability tool. We have not measured how well it works: none of our own bundles uses a quarantine yet. When we counted, flaky tests were rare in our own CI, so the rules below have had little to catch.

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

Measured, for the claim in the title. We read the run history of 7 of our repositories from GitHub Actions: all runs of six at the time, and the latest 5,000 of the busiest. That gave about 5,000 finished runs that passed or failed, 136 of them failed. We looked for a test that failed and then passed on the same code, in two ways.

| Where we looked | Cases | Failed in a test step |
|---|---|---|
| A run retried, failing the first time and passing on the retry | 42 | at most 2 |
| A failed run with a passing run of the same workflow at the same commit | 25 failed runs | at most 2 (plus 1 fuzzing run, random by design) |

The other cases failed outside the tests. 26 of the 42 retries were jobs that never got a machine to run on. The rest were mostly publishing checks, a workflow that failed before any job started, credentials, a checkout, or installing a browser. Two of the cases counted as test steps are there because a test job failed, although the failing step was not recorded.

We also counted skip markers in the test code of our repositories: about 120, after leaving out ones that are test data. Most give a reason, such as a missing tool, an older library version, or a test meant to run by hand. None mentions a flaky test, and none has an end date. So in this count, flaky tests were rare and none was quarantined, with or without a deadline.

The rest is reasoned. A pass on one run, followed by a fail on the next run of the same code, tells you nothing about the code. We wrote the rules from that, and the requirement behind them says the same in words. We have not counted how many flaky tests the three rules would find, how many were fixed because a deadline passed, or whether the thresholds fit. That would need a project with flaky tests, quarantined with deadlines, followed until the deadlines pass.

We also ran the tool's own tests for this feature on a fresh copy: 56 passed and 4 were skipped. Each rule on this page has a passing test: the three ways of finding a flaky test, failures still counted, and the deadline. The 4 skipped tests cover the mark in the traceability view, because no browser was installed, so that mark is unchecked. These tests were written by the people who wrote the tool. In the result files kept from the tool's own release checks, 10 runs over 7 commits, no test failed, so none was split between pass and fail.
