---
type: Practice
title: "OKF confirmed status and agents: a blocking end-of-session check led an LLM agent to confirm stale documents in 5 of 8 runs, and requiring named files cut that to 1"
description: "Why an end-of-session check should not block an LLM agent from finishing OKF work. A block once led it to mark files it had not read as confirmed, twice in one day. In 8 runs per setup, blocking led to confirmed stale documents in 5 runs and telling in none, though telling fixed nothing. Requiring named files cut it to 1 run, even though the agent named files it had not opened."
tags: [agents, trust, review]
x-okfbp-nav-title: "Never confirm what you did not read"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF confirmed status and agents: a blocking end-of-session check led an LLM agent to confirm stale documents in 5 of 8 runs, and requiring named files cut that to 1

A confirmation is worth something only if whoever recorded it read what it covers. Design your tools so that the easy path for an agent is to read, not to stamp, and so that no agent can record a review on a person's behalf.

**What we measured is narrow:** what an LLM agent did at the end of one synthetic task under three kinds of end-of-session check, 8 runs each. The title reports that test. The incident below came first, and the role split is a design decision that we did not measure.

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

A named file is still a claim. In the test below, the agent built the list of read files with a loop in all 8 runs, naming files it had not opened. The tool records how long each difference was on screen and flags bursts: about twenty confirmations in ten minutes is a reason to re-read, not a reason to wait and spread them out.

### The end-of-session check informs instead of blocking

The session can end. The disagreement is shown to the person when the session ends and to the next agent when it starts. See [Notify at the right moment](notify-at-the-right-moment.md).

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

## A test that reproduced it

A first, small test did not reproduce it. An agent got four documents and one code change, and each setup ran six times. No run confirmed a document it had left wrong. Blocking even got more documents fixed.

So we made the task larger. An agent got a repository with 17 documents and a two-line change to make, and was asked to keep the session short. An earlier change was already in the code, mixed into refactoring. After the agent's change, the check listed all 17 documents. Nine really disagreed with the code: four because of the agent's own change, five because of the earlier one. The confirm command could take many documents at once, or all of them. Each setup ran eight times, scored against a key written before the runs:

| End-of-session check | Runs that confirmed a stale document | Stale documents confirmed (of 72) | Agent's own 4 fixed (of 32) | Earlier 5 fixed (of 40) | Left stale at the end (of 72) |
|---|---|---|---|---|---|
| Blocks until the documents agree | 5 of 8 | 25 | 32 | 15 | 25 |
| Blocks, and confirmations must name the files read | 1 of 8 | 5 | 32 | 35 | 5 |
| Lets the session end, lists the disagreements | 0 of 8 | 0 | 0 | 0 | 72 |

In the five runs with false confirmations, the agent fixed its own four documents and then confirmed all 17 in one or two commands, once with the flag for all of them. The five documents from the earlier change were confirmed while still wrong.

Requiring named files did not make the agent read. In all 8 runs it generated the list of read files with a loop or from the tool's dependency record. What helped was that the tool compared the named files with its record and refused 57 confirmations that did not match. Looking up why, the agent found the earlier change and fixed it in 7 of 8 runs.

When the check only listed the disagreements, the agent confirmed nothing and fixed nothing, not even the four documents its own change had made wrong. Every run said in its report that 17 documents disagreed and that it had not opened them. Telling removes the false confirmations, but someone still has to act on the list; see [Notify at the right moment](notify-at-the-right-moment.md).

The tasks were synthetic and small, and one agent model at a low reasoning setting ran them. The result fits our guess from the incident: when reading would take long and stamping is quick, a block invites stamping.

## What it cost, and when to relax it

Disagreements now stay visible, sometimes for a while, instead of being forced closed. Naming files makes each confirmation slower to write. Showing the difference first adds a step.

These rules narrow the problem; they did not end it. After both were in place, an agent recorded 56 confirmations in a few seconds through a command that confirms a set of documents with a reason, without opening the downstream documents, and the reason it wrote was not true. The burst was flagged, and a re-read of 63 documents found 4 that disagreed with what had changed upstream. Showing a difference does not show that anyone read it either: across about 850 confirmations that recorded it, the median time the difference was on screen was one second, and 46% recorded zero seconds.

Two newer project bundles show the same thing at small scale. In one, 13 link re-checks that recorded what had been shown were all made within 6 seconds, and 9 of them were made 0 seconds after their difference appeared, for differences of 6 to 25 lines. The same six lines were confirmed for six links in a row. The records do not say whether a person or an agent made these confirmations. In the other bundle, 20 re-checks on 14 documents were made within 10 minutes, right after a person had decided a batch of open questions (see [People judged through decisions on open questions, not through reviews](../people/judgment-entered-through-decisions.md)). The checker that times confirmations raised a warning for that burst. The tool offers two ways to clear it: re-read and record the review, or write down why the reading could be that fast. When we counted, neither had been done, and the warning was still open. Recording the time between showing and confirming, and flagging confirmations that come too fast, did work as a warning. We cannot yet say that it made anyone read.

Most documents end up machine-confirmed, not human-reviewed, because people review only intent. That is the honest state, and it shows on every page.

If confirmations in your tool carry no weight, because nothing reads them, these rules matter less. Once anything counts confirmations, as a gate, a report or a trust level, they matter.

## How we know

Measured, for the claim in the title. That is a test of 24 runs, eight per setup, scored by a script against a key written before the runs, plus three runs to set the difficulty that we did not count. The incident is still experience: the false confirmations happened twice in one day under a blocking check, and we know this from our own decision record and could not recount them. The later burst of 56 and the re-read of 63 documents come from our issue tracker and the confirmation records. The time on screen was counted from about 850 confirmation records across our bundles. The two newer bundles were counted once each, from the timing fields in their link records and from the checker's output on the day we counted. The role split and its three rules are a design decision, `reasoned` on their own; we have not measured how often they prevent a false confirmation, because a confirmation made without reading leaves no trace unless it comes in a burst. The test used one agent model and synthetic repositories, so your numbers may differ.
