---
type: Pitfall
title: "OKF sequence numbers: parallel writers give two files the same sequence number"
description: "Why numbered OKF files collide when several writers add records at once: each lists the directory and takes the next free number, so two records end up with the same number under different file names, and no OKF validator notices. Make your own checker fail on duplicate numbers and name every file involved."
tags: [links, naming, agents, checks]
x-okfbp-nav-title: "Parallel writers collide on numbers"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF sequence numbers: parallel writers give two files the same sequence number

Numbered file names such as `0031-cache-policy.md` are a convention of yours, not of OKF. When several writers pick numbers at the same time, two files get the same number, and nothing in the format notices.

## What happened

Our decision records are named `NNNN-short-title.md` and are cited by number in other pages, in commit messages and in conversation. Several writers add records at once: people, and coding agents working on separate tasks in parallel. Each writer listed the directory in its own working copy, took the highest number, and added one.

Two writers working at the same time saw the same highest number. Because their titles differed, their files had different names, so neither branch conflicted with the other when it was merged. We found two records with the same number sitting side by side.

When we later walked the whole history of the main branch, the same thing had happened four times, covering nine numbers:

| Where | Numbers | How long it stayed |
|---|---|---|
| Decision records, early on | 1 | about 10 hours |
| Decision records, two changes landing together | 1 | renumbered by the second writer within seconds |
| Decision records | 1 | about six and a half months, until the check below found it |
| Traceability documents, one bulk move | 6 at once | renumbered about a minute later |

The long-lived one is the case that matters: nothing reported it for months, until a check looked for it.

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) has no reason to object. A concept's ID is its path in the bundle without `.md` (OKF v0.3 §2), and two different file names are two different, valid concepts. The collision exists only in our convention, which is the one people use when they write "see decision 31".

Our traceability tool, which gives documents IDs such as `DES-0012` in an extension key, hits the same problem: sequential IDs collide across parallel branches.

## What we did

We added a check to our own checker. It groups the files in each numbered directory by their number and fails when a group has more than one file:

```text
decisions/0031-cache-policy.md and decisions/0031-retry-budget.md: number 0031 is used twice.
Renumber the one added later to the next free number in the main branch's listing
(file name, the number in frontmatter and title, the heading, the index.md line, and references from other pages).
```

Two details matter:

- **The message names every file in the group.** Whichever branch lands second fails, no matter which of the two files it touched. The check runs again after a branch is rebased onto the main branch, which is when the duplicate first becomes visible.
- **The fix says where to look for the next number.** The cause was taking the number from a local listing. The fix takes it from the main branch.

The existing pair was cheap to fix. One of the two records was referenced only from its own file and the index, so we renumbered that one. Had both been cited, renumbering would have broken links and citations, and we would have needed to leave a deprecated stub at the old path, as the specification suggests when a concept moves (OKF v0.3 §5.4).

For the traceability documents, the tool reports duplicate IDs as an error and can give the later document a new number.

## What it costs, and when not to do it

- The check reads every numbered directory on each run. It is a listing and a regular expression, so the cost is small.
- The writer who lands second has to rename a file and fix the references the message lists.
- The check catches the collision after the fact. Two writers can still pick the same number. What changes is that the second one cannot merge it.

If nobody cites your files by number, you do not need sequential numbers at all, and this pitfall does not apply. If only one writer ever adds files, the local listing is accurate and the collision cannot happen.

## How we know

Measured, on one repository. We walked every commit on the main branch and, for each numbered directory (about 85 of them, about 1,200 numbered files today), recorded every stretch of history where two files shared a number. That gave the four events in the table. Since the check was added, no duplicate decision-record number has reached the main branch. We could not count how often the check stopped a branch before it merged, because a failed check on a branch leaves nothing in the history, and our test logs cover only the last few days. On a copy of the bundle, we also added a second record with an existing number: the official validator reported nothing, and our checker failed and named both files. Your rate depends on how many writers add numbered files at the same time.
