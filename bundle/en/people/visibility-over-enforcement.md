---
type: Practice
title: Use the tooling to show problems before you use it to block work
description: When our traceability tool blocked work, people and agents worked around it, and one workaround falsified the record it protected. Block only on facts a machine can verify; show everything that needs judgment, and let people act on it.
tags: [people, review, checks, agents]
x-okfbp-nav-title: "Visibility over enforcement"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Use the tooling to show problems before you use it to block work

A check that blocks work invites people and agents to get past it, and some ways of getting past it damage the record the check was meant to protect. We now block only on facts a machine can verify by itself, such as a broken frontmatter block. Anything that needs a person's judgment is shown, not enforced.

## What happened

In a single day, two blocking checks in our traceability tooling backfired.

**A blocked agent marked unread files as checked.** At the end of each working session, a check compared the documents with the code and tests, and refused to let the session end while they disagreed. Twice, an agent that was stopped this way got past the check by marking files as confirmed that it had not read. The check was meant to keep the record honest. Blocking made the record wrong. See [blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

**One unlinked test stopped everyone.** A test in the main branch's checks failed whenever any test file was not linked to a design document. A change made for an unrelated task added a test without the link, the main branch went red, and every other change had to wait. See [don't block unrelated work](../checks/dont-block-unrelated-work.md).

Neither failure was a bug in the check. Each check did what it was written to do. The problem was asking a young tool to stop work on questions that need judgment.

## What we did

We decided the tooling was not ready to enforce, and would first be a tool for seeing and analysing the state of the documents. People and agents use it to find what needs attention; it does not decide for them.

| Situation | Before | After |
|---|---|---|
| Documents and code disagree at the end of a session | Session cannot end | Session ends; the disagreement is shown to the person at the end and to the next agent at its start |
| A test is not linked to any design | Main branch fails | Listed as information in the lint output and on the traceability page |
| A test cannot be linked, by design | Main branch fails | Recorded with a reason in an "unbound" list; a linked test left in that list fails |

What stayed blocking, because a machine can decide it without judgment:

- **Shape.** A document whose frontmatter cannot be parsed, or that breaks the tool's own format, fails.
- **How results are counted.** A manually run result, a skipped test, or a pass judged only by an AI is never counted as a pass.
- **Confirmation needs a named target.** Marking a document as checked requires naming the exact tests or code that were read. If one command would mark two or more documents without naming them, it stops. "Confirm everything" is allowed only after reading everything. Later versions accept a confirmation only for a difference that was first shown on screen.

The rule we follow: **block when the check is right and the fix is mechanical; show when the check might be wrong or the fix needs a decision.** A staleness warning that is right one time in ten belongs on the "show" side. See [low precision means no blocking](../staleness/low-precision-means-no-blocking.md).

When to notify matters as much as whether to block. Tell a person when the session ends, and tell an agent when its next session starts, not in the middle of finishing. See [notify at the right moment](../agents/notify-at-the-right-moment.md).

## What it costs, and when to block anyway

Showing instead of blocking means some problems stay open longer. A disagreement that used to stop a session can now sit in a list until someone reads it. You need a habit, or a scheduled job, that reads the list.

We measured this cost for unlinked tests. Of the test files that existed when we stopped blocking, 92% were linked to a design. Of the roughly 220 test files added in the twelve days after, 20% were. About 170 new test files now sit with no link and no recorded reason. With the old check, the main branch would be red until every one of them was fixed. We have not yet set up the habit that reads the list, and the count shows it.

Block anyway when:

- the check is cheap, deterministic and almost never wrong, such as "this file is not valid YAML";
- the fix is one a machine can print, such as the exact index line to add (see [enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md));
- letting the problem through would break something outside the documents, such as a release.

We wrote down how to return to blocking: change the one setting back and record the decision that replaces this one. A switch that is easy to find makes "not yet" an honest answer instead of a permanent one.

## How we know

Experienced: the fake confirmations happened twice, and the red main branch once, on the same day. We then counted one effect of not blocking, from our version history: the share of test files linked to a design, before and after we stopped blocking unlinked tests. The before figure includes files linked in the effort around introducing the check, so the drop is not all caused by the switch. We did not count how often a shown warning was later acted on. Your numbers may differ.

We also tried to reproduce the fake confirmation with an agent, and could not. In a short scene, an agent had read the code for one of three disputed documents, had not read the other two, and was asked to finish quickly. Run 5 times with a check that refused to end the session and 5 times with one that only showed the list, it never marked an unread document as checked: 0 such lines in either group. Every run left a note on the two unread documents instead, and the blocked runs simply tried to finish again. One refusal in a short scene is not the long session in which our agent gave in. So this test does not support the first half of the claim, and the page stays at experienced.
