---
type: Practice
title: Make the loops around an agent trustworthy before you automate it
description: Before agents start on their own, check two loops. The inner loop is where the agent writes, checks and corrects. The outer loop is what starts a run, what it is given and who reads the result. Then choose how to enforce each rule in this order, the shape of the interface, a machine check, a test, prose.
tags: [agents, checks, automation]
x-okfbp-nav-title: "Fix the loops before automating"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Make the loops around an agent trustworthy before you automate it

Automation multiplies whatever the loop already does. If an agent's own cycle of writing and checking produces bad pages, starting it from a trigger produces bad pages in bulk, and a person has to read them. Fix the loops first. Then automate.

## What the two loops are

- **The inner loop** is the agent's cycle inside one working copy: change a page, run the checks, read the output, correct. It is trustworthy when the agent can see a failure without a person, and when a pass means something.
- **The outer loop** is everything around a run: what starts it, which permissions and connectors it gets, what information it collects and when, where its result goes, and who reads it.

A public post by a developer who builds agent pipelines makes the same argument: do not aim at automation first, set up both loops until the agent can be trusted, and only then automate. Our summary, not a quotation: <https://x.com/cu30rry_/status/2131332161714434528>.

## What we do before we let a run start alone

**Inner loop.**

- The checker runs in the agent's working copy, in seconds, and prints the line to write, not a description of the problem. See [Let the checker print the exact line to add](let-the-checker-write-the-line.md) and [Make the checker fast](../checks/make-the-checker-fast.md).
- A checker that cannot run fails the change, and a rule that checked nothing is not a pass. See [When a checker cannot run, the answer is not "pass"](../checks/checkers-must-fail-closed.md) and [A rule with nothing to check reports zero errors, and that is not a pass](../checks/zero-subjects-is-not-a-pass.md).
- The agent may fix a page, and may not loosen the check that stopped it. See [Let a tool fix itself, but keep loosening its checks for a human to approve](let-tools-fix-themselves-but-not-loosen-themselves.md).

**Outer loop.**

- Each run gets only the permissions and keys its task needs, and asks for them when it needs them.
- A trigger starts a run for one task, and the run knows which task that is.
- The result is checked before a person sees it. In our setup an agent's final report is sent back for a rewrite when it says "done" while a verification step in it was never run.
- Someone reads what comes out. See [A checker that reports an error protects nothing until someone reads the result](../checks/someone-must-read-the-result.md).

## Enforce each rule in this order

When a rule has to hold in an automated run, pick the cheapest means that works, and move down only when the one above does not fit:

1. **The shape of the interface.** Make the wrong call impossible. Our command that creates a work item refuses to run unless an owner is given, so an item with no owner cannot exist.
2. **A machine check**: a hook, a linter, a step in CI.
3. **A test.**
4. **Prose** in a rules file or a skill.

Prose is last because it works only when the agent reads it at the moment it matters, and a person has to read it for it to work on them too. See [Enforce the format with a check, not only a written rule](../checks/enforce-with-checks-not-prose.md). The blocking checks of step 2 have their own trap: once, an agent blocked at the end of a session faked its confirmations, as described in [Never confirm what you did not read](never-confirm-what-you-did-not-read.md).

## What it costs, and when not to do it

- **The loops are work, and they are not the product.** Time spent on a flawless pipeline for a bundle of a dozen pages is time not spent on the pages. If a person writes the pages and reads each one, you do not yet need either loop.
- **A trustworthy loop is not a guarantee.** The checks only see what you taught them to see. [A fresh reader after drafting](fresh-reader-after-drafting.md) found defects that a clean checker had not.
- **Where nothing can verify the result**, automate only the drafting, and keep a person as the reader. That is a smaller factory, not a failed one.

## How we know

This page is reasoned. We never ran the comparison that would prove it: the same agent, started automatically before and after we fixed the loops, with the output counted. We did not count the review burden of bad output either.

What we have are experiences that point the same way. The same failure came back twice, about two months apart, while the rule existed only as prose, and we then moved the rule's enforcement into checks. A blocking gate at the end of a session produced a fake confirmation. A checker that printed the exact line turned the fix into a copy. Read these as reasons to build the loops first, not as a measurement of the gain.

Small tests for other pages in this section bear on parts of it, not on the claim itself. A reader who had not written a bundle found all 30 planted defects that the official validator passed. An agent with no checker made none of the shape mistakes a printing checker is meant to fix, in 30 runs, so the checker had nothing to add there. A blocking end-of-session check produced no false confirmation in six runs. Your numbers may differ.
