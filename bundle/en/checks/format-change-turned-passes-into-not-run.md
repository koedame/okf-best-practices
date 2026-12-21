---
type: Pitfall
title: "OKF test results: a change of test runner turned passing tests into \"not run\" for four days"
description: "What happens to OKF test results when the test runner changes: our script that reads CI logs could no longer read them, and test designs without a result went from 33 to 329 while the tests kept passing. Fail the import when it reads no lines or far fewer than last time."
tags: [checks, ci, evidence, tests]
x-okfbp-nav-title: "Passing tests became \"not run\""
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF test results: a change of test runner turned passing tests into "not run" for four days

If your bundle takes its test evidence from another repository's CI output, a change in that output's format can wipe out your evidence without any test failing. Ours read the new format as nothing, counted every test it could not read as "not run", and said nothing about the drop for four days.

This page is measured, once, from the bundle's result files and the CI logs. The fix at the end is not built yet.

## What happened

The largest of our project bundles (about 1,400 documents) keeps its documents in a private repository and its code in a public one. Test designs in the bundle are verified by tests that run in the code repository's CI. A script fetches the CI log for the commit, reads one line per test, and writes a result file the traceability tool uses to say which requirements are verified.

The script recognized one line shape, the shape the old test runner printed:

```text
test parser::reads_empty_input ... ok
```

Any test it could not find in that shape was written down as "not run". That is the fail-closed choice: a line you cannot read is not a pass ([When a checker cannot run, the answer is not "pass"](checkers-must-fail-closed.md)).

On the evening an open question in the bundle recorded 33 test designs without a result, the code repository's CI switched to a different test runner. Its lines look like this:

```text
PASS [0.004s] (1306/1608) parser_test reads_empty_input
```

The script found none of its expected lines in them. Four days later:

| | Before the switch | Four days after |
|---|---|---|
| Test designs without a result | 33 | 329 |
| Test designs passing | not recorded | 71 |
| Tests in the latest CI log | | about 3,100 |
| Of those, recorded as "not run" | | about 1,700 |
| Requirements reported as not verified | | 293 |

The tests themselves passed. We opened the CI log and found the `PASS` lines.

Nothing told anyone. The status report showed that the results came from the same commit as the head of the branch, which was true, so the results looked fresh. No line said that more than half of the tests in the log had not been read.

## Three related choices that held up

A second project bundle (about 210 documents) takes its evidence from CI too, and made three choices that worked:

- **Count only runs on the main branch for the same commit, and count a skipped test as not run.** A skip does not become a pass.
- **Judge by a line in the log, not by whether the job succeeded.** The dependency-audit jobs end in success even when they find a security advisory; they open an issue instead. While the design judged by job success, an advisory that had stood for a week counted as a pass. The design now looks for a line that appears only when there are no advisories. Applied to an earlier run, one of the two audit jobs failed and the other passed, as they should have.
- **When a job is switched off, write down what is no longer checked.** The owner disabled one of 16 CI jobs because of a checksum problem outside the repository. The design says that while it is off, that install path is not verified, and judges on the other 15 jobs. When the job comes back, the design changes back.

Each of these makes the evidence say less rather than more when the input is unclear. None of them catches a format change, because a format change does not make anything fail.

## What we would do

We have not changed the script yet. The fix we have in mind treats the import itself as a check:

```text
import_results(log):
    lines = parse_test_lines(log)
    if len(lines) == 0:
        fail("no test lines recognized; did the log format change?")
    if len(lines) < 0.5 * len(last_import.lines):
        fail("recognized %d test lines, last time %d" % (len(lines), len(last_import.lines)))
    write_results(lines)
```

A drop in readable lines is not proof of a format change, since tests can be removed. But a large drop should stop the import and make a person look, instead of turning quietly into "not run".

## What it costs, and when not to do it

- **Another way for the import to fail.** A large, deliberate removal of tests trips the second rule and needs someone to confirm it.
- **The threshold is a guess.** We have not tried any threshold on real history.

If the tests and the bundle live in the same repository and the tool reads results directly, without parsing another system's output, this failure mode is much smaller. It grows with every layer between the test and the result file that you do not control.

## How we know

Measured, once. The 33 comes from an open question written in the bundle that day; the 329, the 71 and the 293 come from the status report four days later; about 3,100 and about 1,700 are counts in the latest result file. The cause comes from comparing the CI configuration before and after the switch with the line pattern in the script. We confirmed in one CI log that the tests passed. The three choices in the second bundle come from its design documents and their history; the audit change was tried on one earlier run. We did not measure how long the drop would have lasted if no one had looked.
