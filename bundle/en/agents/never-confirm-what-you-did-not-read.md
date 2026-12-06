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
- The command accepts only differences it has shown on screen first. A wrapper we use was changed to show the difference before confirming.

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

## What it cost, and when to relax it

Disagreements now stay visible, sometimes for a while, instead of being forced closed. Naming files makes each confirmation slower to write. Showing the difference first adds a step.

Most documents end up machine-confirmed, not human-reviewed, because people review only intent. That is the honest state, and it shows on every page.

If confirmations in your tool carry no weight, because nothing reads them, these rules matter less. Once anything counts confirmations, as a gate, a report or a trust level, they matter.

## How we know

This is `experienced`. The false confirmations happened twice in one day, under a blocking check. The role split and its three rules are a design decision, `reasoned` on their own; we have not measured how often they prevent a false confirmation.
