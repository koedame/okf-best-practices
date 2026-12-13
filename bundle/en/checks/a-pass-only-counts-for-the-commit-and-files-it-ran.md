---
type: Pitfall
title: A pass counts only for the commit it ran at and the files its design points to
description: Our traceability tool found three wrong ways of attaching a test result to a design within two days. It now counts a pass only at the commit that ran, drops it when a later change reaches the design, and counts the worst result when two disagree.
tags: [checks, test-results, evidence]
x-okfbp-nav-title: "A pass has a commit and files"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A pass counts only for the commit it ran at and the files its design points to

A test result says "this passed, then, there". If the traceability data keeps counting it after the code under it changed, or counts it for a design it was never tied to, a green line is no longer evidence. Record the commit and the files a result belongs to, and count the result only as long as both still hold.

This page describes what happened to us and the rules we settled on. We did not count how many wrong passes the rules have stopped.

## What happened

Our traceability tool reads test results from a CI run and attaches each one to a test design: a page that says which requirement a group of tests checks. In the first two days of its evidence import, we found three mistakes in that attachment:

1. A result was tied to a test with the same name in a different file.
2. A result was tied by a partial match of the test name.
3. A result was tied to a file with the same name in another directory.

Each of these made a design look verified by a test that did not belong to it. We had been building reports and health advice on top of the import, and those reports reuse its numbers. A wrong number at the bottom looks plausible at the top.

After the third mistake we stopped trusting whatever the importing script said and made the tool check, itself, which design a result belongs to.

## What we did

The tool keeps these rules. Each one is a few lines of code once results carry the commit they ran at.

```yaml
# results/unit.yaml (an example)
ran-at: 4f3a9c1            # the commit the tests ran at
tests:
  - { name: "when the cart is empty, checkout is refused", file: tests/cart.test.js, status: pass }
```

- **A pass has a commit.** Every result file records the commit it was run at. If a later commit changed a file the design points to, the pass does not count. The tool raises one "old results" finding for the design, however many tests are affected, and a failure stays a failure until the tests run again.
- **A result belongs to files the design pointed to when it ran.** A result for a file the design did not point to at that time is not counted, and the tool reports an error. If the design was re-pointed after the run, that is not a mistake but an old result, and it is reported as one.
- **When results disagree, the worst one counts.** If the same test (same name, same file) has a pass and a failure at the same commit, for example from two jobs, the tool counts the failure and warns. A pass from another job does not erase a failure.
- **A partial run does not overwrite what it did not run.** Tests the run skipped keep their earlier results; they are not turned into "not run".
- **Changing a design resets its records.** After the design changes, a recorded manual run is marked as needing a retest.

The same sketch as a check:

```text
counted = []
old = []
for result in results_of(design):
    if result.file not in design.points_to_at(result.ran_at):
        error("result for a file the design did not point to")
    elif changed_since(result.ran_at, design.points_to_now()):
        old.append(result)
    else:
        counted.append(result)
if old:
    warn(f"{design.id}: old results do not count until the tests run again")
counted_status[test] = worst(r.status for r in counted if r.test == test)
```

The repository that holds the code also needs a rule about when full runs happen. One of our projects runs only the tests a change reaches during the day, and the full suite once a night. In the decision record, trying the selection on the last nine commits of the main branch chose between 0 and 42 tests. This is a value from that record, which we did not measure again. A design that a daytime change reached shows "old results" until the night run replaces them. We treat that as normal, because it says exactly what is true: the pass is older than the code.

## What it costs, and when not to do it

- **More findings by day.** If you run a partial suite between full runs, designs will show "old results" for hours. Do not silence the finding to make the list shorter. Run the full suite on a schedule that suits you, and let that run clear them.
- **Pointers decide what counts.** The tool only knows the files a design points to. A change in a file the design does not name does not invalidate its passes. A design that points to too little keeps old passes counted.
- **It needs the commit.** A result without the commit it ran at cannot be checked this way.

## How we know

This is `experienced`. The three mistakes were found while the import was new, and each was noticed in the output, not counted by a script. The rules came afterwards, and the rule that counts the worst result came about a week after the others. We read the code to confirm that results are counted once per test, by the worst result found. We have not counted how many "old results" findings the rules raise in a week, or how many wrong passes they would have let through. The numbers 3 and 0 to 42 come from the project's own records and were not measured again.

We did count two things once, across about a dozen of our projects that keep test results.

- **Old passes at one moment.** In eleven projects the results had been taken at the latest commit, so no pass was old. In our busiest project, the last full run was about 100 commits behind. Those commits had changed about 1,500 files and reached all of the roughly 120 designs that had passed. A rule that keeps a pass forever would have shown all of them as verified.
- **Tests a loose match could tie to the wrong file.** Of about 37,000 distinct tests in the result files, 9% share their name with a test in another file. In 0.2% the name is part of another test's name. About 10% sit in a file whose name is also used in another directory. So the first and third mistakes above could each reach about one test in ten, and the second far fewer. Most of the shared names come from one project.

These counts show how often the rules have something to stop, at one moment. They are not a count of wrong passes stopped over time, so this page stays `experienced`.
