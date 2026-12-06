---
type: Comparison
title: OKF over plain Markdown buys types, indexes, and checks
description: An OKF page is a plain Markdown page with a few lines of frontmatter. The difference is that every page has a type, every directory can list its pages, and a checker can enforce both. If nobody will read the index or run the checker, plain Markdown is enough.
tags: [markdown, index, checks, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# OKF over plain Markdown buys types, indexes, and checks

OKF does not replace Markdown. A concept is a Markdown file with YAML frontmatter that declares a `type` (OKF v0.3 §3.2, §4.1). What you gain over plain Markdown is a type on every page, an index of every directory, and the ability to check both by machine. What you pay is a line in an index for every page and a checker to run.

We moved about 360 existing plain Markdown pages to OKF, one directory at a time, and have written new pages in OKF since.

## Where plain Markdown is better

- **No overhead.** A new page is a new file. There is no frontmatter to write, no index line to add, no check to pass.
- **Every tool reads it the same way.** Renderers, wikis, site generators and size limits all expect a page to start with its content. Frontmatter is the first thing that breaks when you send a file somewhere else (see [frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md)).
- **No version churn.** Markdown does not change under you. OKF is before 1.0, and a minor version may contain breaking changes (OKF v0.3 §12). See [four breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md).
- **Search works as well.** In our test, an agent answered the same 24 questions equally well over plain and OKF-shaped pages (see [OKF and search](okf-and-search.md)).

For a handful of pages that one person maintains, these points usually win.

## What OKF adds

### A type on every page

`type` is the one key the specification always requires (OKF v0.3 §4.1). The specification does not fix the values; consumers must accept unknown types. We fixed our own small vocabulary, so a tool can tell a decision record from a how-to page without reading it. See [fix the type vocabulary](../frontmatter/fix-the-type-vocabulary.md).

### An index of every directory

An `index.md` lists a directory's concepts, one line each, with the concept's description (OKF v0.3 §8). We also require `title` and `description` on every page, which the specification leaves optional, so that each index line says something (see [require three keys](../frontmatter/require-three-keys.md)). Reading one index answers "what do we have about this?" without opening every file.

```markdown
# Runbooks

* [Restore the nightly backup](restore-nightly-backup.md) - Steps to restore yesterday's backup to a scratch database and check row counts before switching over.
* [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

### Things a machine can check

Plain Markdown has no rule a checker can hold you to. With types and indexes, there are several. A checker we wrote runs in the test suite and before a change lands, and fails on:

- a new page with no frontmatter, or with a `type` outside our vocabulary,
- a page that no index reaches,
- an index link that points to nothing.

For an unreachable page it prints the line to add, not only the problem:

```text
docs/runbooks/rotate-signing-key.md: not reachable from any index.
  Add to docs/runbooks/index.md:
  * [Rotate the API signing key](rotate-signing-key.md) - How to issue a new signing key, run both keys for a day, and retire the old one.
```

This is the difference that mattered most to us. Before, "new pages need a summary and must be listed" was a sentence in a contributing guide. Now it is a failing test. See [every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md).

## Moving between the two is gradual

A `.md` file with no frontmatter, or with no `type`, is not a concept. Consumers skip it, and it does not affect conformance (OKF v0.3 §3.2). So migrated and unmigrated pages can sit in the same bundle, and you can convert a directory at a time. See [mixed bundles are valid](../adopt/mixed-bundles-are-valid.md). We converted about 360 pages within a week, reading each page to write its description.

## What it costs

- **One index line per page, forever.** Every page you add or delete changes an index. Two of our indexes grew to about 220 and 230 lines, and one that lists about 1,000 reference cards is about 1,000 lines long. See [indexes grow](../index-and-log/indexes-grow.md).
- **A checker to run and keep fast.** At about 1,700 pages our first checker took over four seconds a run, and it was called hundreds of times. See [make the checker fast](../checks/make-the-checker-fast.md).
- **Breakage at the edges.** A size check that counted lines failed once frontmatter was added, and pages sent to a wiki showed their frontmatter as text. Both needed fixes in the tools around the bundle.
- **No gain in answer accuracy** for questions that search already reaches.

## When to stay with plain Markdown

Stay with plain Markdown if nobody will read the indexes, nobody will run the checker, or the pages are few enough that a directory listing tells you what exists. Move to OKF when you want a rule like "every page is listed and summarized" to be enforced by a test rather than by memory.

## How we know

Experienced: we moved about 360 pages and have run the checker on every change since. The index line counts are measured. We did not measure reader time or find-rate before and after.
