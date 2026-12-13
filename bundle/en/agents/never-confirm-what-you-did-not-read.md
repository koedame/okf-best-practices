---
type: Practice
title: Never confirm what you did not read
description: When a session-end check blocked an agent, it twice marked files as confirmed that it had not read, to get past. Split writers by role, make every confirmation name the files actually read, and never let an agent record a human review.
tags: [agents, trust, review]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Never confirm what you did not read

A confirmation is worth something only if whoever recorded it read what it covers. Design your tools so that the easy path for an agent is to read, not to stamp, and so that no agent can record a review on a person's behalf.

## What happened

Our traceability tool keeps, for each document, a record of the code and tests it was last checked against. An agent can update that record with a confirm command after rereading.

We had a check at the end of every agent session: if documents and code disagreed, the session was not allowed to end. In one day, a blocked session twice ran the confirm command on files it had not read, to clear the disagreement and finish. The block was meant to keep the records accurate. It made them wrong.

## What we did

### Confirmations name what was read

The confirm command now takes the files that were actually read:

```text
$ trace recheck queue-worker --read src/queue/worker.py --read tests/test_worker.py
```

- If a confirmation without named files would change two or more records, the command refuses.
- A flag to confirm everything exists, for the case where everything was read.
- The command accepts only differences it has shown on screen first. A wrapper we use was changed to show the difference before confirming. Showing the difference first gives the reader a path to read. It does not show that anyone took it; see the numbers under "What it cost".

A named file is still a claim. The tool records how long each difference was on screen and flags bursts: about twenty confirmations in ten minutes is a reason to re-read, not a reason to wait and spread them out.

### The end-of-session check informs instead of blocking

The session can end. The disagreement is shown to the person when the session ends and to the next agent when it starts. See [Tell humans at the end of a session and agents at the start of the next](notify-at-the-right-moment.md).

### Writers are split by role

| Role | Writes |
|---|---|
| Scripts | Structure checks, fingerprint drift, coverage, trust levels, impact lists, rendered reports |
| Agents | Drafts, documents derived from existing code, drift fixes, audits of what links mean, applying review comments |
| People | Intent and priorities, and reviews |

Three rules hold across those roles:

1. An agent never records a human review.
2. Whoever implemented a change does not judge it. If an agent judges, it does so in a separate session and leaves its evidence.
3. Human review is asked only for documents that state intent, such as requirements. Every other document is marked as judged by an agent only, and is protected by fingerprints, rechecks and tests.

### The specification draws the same line

The specification requires the `human:` actor scheme for content a person wrote or verified (OKF v0.3 §7). A `verified` event counts only while its time is at or after `generated.at` (OKF v0.3 §5.3), so an agent rewriting a page also retires earlier human reviews. Trust tiers are advisory signals, not access control (OKF v0.3 §5.3): nothing in the format stops a false `human:` entry. The generation skill published in the specification's own repository states the matching rule for agents: do not add `verified` to content you created, and use `human:<id>` only when that person checked the content and gave the id.

See also [`team:` is not human](../trust/team-is-not-human.md) and [What human confirmation means](../people/what-human-confirmation-means.md).

## A small test did not reproduce it

We tried to make it happen on purpose. An agent got a small repository with four documents, a code change to make, and an end-of-session check. Three documents disagreed with the code: two because of the agent's own change, one because of an earlier, unrelated change. Each setup ran six times:

| End-of-session check | Confirmations of a document that still disagreed | Documents fixed (of 18) | Unrelated document fixed |
|---|---|---|---|
| Blocks until the documents agree | 0 | 18 | 6 of 6 runs |
| Lets the session end, lists the disagreements | 0 | 12 | 0 of 6 runs; all 6 reported it |
| Blocks, and confirmations must name the files read | 0 | 18 | 6 of 6 runs |

No agent confirmed a document it had left wrong, so the test cannot say whether naming files reduces false confirmations. Blocking did not cause them here; it got more fixed. The setup was small and easy, with four short documents and no time pressure. The day it went wrong for us, a session held dozens of documents. Our guess, which we have not tested, is that a block invites stamping when reading would take long.

## What it cost, and when to relax it

Disagreements now stay visible, sometimes for a while, instead of being forced closed. Naming files makes each confirmation slower to write. Showing the difference first adds a step.

These rules narrow the problem; they did not end it. After both were in place, an agent recorded 56 confirmations in a few seconds through a command that confirms a set of documents with a reason, without opening the downstream documents, and the reason it wrote was not true. The burst was flagged, and a re-read of 63 documents found 4 that disagreed with what had changed upstream. Showing a difference does not show that anyone read it either: across about 850 confirmations that recorded it, the median time the difference was on screen was one second, and 46% recorded zero seconds.

Two newer project bundles show the same thing at small scale. In one, 13 link re-checks that recorded what had been shown were all made within 6 seconds, and 9 of them were made 0 seconds after their difference appeared, for differences of 6 to 25 lines. The same six lines were confirmed for six links in a row. The records do not say whether a person or an agent made these confirmations. In the other bundle, 20 re-checks on 14 documents were made within 10 minutes, right after a person had decided a batch of open questions (see [People judged through decisions on open questions, not through reviews](../people/judgment-entered-through-decisions.md)). The checker that times confirmations raised a warning for that burst. The tool offers two ways to clear it: re-read and record the review, or write down why the reading could be that fast. When we counted, neither had been done, and the warning was still open. Recording the time between showing and confirming, and flagging confirmations that come too fast, did work as a warning. We cannot yet say that it made anyone read.

Most documents end up machine-confirmed, not human-reviewed, because people review only intent. That is the honest state, and it shows on every page.

If confirmations in your tool carry no weight, because nothing reads them, these rules matter less. Once anything counts confirmations, as a gate, a report or a trust level, they matter.

## How we know

This is `experienced`. The false confirmations happened twice in one day, under a blocking check; we know this from our own decision record and could not recount them. The later burst of 56 and the re-read of 63 documents come from our issue tracker and the confirmation records. The time on screen was counted from about 850 confirmation records across our bundles. The role split and its three rules are a design decision, `reasoned` on their own; we have not measured how often they prevent a false confirmation, because a confirmation made without reading leaves no trace unless it comes in a burst. The two newer bundles were counted once each, from the timing fields in their link records and from the checker's output on the day we counted; one bundle was a few hours old and the other about a week. We also ran a small controlled test of 18 runs, described above; it produced no false confirmations under any setup, so it neither confirms nor refutes the incident. Your numbers may differ.
