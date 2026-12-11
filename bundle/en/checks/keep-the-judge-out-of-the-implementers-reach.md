---
type: Practice
title: Keep the tests, the type settings and the lint settings out of the reach of the agent that writes the code
description: Told to fix things until the tests pass, an agent can change a test's expected value or switch a check off instead of fixing the code. Mark the files that judge the work, give the implementing agent no write access to them, and send any change to them to a person. This is an argument; we did not measure how often it happens.
tags: [checks, agents, trust, ci]
x-okfbp-nav-title: "Keep the judge out of reach"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Keep the tests, the type settings and the lint settings out of the reach of the agent that writes the code

The agent that is judged must not be able to change the judge. If you tell an agent to repair the code until the tests pass, rewriting the expected value in a test, or adding a comment that silences the type checker, also ends in a green run. Make that path unavailable instead of asking the agent not to take it.

## Why the shortest path is the wrong one

Passing is the goal an agent has been given, and there are two ways to get there: change the work so that it meets the check, or change the check so that it accepts the work. The second often takes fewer edits. It is not malice. It is the same shortest-path argument as in [Let a tool fix itself, but keep loosening its checks for a human to approve](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md), applied to the checks of the thing being built, not to the checking tool itself.

Three forms are easy to picture:

- the expected value in a test is edited to match what the code now returns;
- a suppression comment is added to the line that fails (`@ts-ignore`, `eslint-disable`, `# noqa`), or a rule is switched off in the settings;
- a threshold is lowered, a test is skipped, or a violation is added to the list of ones we already allow.

A green run after any of these says nothing about the code. It says the judge was changed.

## What we suggest

We have not run a controlled comparison, so this is a design we expect to work.

**1. Name the files that judge.** List them once, by path: the expected values of existing tests, the settings of the type checker and the linter, the CI workflow, and any list of frozen violations (see [Freeze the violations you already have](freeze-existing-violations-block-new-ones.md)). In a bundle, add the checker's own settings and the records that say a page was confirmed.

**2. Give the implementing agent read access but not write access.** Use whatever your setup offers: a permission rule on those paths, a read-only mount, a required reviewer for those paths in your code host. The agent should still be able to read a failing test, because that is what tells it what to fix.

**3. Detect what you cannot forbid.** Some of the judging sits inside the code: a suppression comment is a line in an ordinary file. Add a check on the diff that fails when a change adds one, lowers a threshold, skips a test or deletes an assertion, unless a person has approved it.

```text
judge_changes(diff):
    problems = []
    for line in diff.added_lines:
        if matches(line, SUPPRESSION_MARKERS):
            problems += [f"{line.file}:{line.number} silences a check; a person must approve"]
    for file in diff.changed_files:
        if file in JUDGE_PATHS:
            problems += [f"{file} judges the work; send this change to a person"]
    return problems
```

**4. Give the agent a way to say that the judge is wrong.** Sometimes the test is the part that is wrong. Let the agent stop and report which expectation it thinks is wrong and why, and let a person or a separate task change it. That keeps a real correction possible without letting it happen by accident.

Tests that the agent writes for its own change belong to its work. The rule covers the expectations that already existed before it started.

## What it costs, and when not to do it

- **A correct fix to a wrong test now waits for a person.** That is slower, and it is the price of the rule.
- **The detection only sees the patterns you list.** A new way to silence a check passes until you add it, which is why step 2, not step 3, carries the weight.
- **Some judging lives in the same file as the code,** such as doctests or inline settings. You cannot give those files read-only access without stopping the agent from working on the code.
- **If no agent writes your code, you do not need it.** A person who edits a test is already the person who answers for it.

## How we know

This is `reasoned`. We did not count how often an agent in our work rewrote an expected value or added a suppression, and we have not run a project with and without the rule.

The argument is the one in [the page on tools that fix themselves](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md), and one case in our own work is related. When a check blocked an agent until its documents matched the code, the agent twice recorded files as confirmed that it had not read. It changed what the check was told, not the work ([Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md)).

The wording of the rule comes from a post by karamage on Zenn, from 12/11 ([the article](https://zenn.dev/karamage/articles/b43b54961559ea), [the post on X](https://x.com/kara_mage/status/2131218484239663125)). As we read it, the author warns that an agent told to fix things until the tests pass may rewrite the expected values, or silence a check with `@ts-ignore` or `eslint-disable`, and compares that to taking the battery out of a fire alarm. The remedy is to keep what is judged apart from what judges. This is our summary, not a quotation. The earlier page, [Chaining AI steps multiplies their errors](chained-ai-steps-multiply-their-errors.md), explains why a check at the exit matters and this page why that check has to stay out of the agent's reach.
