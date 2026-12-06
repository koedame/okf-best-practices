---
type: Practice
title: Migrated and unmigrated pages can share a bundle
description: A Markdown file without a type is not a concept and consumers skip it, so a half-migrated bundle stays conformant. Use that to migrate gradually, but keep the list of exceptions in your checker and delete it when the migration ends.
tags: [adoption, migration, conformance]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Migrated and unmigrated pages can share a bundle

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

Any card matching it passed without a `type`. When every card had one, we deleted the line and the cards became subject to the full check on the same day.

**Removing the escape route.** When the backlog reached zero, we deleted the backlog file, the code that read it, and the helper command that moved a page out of it. A backlog that outlives the migration becomes the place new pages go to avoid the rules. With the code gone, a new page without frontmatter fails the check.

## What it cost, and when not to do this

- **Unmigrated pages are invisible to OKF consumers.** An agent or tool reading the bundle as OKF does not see them as concepts and will not find them through the index until they move. During our six-day migration the indexes were incomplete. If a consumer needs the full set now, migrate before you point it at the bundle.
- **The validator will warn.** A validator SHOULD warn about `.md` files without `type` (OKF v0.3 §3.2), so expect one warning per unmigrated page until you finish. Files that will never get frontmatter belong in a separate table with reasons; see [Exclusions need reasons](exclusions-need-reasons.md).
- **Wildcards hide stragglers.** A pattern line exempts files you did not mean to exempt. Use it only for a folder under active change, and remove it as soon as the folder is done.

## How we know

Experienced. We ran mixed bundles for six days across several directories and about 1,400 pages, counting the reference cards, with our checker running on every change. The behavior of typeless files is stated in the specification (OKF v0.3 §3.2, §11); our experience matched it. The migration itself is on [Migrate one directory at a time](migrate-one-directory-at-a-time.md).
