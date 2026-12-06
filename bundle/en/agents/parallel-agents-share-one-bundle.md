---
type: Pitfall
title: Parallel agents in one working copy fight over the same fingerprints
description: When several agents work in the same checkout, a fingerprint stored in frontmatter becomes shared state that each concurrent change rewrites. We kept recheck fingerprints off coarse documents, and made the checker catch duplicate file numbers, which parallel writers did create.
tags: [agents, concurrency, fingerprints]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Parallel agents in one working copy fight over the same fingerprints

Anything a tool writes into frontmatter on every change becomes contested when several writers share one working copy. Decide which documents carry such state before you run agents in parallel.

## What happened

Our setup has several writers at once in the same checkout: agents working through queued tasks, and an interactive session with a person. They can touch the same files and the same version-control index at the same time.

Our traceability tool stores fingerprints in each document's frontmatter: what the document last saw of the code it describes. When the code changes, the tool reports drift, and recording a recheck rewrites the fingerprint.

One plan was to cover the whole repository with coarse architecture documents, one per directory, each with recheck fingerprints. We expected that every concurrent change would then raise drift on a shared document, and that parallel agents would each try to rewrite the same frontmatter fingerprint to clear it. We rejected the plan for that reason.

A second, related problem did happen. Our decision records and design documents have numbered file names. Parallel tasks picked the next number by listing the directory in their own working state, so two tasks with different titles took the same number. At one point two of our decision records shared one number.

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

Renumbering after a collision changes a file name, and any link to the old name must change in the same commit.

If only one writer works in a checkout at a time, or each agent works in its own working copy and changes meet only at merge, the fingerprint contention mostly disappears. The numbering collision does not: it appears whenever two branches pick numbers independently.

## How we know

This page mixes two levels. The fingerprint contention is `anticipated`: we saw it coming and chose a layout that avoids it, so we never measured its cost. The numbering collision is `experienced`: it happened, and we found it in our decision records. The frontmatter carries the weaker of the two.
