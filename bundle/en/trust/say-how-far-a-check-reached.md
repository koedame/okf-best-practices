---
type: Concept
title: "OKF assurance levels: say how far a check reached, and do not call an input generator that never reached a state a pass"
description: "How to say how far a check reached in OKF, so \"checked\" has a range. Our traceability tool keeps four kinds of assurance apart, asks for bounds, run counts or unsolved goals with each, and marks a generated-input test as failing when a state it was meant to reach was never entered."
tags: [trust, evidence, assurance]
x-okfbp-nav-title: "Say how far a check reached"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF assurance levels: say how far a check reached, and do not call an input generator that never reached a state a pass

"Verified" is one word for very different things. A design checked over every state says nothing about the code. A test that ran a million random inputs may never have tried the limit. Write down what a check covered and by how much, and treat a check that did not reach the case it was meant to reach as failed.

This is the way our traceability tool records assurance. We decided on it from how the claims go wrong. None of our own bundles uses it yet. We measured the failure it guards against in a small simulation, described in "How we know".

## What we did

**Four separate kinds of assurance, not a ladder.** The tool records what was checked in four columns, and does not rank them:

| Column | What was checked |
|---|---|
| design | The design itself. |
| conformance | That the implementation follows the design. |
| implementation | The implementation itself. |
| operation | That the rule still holds while the system runs. |

A design checked over every state says nothing about the implementation. Evidence from when something was built says nothing about how it behaves after it is running.

**Each strength comes with its range.** A strength without its range is not a statement:

| Strength | The record must say |
|---|---|
| exhaustive | The bounds that were covered. |
| random | The number of runs, and for a fuzzer the time spent and the crashes found. |
| proof | The number of goals left unsolved and the number of assumptions. |
| observed | The period, the achieved rate, the count, and when it was read. |

**A generated-input test says which states it reached.** A property-based test, or any test that generates its own inputs, can be written to report how many times each interesting state was entered:

```yaml
# assurance record (an example)
kind: property-test
result: pass
reach:
  empty: 11
  at-limit: 0
  over-limit: 52
```

If any count is 0, the tool treats the evidence as failing, even though the result says `pass`, and prints "state at-limit was never entered". A fuzzing record is failing when its crash count is not 0, whatever the result says.

**A record goes stale when its material changes.** The record carries fingerprints of the files it was made from. For fuzzing, the material includes the code the fuzzer feeds into, and not only the fuzz target. If the target is unchanged but the code behind it changed, what was checked has changed.

The failing rule is a few lines:

```text
for state, count in record.reach.items():
    if count == 0:
        evidence = "failing"
        reason = f"state {state} was never entered"
if record.kind == "fuzz" and record.crashes != 0:
    evidence = "failing"
```

## What it costs, and when not to do it

- **The test, not the tool, has to count.** The tool reads the `reach` numbers from the record. Writing them is the job of the test runner on your side. Our tool does not read them from every runner; at least one property-testing library's output is not supported yet.
- **A count of states does not prove coverage.** It only shows that an input generator that skews away from boundaries is caught. The states you list are the states you thought of.
- **A strength name is not a measure of value.** We have no figures on which method finds more defects, or on what number of fuzzing hours is enough.

## How we know

Measured, for the claim in the title. We simulated a queue with a limit of 1,000 and planted one defect: it wrongly refused a queue of exactly 1,000 items. A test fed it random sizes from 0 to 10,000 and passed when nothing went wrong. We ran each of three input generators 200 times.

| Input generator | Runs that passed with the defect present | Runs that reached the limit |
|---|---|---|
| Uniform random, 100 inputs | 196 of 200 (98%) | 4, and all 4 found the defect |
| Uniform random, 1,000 inputs | 173 of 200 (86.5%) | 27, and all 27 found the defect |
| A widely used property-testing library, 100 examples | 198 of 200 (99%) | 2, and both found the defect |

In all 567 passing runs, the at-limit state was entered 0 times, so the rule on this page would have marked every one of them failing. The library pushed inputs toward the ends of the range, 0 and 10,000, and not toward a limit inside it. The rule has a cost: without the defect, the same share of runs never reaches the limit, and the rule fails them too. It reports that the check fell short, not that the code is wrong. We also fed our tool one record with `at-limit: 0` and one with `at-limit: 3`. It marked the first failing with "state at-limit was never entered" and the second fresh.

The four columns and the strengths come from asking, for each kind of evidence, what claim it cannot support. We have not used the rule in our bundles, and no real check of ours has been caught by it. We tried one kind of defect and three generators. We have not measured how many defects any of the methods found, or what fuzzing time or run count is a good default. Your numbers may differ.
