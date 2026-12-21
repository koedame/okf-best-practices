---
type: Pitfall
title: "OKF checker errors: a checker that reports an error protects nothing until someone reads the result"
description: "Who reads your OKF checker's errors? Ours ran in about 20 project bundles and printed errors, but the tests, the issue job and the upgrade gate each looked elsewhere, so one error stood for about seven and a half days. For every bundle, name the path that reads its checker errors."
tags: [checks, ci, coverage, process]
x-okfbp-nav-title: "Someone must read the result"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker errors: a checker that reports an error protects nothing until someone reads the result

A checker that runs and finds an error has done its part. Whether anything happens next depends on what reads its output. For each bundle, name the thing that reads checker errors: a test that fails, an issue that gets filed, or a gate that stops a change. If none of them looks at that bundle, its errors stay from the commit that adds them.

This page is measured from replaying commit history and reading the code of each path. We have filed the work to fix it; it is not fixed yet.

## What happened

Our main bundle has a test that runs the checker, and an error there turns the build red the same day. About 20 other project bundles use the same tool and the same checker. In those, we found errors that had sat for days:

- **About seven and a half days.** In a small bundle of 8 documents, a person corrected a note by hand and did not record a fresh hash. The checker reports it as an error. Running seven releases of the tool on the page showed the error has been there from that commit. In that time the bundle took 106 automatic tool upgrades.
- **More than three days.** In one of six small bundles, a hand edit to a security record landed without a fresh hash. The error was still there more than three days later. The checker's own message says the problem: the page's recorded date is old, so the earlier review still looks valid.

We traced the three paths that read checker results and found that each one covered something else:

| Path | What it reads | Why the error fell through |
|---|---|---|
| A job that turns findings into issues | Findings with severity "warning" | Errors are never filed ([Warnings filed automatically as issues](../people/warnings-as-tickets.md)) |
| The test suite | Checker errors in the main bundle; for other bundles, only whether rebuilding the index changes a file | Project bundles are never linted by a test |
| The gate on tool upgrades | Errors the new release reports on the main bundle that the installed one does not | Only the main bundle, and only new errors ([Gate upgrades on your own bundle](../versions/gate-upgrades-on-your-own-bundle.md)) |

Each choice made sense where it was made. The issue job skips errors because tests already catch them in the main bundle. The gate ignores old errors so that one old error does not block every release. Put together, they leave the project bundles with no reader for errors at all.

Two smaller cases show the same shape:

- **Review findings at info level.** In a bundle of about 210 documents, editing a few widely linked records raised 36 findings that the pages linking to them needed review. Those findings are at info level and nothing gates on them. Six to seven days later, nobody had reviewed any of them.
- **Path-based checks lose documents that move.** A terminology check for one subject area found its documents by a list of paths. When several projects moved documents from a private folder into their bundles, the moved documents dropped out of the check. In one project, someone added the bundle's path to the list, and the check then found 9 terms to fix. In another project in the same subject area, the path was never added, and one of those terms is still in its bundle.

## What we did

We have filed the work to make checker errors in every bundle reach someone; it is not done. The check we want is short:

```text
for bundle in all_bundles():
    readers = [p for p in result_paths if p.covers(bundle, severity="error")]
    if not readers:
        report(f"{bundle}: nothing reads checker errors")
```

- **List every bundle and the path that reads its errors.** Use the same list of bundles that your other tools use, so a new bundle cannot be missed by one of them.
- **Decide on each severity separately.** A path that reads warnings is not a path that reads errors.
- **When you move documents, move the checks that select them by path.** Search your checks for the old path in the same change.

## What it costs, and when not to do it

Making every bundle's errors fail a test means one project's old error can stop work on all of them ([One unlinked test should not stop everyone's work](dont-block-unrelated-work.md)). A report that lists errors from every bundle in one place is cheaper, but it needs a person who reads it on a schedule; a list nobody opens is the same as no list.

If you have one bundle and one test that runs its checker, you already have a reader. This page matters once you have bundles that grew up around the main one.

## How we know

Measured, once. For six small bundles, we recreated the bundle at each commit that changed a document body and ran the checker; for the 8-document bundle, we ran seven releases of the tool on the page. We read the code of the issue job, the tests and the upgrade gate to see what each one reads. The 36 review findings and their age come from one run of the checker on that bundle and its history. The terminology check comes from its code and the commits that moved the documents. We ran today's checker on past commits, so an older release might have reported differently on the day. We did not search the issue tracker; "nobody saw it" means no issue, commit or test result mentions the error. A checker that cannot run at all is a different failure, covered in [When a checker cannot run, the answer is not "pass"](checkers-must-fail-closed.md).
