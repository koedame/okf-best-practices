---
type: Practice
title: "OKF mixed bundles: migrated and unmigrated pages can share a bundle"
description: "Whether a half-migrated OKF bundle is valid. A Markdown file without a type is not a concept and consumers skip it, so the bundle stays conformant. Use that to migrate gradually, but keep the list of exceptions in your checker and delete it when the migration ends."
tags: [adoption, migration, conformance]
x-okfbp-nav-title: "Mixed bundles are valid"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF mixed bundles: migrated and unmigrated pages can share a bundle

You do not need to finish a migration before a directory becomes a bundle. A `.md` file without a non-empty `type` is not a concept: consumers skip it, and it does not affect conformance ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Old and new pages can sit side by side for as long as the migration takes.

## What happened

We turned each documentation directory into a bundle on the first day, while about 360 of its pages still had no OKF frontmatter. Nothing broke. The specification's rule for what counts as a concept is a consumer rule: a file must end in `.md`, must not be a reserved name, and must have frontmatter with a non-empty `type` (OKF v0.3 §3.2). Everything else is skipped. A bundle is conformant when every `.md` file's frontmatter parses as a YAML mapping and the reserved files follow their rules (OKF v0.3 §11). An unmigrated page with no frontmatter passes both.

The same rule is why a `README.md` or an agent instruction file can live inside a bundle without frontmatter.

## What we did

The specification lets a page lack `type`. Our own rules did not: after migration, every page had to carry `type`, `title` and `description`. During migration we needed both at once, so the checker read a backlog file and exempted the pages listed in it.

```
for page in bundle.markdown_files():
    if page.path matches any line in backlog:
        continue                      # allowed to lack frontmatter until migrated
    require(page.frontmatter, "type", "title", "description")
    require(page is linked from an index.md)
```

Two details mattered.

**A wildcard line for work in progress.** A collection of about 1,000 reference cards was being extended by other tasks running in parallel while we migrated it. Listing each card would have raced with those tasks. We allowed one pattern line instead:

```
reference-cards/cards/*.md
```

Any card matching it passed without a `type`. When every card had one, we deleted the line and the cards became subject to the full check on the same day. It was the only pattern line the backlog ever held.

**Removing the escape route.** We deleted three things together: the backlog file, the code that read it, and the helper command that moved a page out of it. A backlog that outlives the migration becomes the place new pages go to avoid the rules. With the code gone, a new page without frontmatter fails the check.

We did not delete them when the backlog first reached zero. About 3.5 hours later another directory joined the bundle, and the file filled again with 26 lines: one pattern line for about 1,000 reference cards and 25 lines for other pages. The 25 pages were done within about 40 minutes, and the cards about 35 minutes after that. The pattern line had been there for 1 hour 13 minutes. We deleted the mechanism about 20 minutes after that, about 5 hours after the first zero. It was one commit: 8 files, about 20 lines added and about 350 removed, among them about 150 lines of the checker and about 180 lines of its tests. The backlog was a safe exception only while we planned to move something. The day to delete it is the day every place you plan to move is done, not the first day the list is empty. We cannot say whether deleting the file at the first zero would have cost us anything, because we did not do it.

## What it cost, and when not to do this

- **Unmigrated pages are invisible to OKF consumers.** An agent or tool reading the bundle as OKF does not see them as concepts and will not find them through the index until they move. During our six-day migration the indexes were incomplete. If a consumer needs the full set now, migrate before you point it at the bundle.
- **The validator will warn.** A validator SHOULD warn about `.md` files without `type` (OKF v0.3 §3.2), so expect one warning per unmigrated page until you finish. Files that will never get frontmatter belong in a separate table with reasons; see [Exclusions need reasons](exclusions-need-reasons.md).
- **Wildcards hide stragglers.** A pattern line exempts files you did not mean to exempt. Use it only for a folder under active change, and remove it as soon as the folder is done.

## How we know

Measured, on a copy of our documentation: 11 bundles with about 1,700 concepts. We removed the frontmatter from a random 0, 10, 25, 50, 90 and 100% of the concepts, three different random selections at each level, and ran three programs on each copy: the official validator, the concept-listing script published next to it, and our checker.

| Pages without frontmatter | Official validator: errors | Official validator: warnings about a missing `type` | Concepts listed by the scan script published with the specification | Our checker without a backlog | Our checker with the stripped pages in the backlog |
|---|---|---|---|---|---|
| 0% | 0 | about 340 (files excluded on purpose) | about 1,700 | 0 | 0 |
| 10% | 0 | about 340 + 1 per stripped page | about 1,500 | 1 per stripped page | 0 |
| 50% | 0 | about 340 + 1 per stripped page | about 840 | 1 per stripped page | 0 |
| 100% | 0 | about 340 + 1 per stripped page | 0 | 1 per stripped page | 0 |

The 25% and 90% levels followed the same pattern, and the three random selections gave identical counts at every level. The bundles stayed conformant at every level, as OKF v0.3 §3.2 and §11 say they should; the listing script listed fewer concepts; and the backlog was what kept our own rules from failing on every unmigrated page.

The rest comes from the history of our backlog file: about 360 entries on the day we decided, zero six days later, about 1,400 pages including the reference cards, and one pattern line. These numbers are for our bundles and one version of the official tools; another validator may word or count its warnings differently. The migration itself is on [Migrate one directory at a time](migrate-one-directory-at-a-time.md). The refilling of the backlog and its removal come from the commits that touched the backlog file, where we counted its lines at each one, and from the commit that deleted the mechanism.
