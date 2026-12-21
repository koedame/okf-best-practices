---
type: Pitfall
title: "OKF lint issues: warnings filed automatically as issues arrive at the wrong time"
description: "Should OKF lint warnings be filed automatically as tickets in an issue tracker? Filing them turned up while a bundle was half-built, while a decision was still being discussed, and many at once for one project. Of 50 such issues, 21 had nothing left to fix when they were opened. Hold filing while work is in progress, and file at most one issue per project at a time."
tags: [people, warnings, issue-tracker, automation]
x-okfbp-nav-title: "Warnings as tickets"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF lint issues: warnings filed automatically as issues arrive at the wrong time

A job that turns every lint warning into an issue in an issue tracker sounds like a way to make sure warnings get fixed. Ours filed issues about documents that were still being written, about decisions still being discussed, and about the same kind of warning several times. Each of those issues cost someone time to read and close.

We measured this from the issue tracker: of 50 warning issues filed over about five days, 21 had nothing left to fix by the time they were opened, because other work had already cleared the warning.

## What happened

Our traceability tool reports warnings when a bundle drifts from what it describes: a mirrored copy that no longer matches its source, a test that changed after the document that points to it, and similar. When a project's bundle was rebuilt, a job filed an issue in the project's issue tracker for the warnings it found.

It filed in three situations where nobody wanted an issue:

1. **While the bundle was being built.** Someone was creating documents and linking them in several steps. Halfway through, the bundle is full of warnings that the next steps will clear.
2. **While a decision was being made.** A person and an agent were changing requirements together in a conversation. The documents were deliberately out of step with the code until the decision settled.
3. **Many at once for one project, and the same kind again and again.** The job filed one issue per kind of warning, so a single run could file up to five issues for one project, and one project had up to nine open at once. One kind of warning on one project was filed nine times in about five days: each fix was followed by a new issue when the next change drifted.

In all three, the warning was correct (two issues came from a bug in the tool itself). The issue was not useful. A warning describes the state of the files; an issue asks a person to act. Those are not the same thing at every moment.

## What we counted

We took every warning issue the job filed across five projects in about five days, 50 in all, and read the comment each was closed with. 27 were fixed by the work done on that issue. 21 were closed with no change, because other work had cleared the warning before anyone opened the issue. 2 went away when the tool's bug was fixed.

We also checked whether the project's bundle had a commit in the 30 minutes before each issue was filed. That is the same window as the activity rule below; we did not choose it after seeing the counts.

| When the issue was filed | Issues | Nothing left to fix when opened |
|---|---|---|
| Within 30 minutes after a commit to that bundle | 14 | 11 |
| At other times | 36 | 10 |
| All | 50 | 21 (42%) |

Issues filed while the bundle was being changed were mostly already moot by the time someone opened them. We never saw two issues open for the same kind of warning on the same project; the duplication was across kinds and over time. Applied to the same 50 issues, the one-issue-per-project, seven-day rule below would have filed 5, before counting any activity holds.

## What we did

**A flag that says "work in progress".** A project can set a hold flag in its configuration. While it is set, no warning issues are filed. The person building the bundle removes it when the links are done.

```yaml
# acme-trace.yaml (project configuration)
hold_warning_issues: true   # remove when the bundle is linked; until then no warning issues are filed
```

**Signs of activity hold filing, even without the flag.** The job skips a project for that run, and tries again on the next one, if any of these is true:

```text
skip_this_run(project) if any of:
  a commit touched the bundle on the main branch in the last 30 minutes
  the working copy has uncommitted changes in the bundle
  the project has an issue in progress
```

**One issue per project, all kinds together, and not too often.** A project gets at most one open warning issue, covering every kind of warning. A new one is filed only when no warning issue is open and at least seven days have passed since the last one.

## The same filter let errors through

The job files issues for warnings only. Errors, which are more serious, never become issues. In our main bundle that was fine, because the test suite runs the checker there and an error turns the build red. The job also covers project bundles that no test checks, and there nothing picked errors up.

In one small project bundle, a hand edit to a security record landed without a fresh hash, and the checker has reported it as an error since. More than three days later it had produced no issue and no failing test. In another small bundle, an error of the same kind had stood for about seven and a half days.

If a job turns checker findings into issues, decide what happens to errors in every place it runs, not only in the bundle where tests already catch them. See [Someone must read the result](../checks/someone-must-read-the-result.md).

## What it costs, and when not to file at all

- **Warnings wait longer.** A real problem can sit for up to a week, or longer while a project stays active. For warnings that predict breakage, a week is too slow; make those a failing check instead (see [enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md)).
- **The flag can be forgotten.** A project left with the flag set files nothing. Whoever sets it should own removing it.
- **Activity rules are rough.** Thirty minutes and seven days were our choices. The count above supports a hold after recent commits, but we did not try other windows, and we have not yet measured the rules in operation: only one warning issue has been filed since they were added.

Consider not filing issues for warnings at all. If the warnings are shown where people already look, in lint output, on a traceability page, at the end of a session, an issue adds a second copy that must be closed by hand. File issues only when a warning needs an owner and a due date. See [Visibility over enforcement](visibility-over-enforcement.md).

## How we know

Measured: we counted 50 warning issues from one issue tracker, across five projects over about five days, and classified each by the comment it was closed with. We read every comment and corrected two that our first pattern had put in the wrong group. Issues filed during a discussion of a decision, the second situation above, cannot be told apart in the records, so that part is experienced. We did not measure how much time the unwanted issues cost, or how the rules perform now. Your numbers may differ.

The errors that slipped through were found later, once, by running the checker on project bundles and replaying the commits that changed their documents. That the job skips errors comes from reading its code, which selects findings whose severity is a warning. We did not open the issue tracker to confirm that no issue was filed; the commits and the bundles carry no mention of one.
