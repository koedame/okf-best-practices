---
type: Pitfall
title: "OKF parallel agents: when two tasks changed one coarse document within an hour, 3 in 4 rewrote the same fingerprint"
description: "What goes wrong when several agents work in parallel on one OKF bundle: a fingerprint stored in frontmatter becomes shared state. On our coarse design documents, when a different task changed the same document within an hour, both changes rewrote the same fingerprint entry in 3 of 4 cases, and replaying them from one base gave a conflict in 84%. Keep recheck fingerprints off coarse documents, and make the checker catch duplicate file numbers."
tags: [agents, concurrency, fingerprints]
x-okfbp-nav-title: "Parallel agents, one bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF parallel agents: when two tasks changed one coarse document within an hour, 3 in 4 rewrote the same fingerprint

Anything a tool writes into frontmatter on every change becomes contested when several writers change the same documents in parallel. Decide which documents carry such state before you run agents in parallel.

**What we measured** is that contention on one set of coarse documents, by replaying our own history. The numbering collisions below happened to us and we counted them, but we did not measure how often they would occur elsewhere.

## What happened

Our setup has several writers at once: agents working through queued tasks, and an interactive session with a person. They can touch the same files at the same time, and their changes meet on the main branch.

Our traceability tool stores fingerprints in each document's frontmatter: what the document last saw of the code it describes. When the code changes, the tool reports drift, and recording a recheck rewrites the fingerprint.

One plan was to cover the whole repository with coarse architecture documents, one per directory, each with recheck fingerprints. We expected that every concurrent change would then raise drift on a shared document, and that parallel agents would each try to rewrite the same frontmatter fingerprint to clear it. We rejected the plan for that reason.

We did not avoid the problem everywhere. Our system-level design documents are coarse too: each describes several code and configuration files, records their fingerprints, and asks for a recheck when they change. On those documents the contention we expected did happen. Over about two weeks, 59% of the changes to them rewrote only fingerprints. Most commits that touched them (64%) touched three or more at once, because one edit to a shared file moves the fingerprints of every document that describes it. And 26 of every 100 changes to one of these documents came within an hour of a change to the same document from a different task. For module overviews, measured the same way, the figure was about 2 in 100, and for decision records about 1.

## What a replay of our history showed

Later we replayed those meetings over a longer period, about 1,400 changes to 16 coarse design documents. We took each pair of consecutive changes to one document, made by different tasks less than an hour apart. We applied the second change to the version before the first, as if both tasks had started from the same base.

| | Coarse design documents | Module overviews | Decision records (no fingerprints) |
|---|---|---|---|
| Pairs less than an hour apart | about 360 (25% of changes) | 23 (3%) | 43 (8%) |
| Both changes rewrote the same fingerprint entry | 75% | 11 of 23 | none |
| Replaying from one base gave a conflict | 84% | 11 of 23 | 38 of 43 |
| The conflict was in fingerprint lines only | 72% of pairs | 5 of 23 | none |

The median gap within a coarse-document pair was about 20 minutes. One shared file moves the fingerprints of every document that describes it, so two unrelated tasks rewrite the same entry. With a 24-hour window instead of one hour, the coarse documents gave about 900 pairs, and 79% rewrote the same entry. The decision records conflicted in their body text, and most of those pairs were on one long record.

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

If only one writer changes these documents at a time, the fingerprint contention disappears. Separate working copies do not remove it; they move it to the moment changes meet. The replay above is that case, and most pairs still conflicted. That is why our merge step checks fingerprints again after rebasing. The numbering collision appears whenever two branches pick numbers independently.

## How we know

Measured, for the claim in the title. We replayed about 360 pairs of changes from our own history on one set of 16 coarse documents, and counted how many rewrote the same fingerprint entry and how many would have conflicted. The replay is a counterfactual: our history shows changes after they were resolved, so it cannot show whether the second task actually saw the first, or how many conflicts happened at rebase time. The module overviews give only 23 pairs, too few for a rate. We did not run the rejected plan, so we cannot say how much worse it would have been, and we did not count overwrites inside one shared checkout.

Experienced, not measured: the numbering collision appeared three times in our decision records, and the main branch once stayed red for 2 hours 39 minutes. The first count of the contention covered about 240 commits over about two weeks, with the shares in "What happened". The "within an hour of another task" figure there measures how often writers met on the same document; the replay measures what they did when they met.

Later we also counted whose change each fingerprint update followed, over about 1,200 updates on the coarse documents in about three and a half weeks. 57% were made in the same commit as the code change, and 30% by the same task right after. 9%, about 110, rewrote a fingerprint for code that a different task had changed, a median of about 12 hours later. On module overviews, where drift only informs, 42% of about 510 updates did that, usually more than half a day later. So the blocking documents keep each task cleaning up its own drift, and the informing ones leave it for whoever passes next. Your numbers may differ with another tool, another bundle or another way of splitting work.
