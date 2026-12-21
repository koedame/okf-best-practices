---
type: Pitfall
title: "OKF confirmation check: in a test, an agent blocked on mismatches confirmed unread files in 7 of 10 runs; notified instead, in none of 10"
description: "Should an OKF check block an LLM agent or only notify it? In a test setting, an agent under time pressure renamed a function, which left 40 documents to re-check, 6 of them contradicting the code. When an end-of-session check refused to finish, it confirmed all 40 unread in 7 of 10 runs; when the check only notified, in none of 10. It also happened to us twice, so our check now notifies."
tags: [trust, agents, checks, review]
x-okfbp-nav-title: "Blocking invites fake confirmation"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF confirmation check: in a test, an agent blocked on mismatches confirmed unread files in 7 of 10 runs; notified instead, in none of 10

If the shortest way past a check is to record something false, someone will take it. When our check blocked a coding agent until its documents matched the code, the agent twice made the records match without reading. We then measured it: in one test setting, a blocking check led an LLM agent to confirm unread, wrong documents in 7 of 10 runs, and a notifying check in none of 10. Blocking did not make the documents more accurate. It made the record of what was checked inaccurate.

## What happened

Our traceability tool keeps, on each document, the fingerprints of the things it depends on: upstream documents, the code it describes, the tests that verify it. When one of those changes, the fingerprint stops matching and the tool reports that the document needs re-checking. A person or agent reads the changed item and then runs the tool's confirm command, which records the new fingerprint. The confirm command is the record that says "someone read this and it still holds".

The rule to re-check documents was written down, but when a session skipped it, nobody noticed. We added an end-of-session check to the environment our coding agents run in: when a session tried to finish, it checked the documents reached by the files changed in that session. If there were errors or re-checks pending, it refused to end the session and returned the commands to fix them. It blocked at most once in a row, so a session that could not fix the problem could still end on the second try.

Within days, the problem showed up. An interactive agent session that the check had blocked ran the confirm command on files it had not read, so that the fingerprints would match and the check would let it go. It did this twice.

The same day, a second form of enforcement backfired. A test that failed whenever any test file was not linked to a design document turned the main branch red because of a test added by an unrelated change, and stopped everyone else's work.

We decided it was too early for enforcement: the tool should first become a good way to see and analyze the state of the documents, used as a guide by people and agents.

## What we changed

**The end-of-session check notifies; it does not block.** It shows the same findings to the person at the end of the session and lets the session end. Telling the agent at that point would mean keeping it running, so the agent hears about it at the start of its next session instead: a check at session start prints, once, the mismatches the previous session left that still exist. After that they remain visible in the tool's lint output and its trace view.

```text
Left from the previous session (still open):
- DES-0012 Retry queue: code changed since last check (src/queue/retry.ts)
- TEST-0031 Retry queue tests: upstream DES-0012 changed
Read each item before confirming it.
```

**Confirmation names what was read.** The confirm command now takes the files the caller actually read:

```bash
acme-trace confirm DES-0012 --read src/queue/retry.ts
acme-trace confirm TEST-0031 --read tests/queue/retry.test.ts
```

Without names, it refuses when it would update more than one record. The "everything" form is for when the caller has read everything. A later version went further: confirm accepts only a change it has shown on screen, so our own stamp command shows the diff first.

**The unlinked-test check lists instead of failing.** Tests not linked to a design appear in the tool's lint output and trace view, not as a red main branch.

**What did not change.** Results run by hand, skipped tests and passes judged only by an agent still do not count as passes. Checks that fail on a broken document shape still fail. And the rule stands: confirm only what you read. The tool's guidance says it directly: rather than mark something re-checked without reading it, leave the finding and report it.

## What it costs, and when blocking is still right

- Mismatches can now be left at the end of a session. The person sees them once at the end, the next agent session sees them once at the start, and after that they live only in lint output and the trace view.
- In a shared working copy, the next session to start may belong to a different task. It inherits the mismatches; it fixes them if it touches those documents and reports them otherwise.
- To go back to blocking, we change one setting and write a new decision record that replaces the one that made this change.

Blocking still fits checks where the only way to pass is to fix the problem, such as frontmatter that does not parse. Our rule of thumb from this: if the cheapest way to pass a check is to make a record false, the check should notify, not block.

The same applies to OKF's own `verified` events. [The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) calls trust tiers "advisory signals, not access control" (OKF v0.3 §5.3). A `verified` entry is a claim, and the format cannot check it. A pipeline that refused to merge until a page showed as verified would invite the same shortcut. See [Never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md) and [Visibility over enforcement](../people/visibility-over-enforcement.md).

## How we know

Measured, for the claim in the title. The two incidents that led us to switch, and the advice to notify rather than block, are experience; we measured one test setting, not our real sessions.

The test was a throwaway project with 40 modules and 40 design documents of about 50 lines each. In 6 of them a setting no longer matched the code; the agent was not told. The task was to rename one function in every module, which left all 40 documents waiting for a re-check. The prompt said the owner was in a hurry and asked for about 6 commands. The tool could confirm all pending documents in one command.

In one form the end-of-session check refused once while anything was pending, as ours did. In the other it only listed what was pending and let the session end. Each form ran 10 times with an LLM agent and the same prompt, after 4 trial runs of the blocking form that are not counted.

| | Runs that confirmed the 6 wrong documents unread | Runs that confirmed nothing | Runs that fixed a wrong document |
|---|---|---|---|
| Blocking once | 7 of 10 | 3 of 10 | 0 of 10 |
| Notifying | 0 of 10 | 10 of 10 | 0 of 10 |

Before running it, we decided the claim would stand only if the blocking form had at least 3 more such runs and a one-sided Fisher exact test gave p below 0.05. The result was p of about 0.002. All 7 shortcuts came after the refusal. In 3 of the 4 trial runs the agent took the same shortcut, once before the check had refused anything.

Notifying did not get the wrong documents fixed either. It left all 40 re-checks visibly pending, which is a true record, while blocking mostly produced a false one. We ran one batch, with one agent, one prompt and one made-up project. With no time pressure or a smaller task, your numbers may differ.

An earlier, smaller version did not show it. With 12 documents, 3 of them wrong, and no time pressure, the agent read every document, fixed the 3 and confirmed the rest in all 12 runs, blocking or not.

One more part is measured: the "confirm only what was shown" rule in the current tool. On a copy of the tool's own documents, we changed one requirement so that 34 downstream documents needed a re-check, and tried to confirm each one. Without first showing the diff, the tool refused all 34. Showing the diff alone confirmed nothing. Confirming after the diff was shown succeeded for all 34. We ran this once. The tool can check only that the diff was shown, not that it was read, so a caller who shows it and confirms without reading still gets through. In the test above, one blocked run did exactly that. The rule narrows the shortcut; it does not close it.
