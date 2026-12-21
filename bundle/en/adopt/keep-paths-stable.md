---
type: Practice
title: "OKF migration paths: keep file names and locations when you migrate"
description: "How to keep file paths stable when you migrate to OKF: add frontmatter and an index line instead of moving files, because a concept's ID is its path and other files point at pages by path."
tags: [adoption, migration, paths]
x-okfbp-nav-title: "Stable file names and paths"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF migration paths: keep file names and locations when you migrate

Migrate a page by adding frontmatter and one line in an index. Do not move it or rename it in the same step. Paths are what other files already use to find your pages, and in OKF a concept's ID is its path within the bundle ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## What happened

Before we migrated about 360 pages, we looked at what pointed at them. Our agent instruction files, rule files and scripts referred to documentation pages by path. Decision records were named with a number. There were about 190 of them, and about 140 were cited from outside their own folder: about 1,200 mentions in about 390 files, many of them by number alone.

A migration is a tempting moment to tidy up: group pages into a cleaner hierarchy, drop number prefixes, make names consistent. We expected that every move would break some of those references, and that a missed one would only show up when someone followed it. We did not move anything. Later we measured what a move would have cost; the numbers are below.

## What we did

We kept every file where it was, under its old name. Migrating a page changed only its first lines, plus one line in its bundle's index:

```diff
+---
+type: Decision
+title: "Decision 0007: Use a queue for outbound mail"
+description: Outbound mail goes through a queue so a slow provider cannot block requests.
+---
+
 # Decision 0007: Use a queue for outbound mail

 ## Status
```

```diff
 * [Decision 0006: Keep sessions server-side](0006-server-side-sessions.md) - ...
+* [Decision 0007: Use a queue for outbound mail](0007-use-a-queue.md) - Outbound mail goes through a queue so a slow provider cannot block requests.
```

The body did not change. Every existing link, script path and quoted number kept working.

## What it cost, and when not to do this

- **Old names stay.** Names that predate OKF keep their prefixes and inconsistencies. The directory hierarchy stays the one you had, not the one you would design today. Adding a naming convention at the same time, such as a [`.okf.md` suffix](okf-md-suffix.md), renames every concept and costs as much as a move.
- **Moving later costs more per page.** If you move a concept afterwards, the specification asks you to leave a short concept at the old path with `status: deprecated` and `superseded_by` pointing to the new one (OKF v0.3 §5.4). That is one stub per moved page, kept indefinitely.

Restructure during migration only if you have few incoming references and can find all of them, or if you are restructuring anyway for another reason. Then do it as a separate change from the frontmatter, so a reviewer can see which commits move files and which add metadata, and leave deprecated stubs at the old paths. How to write `superseded_by` so tools can follow it is on [superseded_by needs bundle paths](../links/superseded-by-needs-bundle-paths.md).

## How we know

We avoided the breakage during the migration, so we never paid it. Later we measured it on today's files, in a copy, without moving anything in the real repository.

- **What points at the pages.** We took the about 450 pages in the first four directories we migrated and searched the whole repository for references to each: a path, a file name, or a link. Every page had at least one incoming reference. There were about 2,500 references, a median of 2 per page, 11 at the 90th percentile and about 130 for the most cited page. About 2,000 were paths written in other files (Markdown, scripts, configuration), about 440 were index links and 50 were relative links in page bodies.
- **What a checker would notice.** Our checker verifies index links and links written from the bundle root. 82.3% of the references were of other kinds, and 60% of the pages had at least one such reference. A move would break those without any check failing.
- **A simulated tidy-up.** Dropping the number prefix from the about 220 decision records that exist today would break about 390 references, and about 170 of them would not be reported by our checker.
- **What the migration actually changed.** In the migration commits, 0 files were renamed and 0 body lines were deleted.

The counts are for one repository and depend on how much of your tooling refers to pages by path. They count references by text, so a few may be mentions of a name rather than links. The rule that a concept's ID is its path is in the specification (OKF v0.3 §2), as is the deprecated-stub rule for moved concepts (OKF v0.3 §5.4).
