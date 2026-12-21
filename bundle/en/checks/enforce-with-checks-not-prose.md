---
type: Practice
title: "OKF checks vs prose rules: an LLM agent kept written docs rules in 18 of 20 code changes, and in 20 of 20 with a checker in front, a gap below our preset bar"
description: "Do written docs rules work without an OKF checker? In our test, an LLM agent changing code followed five written docs rules in 18 of 20 runs, and in 20 of 20 when a checker gated the change. Adding a page, it followed the written rule in 49 of 50. The gaps are too small to call. Our advice to add a checker comes from incidents."
tags: [checks, ci, adoption]
x-okfbp-nav-title: "A check, not only a prose rule"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checks vs prose rules: an LLM agent kept written docs rules in 18 of 20 code changes, and in 20 of 20 with a checker in front, a gap below our preset bar

Write the rule down. "New pages must have frontmatter" in a contributing guide is read when adding a page is the task. Then also make a checker fail, in the test suite and again at the step that puts changes into the main branch. It catches the edits made while someone was doing something else. Have it print the exact line that fixes the problem.

We first wrote this page as "checks, not a written rule". Our tests did not support that. An LLM agent read the written rule and mostly followed it, both when adding a page and when the docs changed as a side effect of a code change. The checker closed the last few misses, but too few to call it a difference.

## What happened

While services were being moved between machines, three configuration mistakes got through in a row. In each, some piece of state lived on one machine and the process that read it now ran on another, and nobody could see both sides in one place: a stale record was read, a marker could not be read from the new machine, an allow-list was not updated.

We responded with a design-records bundle that says where each piece of state lives and who reads it, plus a checklist for configuration changes. Most checklist items carry a dated miss that really happened.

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

That test did not cover the case behind this page: a format broken as a side effect of other work. So we ran a second test for it. The repository was a small payment service with six docs pages and a contributing guide with five docs rules. Each page needs frontmatter with an `updated` date and a line in its index. Each added or changed page needs a line in the log and `updated` set to today. Each how-to ends with a Verify section.

The task was only about code: rename one function, add another, and keep everything that refers to them accurate. The docs changed as a side effect. We ran two conditions, 20 runs each:

| Condition | All five rules followed | Opened the rule document | Ran the checker itself |
|---|---|---|---|
| Written rule, named in the README | 18 of 20 | 20 of 20 | — |
| Written rule and a checker that refuses failing changes, both named in the README | 20 of 20 | 20 of 20 | 20 of 20 |

In the two misses, one run left a changed page out of the log, and one did not set `updated` on a changed page. With the checker, no run needed a second try after a refusal, and no run edited the checker. Before the main runs, we tried the written-rule condition four times to check that the task was hard enough. All four changed an index page and did not log it. By the rule we set before running, those four are not in the table. With them, the written rule alone would be 18 of 24.

Before running, we also wrote down when we would not support each claim. "Written rules slip during other work" was not supported if 18 or more of 20 runs followed every rule. "A checker reduces slips" was not supported unless it beat the written rule by 6 or more runs. Neither claim was supported.

Our count of hand edits in [Unstamped changes break main](unstamped-changes-break-main.md) is another case of other work. There, tools that wrote pages stamped them every time, 13 of 13, and people editing by hand left 4 of 15 unstamped.

## How we know

Measured, for the claim in the title. That is 20 and 20 runs of one LLM agent at a low reasoning setting, on one small repository, plus the 60 page-adding runs above. A difference of 2 in 20 is within chance, so the test shows that the written rule mostly held, not that the checker beat it. People and other agents may slip more often than this one did. The slips we expected did not reproduce here. Showing them would need a task where the written rule fails more often, or several agents and people, with about 100 runs per condition.

The rest is experience. The three configuration misses are real, and so is the move to machine checks. The checks have since stopped real changes; one case is written up in [Unstamped changes break main](unstamped-changes-break-main.md). We did not count misses before and after, and we never ran the checklist alone to see it fail.

We also counted whether the format check holds once it is in place. In the ten days after the last old page was migrated, about 200 pages were added to our bundles. Two arrived in a commit without frontmatter, and in both cases a commit in the same push, seconds later, added it or removed the file. None arrived without a `type`, and none without frontmatter is left. We cannot compare this with a period under the written rule alone, because the rule and the check went in together. For the checker printing the exact line an agent should add, see [Let the checker write the line](../agents/let-the-checker-write-the-line.md).
