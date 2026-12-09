---
type: Concept
title: Say how far a check reached, and do not call an input generator that never reached a state a pass
description: The word checked says little until it names its range. Our traceability tool keeps four kinds of assurance apart, asks for bounds, run counts or unsolved goals with each, and marks a generated-input test as failing when a state it was meant to reach was never entered.
tags: [trust, evidence, assurance]
x-okfbp-nav-title: "Say how far a check reached"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Say how far a check reached, and do not call an input generator that never reached a state a pass

"Verified" is one word for very different things. A design checked over every state says nothing about the code. A test that ran a million random inputs may never have tried the limit. Write down what a check covered and by how much, and treat a check that did not reach the case it was meant to reach as failed.

This is the way our traceability tool records assurance. We decided on it from how the claims go wrong. None of our own bundles uses it yet, so we have no result to report.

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

This is `reasoned`. It comes from asking, for each kind of evidence, what claim it cannot support, and from the design decisions we wrote down on that basis. We have not used it in our bundles, and no check of ours has been caught by it. We have not measured how many defects any of the methods found, or what fuzzing time or run count is a good default.
