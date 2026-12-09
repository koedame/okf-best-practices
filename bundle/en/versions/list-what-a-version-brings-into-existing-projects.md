---
type: Practice
title: List what each tool version asks of existing projects, and fail the build when the list is missing one
description: Our tool keeps a list of every change an upgrade may ask of a project, sorted as automatic, decision, notice or document. A test fails when a new setting, check, rule or hook is in neither that list nor a list of reasons it needs no adoption. The list had 22 entries and about 150 reasons.
tags: [versions, upgrades, tools]
x-okfbp-nav-title: "List what a version asks of projects"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# List what each tool version asks of existing projects, and fail the build when the list is missing one

If you build a tool that many projects use, a new version can add a setting, a check or a rule. Each addition either needs something from the projects or it does not. Keep that decision in a list, one entry per change, and let a test refuse a change that is not in the list.

## The situation

Our tool changes often, and each project that uses it keeps its own copy of the tool's files. An upgrade has to say, for every new setting or check, what the project must do about it. We did not want to leave that to memory. We expected additions to reach projects without a word, and new checks to change what passes without anyone deciding.

## What we did

When a change adds a setting key, a check, a rule or a hook, or changes a default, the same commit adds one entry to a registry. Each entry has a kind:

| Kind | Meaning | Who acts |
|---|---|---|
| `automatic` | Only adds something, gives the same result when run twice, and does not change what passes | The upgrade applies it |
| `decision` | Changes what passes or fails | A person decides |
| `notice` | Nothing to change, but the project should know | The upgrade prints it |
| `document` | The shape of documents changes | A migration moves them |

A change that projects never need to adopt goes in a second list, with a reason. A test fails if a setting key, check, rule or hook is in neither list. Names that existed before the registry are recorded in a fixture file of about 90 lines.

```python
REGISTRY = [
    Migration(kind="automatic", adds="config:results-per-design", how=add_key),
    Migration(kind="decision",  adds="check:no-orphan-tests",    how=ask_owner),
]
NO_ADOPTION = {
    "check:internal-self-test": "runs only on the tool's own repository",
}
```

Around the list, the upgrade command behaves carefully:

- It does not commit. It refuses to start when a file it would edit has uncommitted changes.
- If the number of lint errors rises, it puts back the files it touched.
- To tell whether someone edited a tool file by hand, it compares the copy with the shipped files of the same version as the copy, never with the newest version. When it cannot fetch that version, it reports "unknown", not "no edits".

## What we have today

At one point the registry held 22 entries: 9 automatic, 3 decision and 10 notice. The `document` kind has working machinery and no entries yet. About 150 changes are listed as needing no adoption, each with a reason. Our records show six notices delivered to a project over a little more than two weeks. Our automatic updater runs the upgrade without the forced mode, and treats an upgrade that adds lint errors as failed until the next run.

## What it costs, and when not to do it

- **Every change carries an entry or a reason.** That is a small tax on every addition, paid at the moment the author knows the answer.
- **A reason can be lazy.** The test makes sure a reason exists, not that it is good.
- **Not much use for a tool with one project.** If you are the only user, you adopt each change by making it.
- **It protects the projects from a missing entry, not from a wrong one.** A change filed as `automatic` that does alter what passes is not caught by this list.

## How we know

This is `experienced`. The registry, the reasons list, the test and the delivered notices exist and we counted them in the tool's repository. We did not find a case where comparing against the same version caught a real mix-up, and no `document` migration or forced upgrade by an agent has yet been recorded. We do not claim this list prevented any specific failure.

This page is about a tool you ship. For changes in the OKF specification itself, see [Four breaking changes in two upgrades](four-breaking-changes-in-two-upgrades.md). For deciding whether to take a new version, see [Take a new tool version only if it passes on your own bundle](gate-upgrades-on-your-own-bundle.md).
