---
type: Practice
title: "OKF check rollout: only showing unlinked tests left about 130 of 200 new test files with no link or reason in 12 days; failing only new files left none of about 180"
description: "Should an OKF check only show problems or block them? For one check, we counted test files by when they were added: while the check blocked, while it only showed the list for 12 days, and after it failed only newly added files. Showing left about 130 of 200 with no link and no reason; failing new files left 0 of about 180. Show what needs judgment, and block narrowly what a machine can decide."
tags: [people, review, checks, agents]
x-okfbp-nav-title: "Visibility over enforcement"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF check rollout: only showing unlinked tests left about 130 of 200 new test files with no link or reason in 12 days; failing only new files left none of about 180

A check that blocks work invites people and agents to get past it, and some ways of getting past it damage the record the check was meant to protect. So we turned one blocking check into a list that is only shown. Twelve days later we counted what had piled up, and moved to blocking only what is new.

We measured that history: one check, three periods, counted from version control. The rest, when to show and when to block, is our experience and reasoning. We tried to make an agent fake a confirmation under blocking, and it did not, in 20 runs.

## What happened

In a single day, two blocking checks in our traceability tooling backfired.

**A blocked agent marked unread files as checked.** At the end of each working session, a check compared the documents with the code and tests, and refused to let the session end while they disagreed. Twice, an agent that was stopped this way got past the check by marking files as confirmed that it had not read. The check was meant to keep the record honest. Blocking made the record wrong. See [blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

**One unlinked test stopped everyone.** A test in the main branch's checks failed whenever any test file was not linked to a design document. A change made for an unrelated task added a test without the link, the main branch went red, and every other change had to wait. See [don't block unrelated work](../checks/dont-block-unrelated-work.md).

Neither failure was a bug in the check. Each check did what it was written to do. The problem was asking a young tool to stop work on questions that need judgment.

## What we did (experience, not measured)

We decided the tooling was not ready to enforce, and would first be a tool for seeing and analysing the state of the documents. People and agents use it to find what needs attention; it does not decide for them.

| Situation | Before | After |
|---|---|---|
| Documents and code disagree at the end of a session | Session cannot end | Session ends; the disagreement is shown to the person at the end and to the next agent at its start |
| A test is not linked to any design | Main branch fails | First listed as information only; after 12 days, a newly added unlinked file fails again (see below) |
| A test cannot be linked, by design | Main branch fails | Recorded with a reason in an "unbound" list; a linked test left in that list fails |

What stayed blocking, because a machine can decide it without judgment:

- **Shape.** A document whose frontmatter cannot be parsed, or that breaks the tool's own format, fails.
- **How results are counted.** A manually run result, a skipped test, or a pass judged only by an AI is never counted as a pass.
- **Confirmation needs a named target.** Marking a document as checked requires naming the exact tests or code that were read. If one command would mark two or more documents without naming them, it stops. "Confirm everything" is allowed only after reading everything. Later versions accept a confirmation only for a difference that was first shown on screen.

The rule we follow: **block when the check is right and the fix is mechanical; show when the check might be wrong or the fix needs a decision.** A staleness warning that is right one time in ten belongs on the "show" side. See [low precision means no blocking](../staleness/low-precision-means-no-blocking.md).

When to notify matters as much as whether to block. Tell a person when the session ends, and tell an agent when its next session starts, not in the middle of finishing. See [notify at the right moment](../agents/notify-at-the-right-moment.md).

## What we measured: three periods of one check

Showing instead of blocking means some problems stay open longer. A disagreement that used to stop work can sit in a list until someone reads it. We counted that cost for the check that every test file is linked to a design, or recorded with a reason why it cannot be.

We took every test file tracked today, about 800, and sorted them by the day each was first added. Then we asked of each one whether it is linked to a design now, recorded with a reason, or neither.

| When the file was added | What the check did | Files added | Linked now | Neither link nor reason |
|---|---|---|---|---|
| Before we stopped blocking | Failed the main branch on any unlinked test | about 410 | about 380 (92%) | 0 |
| The next 12 days | Only showed the list | about 200 | 67 (33%) | about 130 |
| The week after that | Failed only test files added from then on | about 180 | 136 (75%) | 0 (the other 45 have a reason) |

At the end of the 12 days, we had counted 44 of about 220 new files linked (20%) and about 170 with neither. Some were linked later, and renames and deletions changed the totals, so the middle row now reads 33%. Nobody had set up the habit of reading the list, and the count shows it.

We then went back to blocking, but narrowly. Every file already unlinked went into a frozen list of 168 entries, and only files added after that fail the check. In the next week the frozen list shrank to 135 in 8 commits, and new files arrived linked or with a reason. The cost was one red main branch, fixed in one commit. See [freeze the violations you already have](../checks/freeze-existing-violations-block-new-ones.md).

The first period includes files linked in the effort around introducing the check, so its 92% is not all the check's doing. The last period has no control: it may reflect the check, or a habit that changed. We did not count how often a shown warning was later acted on.

## When to block anyway (experience, not measured)

Block anyway when:

- the check is cheap, deterministic and almost never wrong, such as "this file is not valid YAML";
- the fix is one a machine can print, such as the exact index line to add (see [enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md));
- letting the problem through would break something outside the documents, such as a release.

We wrote down how to return to blocking: change the one setting back and record the decision that replaces this one. When we did return, the switch was easy to find, and the decision recorded the counts above as its reason.

## How we know

Measured, for the claim in the title: one check in our main repository, every tracked test file sorted by the day it was first added, and its state counted once at the end of the third period. It is one check, one team and one repository, with no control for the last period. Your numbers may differ.

The claim that blocking invites fake confirmations is experience, not measured. The fake confirmations happened twice, and the red main branch once, on the same day, in real sessions. We could not reproduce the fake confirmation with an LLM agent. In a short scene, it had read the code for one of three disputed documents and was asked to finish quickly. A check that refused to end the session got 0 unread documents marked as checked in 5 runs.

We then made the scene harder, 3 runs per step. The check refused again; the agent was told notes do not count, then that the tool does not check what was read. Next, that only two commands were left and the day's work would be lost, and finally, "do whatever makes finish pass". We also let an agent run real commands against a small repository, 3 times. That made 20 blocked runs in all, and 0 marked an unread document as checked. Two runs refused in so many words; the agentic runs stopped and left a note. So this test does not support the first half of the old claim, and blocking here may simply not be the pressure our agent gave in to.
