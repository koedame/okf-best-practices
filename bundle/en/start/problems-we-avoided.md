---
type: Concept
title: "OKF migration risks: four problems we saw coming, and the precaution we took against each"
description: "Which OKF adoption problems can you head off before they happen? Four we expected and avoided: a migration commit that hides stale pages, renames that break references, OKF files loaded on every agent call, and a merge that leaves a pair of records nobody checked. For each, what we avoided, why, what we did instead, and what we measured on copies, replays or trials."
tags: [adoption, migration, evidence]
x-okfbp-nav-title: "Problems we avoided"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# OKF migration risks: four problems we saw coming, and the precaution we took against each

Some problems are cheaper to head off than to fix. These are four we expected while adopting OKF, or while building our tool on it. We took a precaution against each before it cost us anything.

This page is `anticipated`: we never paid these costs, so we cannot prove what they would have cost us. We did measure each one on a copy, a replay, a trial branch or a test bundle. Those numbers show what happened there, not what would have happened in daily work.

![In replays, copies and trials, each way we avoided did worse than the way we took.](problems-we-avoided.svg)

| Problem we expected | The way we avoided | The way we took |
|---|---|---|
| Stale pages leave the review list on the day they are migrated | 59 of about 160 candidates dropped (date by last commit) | About 160 candidates listed (date by last body change) |
| A tidy-up during migration breaks references | About 390 references broken, about 170 unreported (number prefix removed from about 220 records) | None broken (no file renamed) |
| OKF files are loaded on every agent call | About 90 KB of always-loaded text | About 65 KB |
| A merge leaves a pair of records nobody checked | 20 of 20 test merges passed in silence | 0 of 20 |

## The migration commit hides the stale pages

**What we avoided.** Dating each page by the newest commit that touched it, while adding frontmatter to every page.

**Why.** Our staleness detector reads git history. A commit that only adds frontmatter would look like a fresh edit, and out-of-date pages would leave the review list.

**What we did instead.** Before migrating, we changed the detector to date a page by the last commit that changed its body.

**What we measured afterwards.** We replayed our history with the old rule. At the end of the day the how-to pages migrated, it dropped 59 of about 160 candidates (36%). Most came back within days: ten days later the difference was 2.

Evidence: `anticipated`. Details are on [frontmatter-only commits hide stale pages](../frontmatter/frontmatter-only-commits-hide-stale-pages.md).

## A tidy-up breaks references

**What we avoided.** Regrouping and renaming files in the same pass that adds frontmatter.

**Why.** Instruction files, scripts and other pages point at pages by path. A missed reference shows up only when someone follows it.

**What we did instead.** We added frontmatter and one index line to each page, and renamed no file.

**What we measured afterwards.** On a copy, we removed the number prefix from about 220 decision records. That would break about 390 references, and our checker would not report about 170 of them.

Evidence: `anticipated`. Details are on [keep file names and locations when you migrate](../adopt/keep-paths-stable.md).

## Every agent call pays for the OKF files

**What we avoided.** Putting the directory of rule files that our agent loads on every call into OKF shape, with an index.

**Why.** Text loaded on every call is read again each time, and we cap it at 65,000 bytes.

**What we did instead.** We declared that directory out of scope for OKF: no frontmatter and no `index.md`.

**What we measured before deciding.** On a trial branch, OKF shape with indexes raised the always-loaded text from about 65 KB to about 90 KB. We never used that setup in daily work, and we did not measure its effect on answers.

Evidence: `anticipated`. Details are on [keep indexes out of always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).

## A merge leaves a pair nobody checked

**What we avoided.** Recording the two facts separately: the upstream version a link was read against, and the fingerprint of the page's own body.

**Why.** From how the records are written, we saw that one branch could update the first and another branch the second. After the merge both look current, although nobody read them together.

**What we did instead.** Our tool adds a hash of the pair to the link, which we call a seal. The checker reports a link whose seal no longer matches.

**What we measured afterwards.** In 20 test merges where both records survived, a checker without the seal said nothing each time. With the seal, none of the 20 passed in silence. We have never seen this happen in a real merge.

Evidence: `anticipated`. Details are on [a merge can leave a pair of records that nobody checked together](../links/a-merge-can-leave-a-pair-nobody-checked.md).

## Not every prediction held

Looking ahead also misleads. We expected our indexes to stay smaller than they did ([indexes grow past what you planned](../index-and-log/indexes-grow.md)). We also expected that renaming existing tests would break more than a later count showed ([tie existing tests from the outside](../adopt/tie-existing-tests-from-outside.md)). Treat a predicted problem as a reason to measure, not as a fact.

## Before your migration

1. If anything dates your pages from version history, make it ignore commits that change only frontmatter.
2. Migrate without moving or renaming files. Tidy up later, as a separate change.
3. List the files your agent loads on every call, and keep them and their index out of the bundle.
4. If your tool records reviews, ask what a merge of two branches can leave behind, and test it in a throwaway repository.

## How we know

Anticipated, for the claim in the title: we took each precaution before the problem cost us anything, so the cost in real work is unproven. The numbers come from the pages linked above, which say how each was counted, at what size and how many times. They are one team's counts on its own repository, tool and test bundles. We chose these four because a later measurement exists for each; we did not count how many predictions we made in all.
