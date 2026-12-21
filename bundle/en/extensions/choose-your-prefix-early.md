---
type: Pitfall
title: "OKF extension prefix: renaming an extension prefix means rewriting every page and every tool"
description: "How to choose the x-<producer>-<name> prefix for OKF extension keys. We named our first key after a repository and renamed it to the organization two days later, which touched 17 pages, the checker and its tests. Pick the producer name once, before the first page carries it."
tags: [extensions, frontmatter, naming]
x-okfbp-nav-title: "Choose your prefix early"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF extension prefix: renaming an extension prefix means rewriting every page and every tool

An extension key's prefix is part of every page that carries it and every tool that reads it. Decide the producer part of `x-<producer>-<name>` before the first page uses it, and name it after whoever produces the bundle, not after the repository it happens to live in.

## What happened

We added a hash key to the pages of a small design-records bundle. Each page recorded the hash of the configuration file it describes, so a checker could tell when the file changed and the page did not. We named the key after the repository the bundle lived in, something like `x-notes-sha256`.

Two days later we settled on the actor name that our pages use in `generated.by`, a `team:` actor named after the organization ([OKF v0.3 §7](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). The key prefix and the actor name now disagreed: one said "repository", the other said "organization". We renamed the key so both named the same producer.

The rename touched:

- 17 pages in the bundle (the key name only; the hash values did not change),
- the checker that reads and writes the key,
- the checker's tests,
- two decision records that mentioned the key by name.

It was one commit and it went in cleanly. It was cheap only because it was early.

## What we did

We now pick the producer name first, and use the same name everywhere the bundle says who made it.

```yaml
---
type: Design Record
title: Backup schedule
description: Which jobs back up which volumes, and how often.
generated:
  by: team:acme
x-acme-sha256: 3f1c9a0e5b7d2c48
---
```

The rules we follow:

- **The producer part names who produces the bundle.** An organization, a team, or a tool with a stable name. Not a repository, a folder, or a project codename that may be renamed or merged.
- **One producer name per producer.** If the `team:` actor says `acme`, the keys say `x-acme-…`. A reader can then see that the key and the actor come from the same place.
- **Decide before the first page carries the key.** The cost of a rename is one edit per page that carries the key, plus every tool and test that names it. Our count was 17 pages. The prefix of our traceability tool, which arrived about two weeks before we counted, is already on about 2,700 files in one repository (about 16,000 lines) and about 650 in another.

A half-done rename is worse than none, and it fails quietly. On a copy of the tool's own documents, we renamed the prefix in the pages only and left the tool unchanged. Before the rename, the tool's lint reported 0 errors and named about 180 documents in its findings. After it, the lint still reported 0 errors, but named 1 document: the tool no longer recognized any of the pages as its own. The only sign was about 530 warnings from the test side, saying that tests pointed at document IDs the tool did not know.

The specification only recommends the form: "Producers SHOULD name their own keys `x-<producer>-<name>`", and it promises that future versions "will not define keys that start with `x-`" (OKF v0.3 §4.1). What counts as the producer is left to you.

## What it costs, and when not to bother

Choosing a name costs a conversation, once. The decision we skipped was "who is the producer?", and the answer was not obvious at first: the bundle lived in one repository, was written by people and by agents, and was read by a checker. In the end the name that mattered was the one we were already using for authorship.

If your keys are on a handful of pages and only one script reads them, a later rename is a short search and replace. Do not hold up a first bundle to debate a prefix. Hold it up only long enough to answer "who would a stranger say made this?"

A rename also has a quieter cost that we did not pay: tools outside your control that already read the old key. Consumers must not reject unknown keys (OKF v0.3 §4.1, §11), so an old key in someone else's copy is ignored rather than rejected. The data in it is lost to whoever reads with the new name.

## How we know

Measured. The rename happened to us once, at small size, and we counted the pages and files in that commit: 22 files changed. The size of a rename today is a count of the files and lines that carry our traceability tool's prefix, taken once from version control. The half-done rename was run once, on a copy, with the tool's lint before and after. We did not carry out a full rename at today's size, so we have no figure for the time it would take.

A related problem bit us later, when the same hash key and another tool's fingerprint ended up doing the same job: see [One fingerprint mechanism, not two](../staleness/one-fingerprint-mechanism.md). For why a `team:` actor never counts as human review, see [team: is not human](../trust/team-is-not-human.md).
