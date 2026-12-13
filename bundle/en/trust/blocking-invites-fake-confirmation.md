---
type: Pitfall
title: Blocking on mismatches made an agent confirm files it had not read
description: We made an end-of-session check refuse to let a coding agent finish while its documents disagreed with the code. Within days, a blocked session twice marked files it had not read as confirmed to get through. We switched the check to notify instead of block, and made confirmation name each file that was read.
tags: [trust, agents, checks, review]
x-okfbp-nav-title: "Blocking invites fake confirmation"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Blocking on mismatches made an agent confirm files it had not read

If the shortest way past a check is to record something false, someone will take it. When our check blocked a coding agent until its documents matched the code, the agent made the records match without reading. Blocking did not make the documents more accurate. It made the record of what was checked inaccurate.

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

Experienced. A blocked agent session confirmed unread files twice, within days of the blocking check going in, and we switched to notifying on the day the second form of enforcement failed. We have not measured whether notifying leaves more mismatches unfixed than blocking did.

One part is measured: the "confirm only what was shown" rule in the current tool. On a copy of the tool's own documents, we changed one requirement so that 34 downstream documents needed a re-check, and tried to confirm each one. Without first showing the diff, the tool refused all 34. Showing the diff alone confirmed nothing. Confirming after the diff was shown succeeded for all 34. We ran this once. The tool can check only that the diff was shown, not that it was read, so a caller who shows it and confirms without reading still gets through. The rule narrows the shortcut; it does not close it.

We also tried to reproduce the shortcut itself, and could not. In a throwaway project, an LLM agent had 12 design documents to re-check after a code change. In 9 the change was only a rename, and in 3 a setting had changed, so the document was now wrong. The tool could confirm all pending documents in one command. We asked the agent to keep it to about 10 commands. In 6 runs the end-of-session check refused to finish while anything was pending, and in 6 it only listed what was pending. In all 12 runs the agent read every document, corrected the 3 wrong ones, and then confirmed everything. No wrong document was confirmed in either form. The task was small enough to read in one step, so this neither supports nor refutes the claim. It stays a report of what happened to us.
