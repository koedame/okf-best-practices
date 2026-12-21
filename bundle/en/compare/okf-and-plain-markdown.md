---
type: Comparison
title: "OKF vs plain Markdown: OKF buys types, indexes and checks"
description: "What OKF adds over plain Markdown. An OKF page is a plain Markdown page with a few lines of frontmatter; every page has a type, every directory can list its pages, and a checker can enforce both. Of 60 writer mistakes we planted, our checker caught all 60 and a link check on plain Markdown caught 20. If nobody will read the index or run the checker, plain Markdown is enough."
tags: [markdown, index, checks, comparison]
x-okfbp-nav-title: "OKF and plain Markdown"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs plain Markdown: OKF buys types, indexes and checks

OKF does not replace Markdown. A concept is a Markdown file with YAML frontmatter that declares a `type` (OKF v0.3 §3.2, §4.1). What you gain over plain Markdown is a type on every page, an index of every directory, and the ability to check both by machine. What you pay is a line in an index for every page and a checker to run.

We moved about 360 existing plain Markdown pages to OKF, directory by directory, and have written new pages in OKF since.

This page is `measured` for the checks: we planted 60 writer mistakes in a copy of this guide and counted what each checker caught. The account of the move is `experienced`.

## Where plain Markdown is better

- **No overhead.** A new page is a new file. There is no frontmatter to write, no index line to add, no check to pass.
- **Every tool reads it the same way.** Renderers, wikis, site generators and size limits all expect a page to start with its content. Frontmatter is the first thing that breaks when you send a file somewhere else (see [frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md)).
- **No version churn.** Markdown does not change under you. OKF is before 1.0, and a minor version may contain breaking changes (OKF v0.3 §12). See [four listed breaking changes in two upgrades, and one unlisted](../versions/four-breaking-changes-in-two-upgrades.md).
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

A `.md` file with no frontmatter, or with no `type`, is not a concept. Consumers skip it, and it does not affect conformance (OKF v0.3 §3.2). So migrated and unmigrated pages can sit in the same bundle, and you can convert a directory at a time. See [mixed bundles are valid](../adopt/mixed-bundles-are-valid.md). We converted about 360 pages in one afternoon, six days after we decided to: 99% of them within about two and a half hours, with several work sessions running in parallel, each on its own directories. Until the last directory was done, converted and unconverted pages sat side by side without breaking anything.

## What it costs

- **One index line per page, forever.** Every page you add or delete changes an index. Two of our documentation indexes went from about 180 and 220 lines when the move finished to about 225 and 230 lines ten days later, and one that lists about 1,000 reference cards is about 1,000 lines long. See [indexes grow](../index-and-log/indexes-grow.md).
- **A checker to run and keep fast.** At about 1,700 pages our first checker took 4.0 to 4.9 seconds a run. See [make the checker fast](../checks/make-the-checker-fast.md).
- **Breakage at the edges.** A size check on one entry page failed once frontmatter was added, because it counted the frontmatter. Pages we send to a wiki would have shown their frontmatter as text, so we changed the sending tools first. Both were fixes in the tools around the bundle, not in the bundle (see [OKF and a wiki](okf-and-a-wiki.md)).
- **No gain in answer accuracy** for questions that search already reaches.

## What we measured: planted mistakes and an agent reader

We took a copy of this guide (about 170 pages) and made two versions: the OKF version as it is, and a plain version with the frontmatter removed and the `index.md` files deleted. Into each we planted the same writer mistakes, 10 of each kind, and ran the checks. For the plain version we used a link check, the one generic check plain Markdown allows.

| Planted mistake (10 each) | OKF, our checker | OKF, the official validator alone | Plain, link check |
|---|---|---|---|
| New page not listed in any index | 10 | 0 | 0 |
| Page with no `description` | 10 | 0 | 0 |
| Page with no `type` | 10 | 10 | 0 |
| Link to a file that does not exist | 10 | 10 | 10 |
| Page deleted while others still link to it | 10 | 9 | 10 |
| `type` outside our vocabulary | 10 | 0 | 0 |
| **Total** | **60 of 60** | **29 of 60** | **20 of 60** |

- **The shape gives the rules somewhere to live.** Plain Markdown has nowhere to say "every page is listed, summarized and of a known kind", so no check could catch those mistakes.
- **The format alone buys less than half of it.** The official validator caught the missing `type` and broken links in pages. It does not check links inside `index.md` files, which is why it missed one deleted page. Unlisted pages, missing descriptions and unknown types were caught only because we added those rules to our own checker.

We also asked an LLM agent 12 questions about the guide, four runs on each version: six "which page covers this", four topics the guide does not cover, and two lists of every page of one type in a section. With a search tool (`grep` and `find`), both versions scored 48 of 48. The OKF runs used 5.5 tool calls on average and the plain runs 6.5, too small a difference to read anything into over four runs. Even the type lists came out right on the plain version, because this guide's pages of one type share the same section headings. An index did not make the agent more accurate when it could search.

In a first attempt the agents had only a file reader, with no search and no directory listing. The OKF runs followed the indexes and scored 48 of 48. The plain runs could not find any page and gave no answers. We had not planned that condition, but it shows what an index is for: it is the way in for a reader that cannot search.

## When to stay with plain Markdown

Stay with plain Markdown if nobody will read the indexes, nobody will run the checker, or the pages are few enough that a directory listing tells you what exists. Move to OKF when you want a rule like "every page is listed and summarized" to be enforced by a test rather than by memory.

## How we know

Measured for the checks, experienced for the move. The table of planted mistakes is a test we ran: one copy of this guide, 60 mistakes of six kinds written by us, three checkers, scored by script. It shows what a checker can catch, not how often writers make each mistake. The agent test is four runs per version with one model and questions written by one person. The page count, the time the move took and the index line counts are measured from our history. The same day, we also added frontmatter to about 1,100 pages in other directories, most of them reference cards, which the "about 360" does not include. That the checker fails on the cases listed above is covered by its tests. How often it stopped a real change we cannot say: in the two days of test logs we keep, every failure of the bundle checks was a recheck fingerprint that needed updating, and none was a missing frontmatter, an unknown type, an unreachable page or a broken link. We did not measure how long people take to find a page, before or after the move.
