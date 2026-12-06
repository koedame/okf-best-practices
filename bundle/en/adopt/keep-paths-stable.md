---
type: Practice
title: Keep file names and locations when you migrate
description: A concept's ID is its path, and other files already point at your pages by path. Migrate by adding frontmatter and an index line, not by moving or renaming files.
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Keep file names and locations when you migrate

Migrate a page by adding frontmatter and one line in an index. Do not move it or rename it in the same step. Paths are what other files already use to find your pages, and in OKF a concept's ID is its path within the bundle ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)).

## What happened

Before we migrated about 360 pages, we looked at what pointed at them. Our agent instruction files, rule files and scripts referred to documentation pages by path. Decision records were named with a number, and that number was the target of about 190 references.

A migration is a tempting moment to tidy up: group pages into a cleaner hierarchy, drop number prefixes, make names consistent. We expected that every move would break some of those references, and that a missed one would only show up when someone followed it.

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

- **Old names stay.** Names that predate OKF keep their prefixes and inconsistencies. The directory hierarchy stays the one you had, not the one you would design today.
- **Moving later costs more per page.** If you move a concept afterwards, the specification asks you to leave a short concept at the old path with `status: deprecated` and `superseded_by` pointing to the new one (OKF v0.3 §5.4). That is one stub per moved page, kept indefinitely.

Restructure during migration only if you have few incoming references and can find all of them, or if you are restructuring anyway for another reason. Then do it as a separate change from the frontmatter, so a reviewer can see which commits move files and which add metadata, and leave deprecated stubs at the old paths. How to write `superseded_by` so tools can follow it is on [superseded_by needs bundle paths](../links/superseded-by-needs-bundle-paths.md).

## How we know

Anticipated. We did not move files and count the breakage; we avoided it. The count of about 190 references to numbered decision records comes from a search. The rule that a concept's ID is its path is in the specification (OKF v0.3 §2), as is the deprecated-stub rule for moved concepts (OKF v0.3 §5.4).
