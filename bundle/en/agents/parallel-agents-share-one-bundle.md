---
type: Pitfall
title: Parallel agents in one working copy fight over the same fingerprints
description: When several agents work in the same checkout, a fingerprint stored in frontmatter becomes shared state that each concurrent change rewrites. On our coarse design documents, 59% of changes rewrote only fingerprints. Keep recheck fingerprints off coarse documents, and make the checker catch duplicate file numbers, which parallel writers did create.
tags: [agents, concurrency, fingerprints]
x-okfbp-nav-title: "Parallel agents, one bundle"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Parallel agents in one working copy fight over the same fingerprints

Anything a tool writes into frontmatter on every change becomes contested when several writers share one working copy. Decide which documents carry such state before you run agents in parallel.

## What happened

Our setup has several writers at once in the same checkout: agents working through queued tasks, and an interactive session with a person. They can touch the same files and the same version-control index at the same time.

Our traceability tool stores fingerprints in each document's frontmatter: what the document last saw of the code it describes. When the code changes, the tool reports drift, and recording a recheck rewrites the fingerprint.

One plan was to cover the whole repository with coarse architecture documents, one per directory, each with recheck fingerprints. We expected that every concurrent change would then raise drift on a shared document, and that parallel agents would each try to rewrite the same frontmatter fingerprint to clear it. We rejected the plan for that reason.

We did not avoid the problem everywhere. Our system-level design documents are coarse too: each describes several code and configuration files, records their fingerprints, and asks for a recheck when they change. On those documents the contention we expected did happen. Over about two weeks, 59% of the changes to them rewrote only fingerprints. Most commits that touched them (64%) touched three or more at once, because one edit to a shared file moves the fingerprints of every document that describes it. And 26 of every 100 changes to one of these documents came within an hour of a change to the same document from a different task. For module overviews, measured the same way, the figure was about 2 in 100, and for decision records about 1.

A second, related problem did happen. Our decision records and design documents have numbered file names. Parallel tasks picked the next number by listing the directory in their own working state, so two tasks with different titles took the same number. Two of our decision records shared a number three times. Twice the pair was fixed within a day; once it stayed for about six months, until the check below was added.

## What we did

We split coverage by how much shared state each document carries:

```text
src/                      covered by module overviews: one per feature area,
                          drift is informational, no recheck asked
src/billing/              detailed design documents only where change is happening,
                          drift asks for a recheck
```

Module overviews still describe every area, but a change to the code does not ask anyone to rewrite their fingerprint. Detailed documents, which do ask, exist only where work is active, so fewer writers meet on the same file. See [Coarse documents get informational drift notices, not warnings](../staleness/coarse-documents-coarse-alerts.md) and [Start where change happens](../adopt/start-where-change-happens.md).

Recorded fingerprints depend on the exact bytes of the file. When a change is rebased onto the main branch, the bytes can shift, so our merge step checks fingerprints again after rebasing.

For the numbering collisions, the checker fails when two pages share a number in their file names, and prints every colliding name on one line:

```text
duplicate number 0042: decisions/0042-queue-retries.md, decisions/0042-cache-keys.md
```

Listing every name means the check fires whichever file changes next. It also runs after rebasing, which is when two parallel branches first meet. Our traceability tool reports the same problem for its own IDs, and the later document is renumbered. See [Parallel writers collide on numbers](../links/parallel-writers-collide-on-numbers.md).

## What it cost, and when not to worry

Most code is covered only by coarse documents, so drift there is not reported at the moment it happens. That is a deliberate trade.

A missed recheck costs time. Once, two changes landed without re-recording the fingerprints they affected, and the main branch stayed red for 2 hours 39 minutes until the recheck caught up. The check after rebasing was added after that.

Renumbering after a collision changes a file name, and any link to the old name must change in the same commit.

If only one writer works in a checkout at a time, or each agent works in its own working copy and changes meet only at merge, the fingerprint contention mostly disappears. The numbering collision does not: it appears whenever two branches pick numbers independently.

## How we know

Experienced. Both problems happened to us, and we counted them in our version history. The numbering collision appeared three times in our decision records. The fingerprint contention appeared on our system-level design documents, which carry the fingerprints the rejected plan would have spread everywhere: about 240 commits over about two weeks, with the shares above. We did not run the rejected plan, so we cannot say how much worse it would have been. Our history shows changes after they were resolved, so we could not count merge conflicts themselves; the "within an hour of another task" figure measures how often writers met on the same document, not how often they collided.

Later we also counted whose change each fingerprint update followed, over about 1,200 updates on the coarse documents in about three and a half weeks. 57% were made in the same commit as the code change, and 30% by the same task right after. 9%, about 110, rewrote a fingerprint for code that a different task had changed, a median of about 12 hours later. On module overviews, where drift only informs, 42% of about 510 updates did that, usually more than half a day later. So the blocking documents keep each task cleaning up its own drift, and the informing ones leave it for whoever passes next. Your numbers may differ.
