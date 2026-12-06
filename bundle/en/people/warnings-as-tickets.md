---
type: Pitfall
title: Warnings filed automatically as issues arrive at the wrong time
description: Turning lint warnings into issues in an issue tracker filed them while a bundle was half-built, while a decision was still being discussed, and several times for the same kind. Hold filing while work is in progress, and file at most one issue per project at a time.
tags: [people, warnings, issue-tracker, automation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Warnings filed automatically as issues arrive at the wrong time

A job that turns every lint warning into an issue in an issue tracker sounds like a way to make sure warnings get fixed. Ours filed issues about documents that were still being written, about decisions still being discussed, and about the same kind of warning several times. Each of those issues cost someone time to read and close.

## What happened

Our traceability tool reports warnings when a bundle drifts from what it describes: a mirrored copy that no longer matches its source, a test that changed after the document that points to it, and similar. When a project's bundle was rebuilt, a job filed an issue in the project's issue tracker for the warnings it found.

It filed in three situations where nobody wanted an issue:

1. **While the bundle was being built.** Someone was creating documents and linking them in several steps. Halfway through, the bundle is full of warnings that the next steps will clear.
2. **While a decision was being made.** A person and an agent were changing requirements together in a conversation. The documents were deliberately out of step with the code until the decision settled.
3. **For the same kind of warning, many times.** Several issues were open for one kind of warning, describing one underlying state.

In all three, the warning was correct. The issue was not useful. A warning describes the state of the files; an issue asks a person to act. Those are not the same thing at every moment.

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

## What it costs, and when not to file at all

- **Warnings wait longer.** A real problem can sit for up to a week, or longer while a project stays active. For warnings that predict breakage, a week is too slow; make those a failing check instead (see [enforce with checks, not prose](../checks/enforce-with-checks-not-prose.md)).
- **The flag can be forgotten.** A project left with the flag set files nothing. Whoever sets it should own removing it.
- **Activity rules are guesses.** Thirty minutes and seven days were our choices, not measured optima.

Consider not filing issues for warnings at all. If the warnings are shown where people already look, in lint output, on a traceability page, at the end of a session, an issue adds a second copy that must be closed by hand. File issues only when a warning needs an owner and a due date. See [use the tooling to show problems before you use it to block work](visibility-over-enforcement.md).

## How we know

Experienced: each of the three kinds of unwanted issue happened to us, and the rules above were added in response. We did not count how many unwanted issues were filed or how much time they cost.
