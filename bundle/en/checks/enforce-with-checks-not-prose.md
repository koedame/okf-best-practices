---
type: Practice
title: Enforce the format with checks, not with a written rule
description: A written rule like "new pages must be OKF" is not read at the moment someone adds a page. Run a checker in the test suite and again before changes enter the main branch, make it print the line to fix, and keep the prose as the place people look when the check stops them.
tags: [checks, ci, adoption]
x-okfbp-nav-title: "Checks, not prose rules"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Enforce the format with checks, not with a written rule

"New pages must have frontmatter" works as a sentence in a contributing guide only while everyone remembers to read it. Make a checker fail instead, in the test suite and again at the step that puts changes into the main branch. Have it print the exact line that fixes the problem. Then the written rule has a narrower job: it is what people read after the check stopped them.

## What happened

While services were being moved between machines, three configuration mistakes got through in a row. In each, some piece of state lived on one machine and the process that read it now ran on another, and nobody could see both sides in one place: a stale record was read, a marker could not be read from the new machine, an allow-list was not updated.

We responded with a design-records bundle that says where each piece of state lives and who reads it, plus a checklist for configuration changes. Every checklist item carries an example, and every example is one of the real misses.

We did not stop at the checklist. A written rule is not read at the moment it matters: the person changing a configuration file, or the agent finishing a task, is thinking about the change, not about the checklist. So each design page also records the hash of the configuration files it describes, and the test suite fails when a file changes and its page does not.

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

## How we know

This happened to us: the three misses are real, and so is the move to machine checks. The checks have since stopped real changes; one case is written up in [Unstamped changes break main](unstamped-changes-break-main.md). We did not count misses before and after, and we never ran the checklist alone to see it fail, so we cannot give a rate or claim the prose would have failed.

This part was measured: whether the format check holds once it is in place. In the ten days after the last old page was migrated, about 200 pages were added to our bundles. Two arrived in a commit without frontmatter, and in both cases a commit in the same push, seconds later, added it or removed the file; none arrived without a `type`, and none without frontmatter is left. We cannot compare this with a period under the written rule alone, because the rule and the check went in together. The central claim, that a written rule goes unread at the moment it matters, remains an experience. For the checker printing the exact line an agent should add, see [Let the checker write the line](../agents/let-the-checker-write-the-line.md).
