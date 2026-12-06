---
type: Pitfall
title: Parallel writers give two files the same sequence number
description: When several writers each list the directory and take the next free number, two records end up with the same number under different file names, and no OKF validator notices. Make your own checker fail on duplicate numbers and name every file involved.
tags: [links, naming, agents, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Parallel writers give two files the same sequence number

Numbered file names such as `0031-cache-policy.md` are a convention of yours, not of OKF. When several writers pick numbers at the same time, two files get the same number, and nothing in the format notices.

## What happened

Our decision records are named `NNNN-short-title.md` and are cited by number in other pages, in commit messages and in conversation. Several writers add records at once: people, and coding agents working on separate tasks in parallel. Each writer listed the directory in its own working copy, took the highest number, and added one.

Two writers working at the same time saw the same highest number. Because their titles differed, their files had different names, so neither branch conflicted with the other when it was merged. We found two records with the same number sitting side by side.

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

Experienced. We found one duplicated number in the decision records, traced it to writers numbering from their own working copies, and added the check. The traceability tool's documentation describes the same collision between parallel branches. We have not counted how often the check has fired since.
