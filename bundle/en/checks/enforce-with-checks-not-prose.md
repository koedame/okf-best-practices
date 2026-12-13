---
type: Practice
title: Enforce the format with a check, not only a written rule
description: Keep the written rule; in our test an LLM agent adding a page read it and followed it in 49 of 50 runs, and without it followed a rule it could not copy in 0 of 10. Add a checker in the test suite and before changes enter the main branch, for the edits made while doing something else.
tags: [checks, ci, adoption]
x-okfbp-nav-title: "A check, not only a prose rule"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Enforce the format with a check, not only a written rule

Write the rule down. "New pages must have frontmatter" in a contributing guide is read when adding a page is the task. Then also make a checker fail, in the test suite and again at the step that puts changes into the main branch. It catches the edits made while someone was doing something else. Have it print the exact line that fixes the problem.

We first wrote this page as "checks, not a written rule". A later test did not support that: an LLM agent whose task was to add a page read the written rule and followed it. The case for the check rests on edits made along the way, which that test did not cover.

## What happened

While services were being moved between machines, three configuration mistakes got through in a row. In each, some piece of state lived on one machine and the process that read it now ran on another, and nobody could see both sides in one place: a stale record was read, a marker could not be read from the new machine, an allow-list was not updated.

We responded with a design-records bundle that says where each piece of state lives and who reads it, plus a checklist for configuration changes. Every checklist item carries an example, and every example is one of the real misses.

We did not stop at the checklist. We expected it to go unread at the moment it mattered: the person changing a configuration file, or the agent finishing a task, is thinking about the change, not about the checklist. So each design page also records the hash of the configuration files it describes, and the test suite fails when a file changes and its page does not.

## What we did

We now pick the means for any new rule in this order, and only move down when the one above does not fit:

1. **Design**: make the mistake impossible (a default, a required argument).
2. **Hooks, lint, CI**: stop it by machine.
3. **Tests**.
4. **Prose**: a rule in a document.

Choosing prose requires a one-line note saying why the options above it did not fit.

For the OKF format itself, a checker we wrote runs in two places:

- **In the test suite.** It fails on a new page without frontmatter, a `type` outside our vocabulary, a missing `title` or `description`, and a page that no `index.md` reaches.
- **In the tool that lands changes on the main branch.** After rebasing onto the latest main, the tool runs the checker. If a reported line names a file this change touched, it refuses to push and exits nonzero.

The checker's output is the fix, not a description of the problem:

```text
$ check-bundle
docs/how-to/rotate-keys.md: no frontmatter. Add at the top:
  ---
  type: How-to
  title: <one line>
  description: <one or two sentences>
  ---
docs/how-to/rotate-keys.md: not reachable from an index. Add to docs/how-to/index.md:
  * [Rotate keys](rotate-keys.md) - <description>
2 problems
```

A sketch of the CI step:

```yaml
# .ci/docs.yml
docs-format:
  run: ./tools/check-bundle
  on: [pull_request, push_to_main]
  fail_on: nonzero_exit
```

The prose did not go away. It moved into a short page whose purpose is to be looked up when the checker stops you: what each message means and how to write the fix.

## What it costs, and when not to do it

- **You maintain a checker.** Ours has its own test suite. A rule that only the checker knows is still a rule you must explain somewhere.
- **Every path into the main branch has to run it.** Ours runs in the landing tool and in the test suite. A direct push skips the landing tool, and we wrote that limit down instead of pretending it is closed.
- **A blocking check on a noisy rule is worse than prose.** If the rule fires on many pages where nothing is wrong, people learn to get past it instead of reading it. Block only on rules you can state exactly; see [Scope checks narrowly](scope-checks-narrowly.md) and [Don't block unrelated work](dont-block-unrelated-work.md).

If your bundle has a dozen pages and one author, a written rule and a periodic look are cheaper than a checker.

Note what the specification does and does not require. A `.md` file without frontmatter or without `type` is not a concept and is skipped; it does not affect conformance ([OKF v0.3 §3.2, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). "Every page must be a concept" is your rule, not the specification's. That is why it needs your checker.

## What we measured

We gave an LLM agent a small repository of pages and one task: add a how-to page about rotating an API key. Four format rules applied. Three could be copied from the pages next to it: frontmatter, a line in the index, a line in the log. The fourth, a "Verify" section, appeared only in the written rule. We ran six conditions, 10 runs each:

| Condition | All four rules followed | Opened the rule document | Ran the checker itself |
|---|---|---|---|
| No written rule | 0 of 10 (the first three 10 of 10, the fourth 0 of 10) | — | — |
| Written rule, named in the README | 10 of 10 | 10 of 10 | — |
| Written rule and a checker, both named in the README | 10 of 10 | 10 of 10 | 10 of 10 |
| Written rule, not named anywhere | 10 of 10 | 10 of 10 | — |
| Written rule and a checker, neither named | 10 of 10 | 10 of 10 | 10 of 10 |
| The four rules at the end of a 39-rule document | 9 of 10 | 10 of 10 | — |

The written rule was read in every run that had one, and followed in 49 of 50. Without it, the agent copied what it could see and missed the rule it could not see in every run. The checker added nothing we could measure, because the written rule alone already reached 10 of 10. No run edited the checker or its exceptions to get a pass. That is 60 runs of one LLM agent at a low reasoning setting, on a task that was only about adding a page.

What the test did not cover is the case behind this page: a format broken as a side effect of other work. Our count of hand edits in [Unstamped changes break main](unstamped-changes-break-main.md) is one such case. There, tools that wrote pages stamped them every time, 13 of 13, and people editing by hand left 4 of 15 unstamped.

## How we know

This happened to us: the three misses are real, and so is the move to machine checks. The checks have since stopped real changes; one case is written up in [Unstamped changes break main](unstamped-changes-break-main.md). We did not count misses before and after, and we never ran the checklist alone to see it fail, so we cannot give a rate or claim the prose would have failed.

This part was measured: whether the format check holds once it is in place. In the ten days after the last old page was migrated, about 200 pages were added to our bundles. Two arrived in a commit without frontmatter, and in both cases a commit in the same push, seconds later, added it or removed the file; none arrived without a `type`, and none without frontmatter is left. We cannot compare this with a period under the written rule alone, because the rule and the check went in together. The original claim, that a written rule goes unread at the moment someone adds a page, did not hold in the test above. We kept the level at `experienced`, because the checker's own value, for edits made along the way, comes from our incidents and was not compared with prose alone. For the checker printing the exact line an agent should add, see [Let the checker write the line](../agents/let-the-checker-write-the-line.md).
