---
type: Practice
title: Flag schemas, public APIs, stored formats and issued IDs when they are built before they are decided
description: Things that are hard to take back once others use them, such as a database schema, a public API, a storage format or an identifier handed out, should be decided before the code exists. Find them by path, by a configured list and by a declaration on the page, and warn when no decided page owns them.
tags: [people, decisions, schema, api, identifiers]
x-okfbp-nav-title: "Flag hard-to-change things built early"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# Flag schemas, public APIs, stored formats and issued IDs when they are built before they are decided

Some choices can be undone by editing code. Others cannot, because something outside the code already depends on them. Decide the second kind first, and have the checker tell you when code for one exists and no decision does.

This page is measured. Over the history of our bundles, every hard-to-change file added after a bundle existed was added with no page deciding it, and the check flagged all of them. About 3 in 10 of its warnings were test fixtures and samples that only looked like schemas.

## What happened

An agent can build a database table in the same session it builds the function that uses it. Both look like code. They are not the same size of mistake. Renaming a function costs an edit. Changing a table that holds data, an API that other programs call, a file format other tools read or an identifier printed on paper costs a migration, and sometimes cannot be done at all.

A design page can say that the shape is still open. Nothing stopped the code from being written before the page was settled.

## What we did

We added a check with three ways to find a hard-to-change item and three ways to say it was built too early.

**Three ways to find one:**

1. **Built-in paths.** Migration directories, `*.sql`, `openapi*`, `*.proto`, `*.avsc` and `*.schema.json`.
2. **A configured list.** The project adds its own paths to its checker configuration, under a kind name. Write it as a mapping from kind to paths: in our tool a plain list is ignored without an error, and only the built-in paths stay in force.
3. **A declaration on a page.** For things a path cannot show, such as an identifier the code generates, the page says what kind it is.

```yaml
# checker configuration: a kind, then its paths
hard_to_change:
  storage-layout: ["src/storage/layout/**"]
```

```yaml
# a design page
x-acme-hard-to-change: identifier
```

**Three ways it counts as built before it is decided:**

- No page owns the item.
- The owning page, or a page it depends on, is marked as a proposal.
- An open question that points at the owner is still a draft. A question with a provisional answer whose closing day has not passed does not count. See [Give an open question a provisional answer, a closing day and an owner](give-open-questions-a-provisional-answer-and-a-closing-day.md).

The check looks only inside the code the project declares, and leaves screens and styles alone. It warns. It does not block.

The same split helps when reading a change. The impact report puts the changed files into two lists: those hard to change, which a person reads first, and those easy to take back, which get a lighter review.

In decision records we write one line: can this be taken back? We settle what cannot be taken back first. That means the meaning of the data, the facts that must be kept and the promises about writes. We leave the implementation approach, the shape of reads and the delivery method for later.

## What it costs, and when not to use it

- **Path matching is blunt.** A `*.sql` file used for a throwaway script will be flagged until you exclude it. In our bundles, 29% of the warnings were test fixtures, sample apps and demo files.
- **Declarations depend on people.** An identifier the code generates is found only if someone said so.
- **Skip it** for a project where everything is prototype code and nothing outside it depends on any of it.

## How we know

Measured, on six of our bundles, and in our tool's own tests. Your numbers may differ.

**Replay.** We copied about 20 bundles, pointed each at its code, and ran the check as it stands now. Six bundles had files on a hard-to-change path, 93 files in all.

| What the files were | Files | Warned |
|---|---|---|
| Owned by a decided page (a public API and its generated schemas) | 4 | 0 |
| Real schema files with no owning page (one product's migrations) | 63 | 63 |
| Test fixtures, sample apps and demo files on a schema path | 26 | 26 |

No file was in the proposal or open-question state. Of the 89 warnings, 63 (71%) were real and 26 (29%) came from path matching alone.

**Built before decided.** We then asked which of those files were added to the code after the bundle already existed, so that a page could have come first. Seven real files were: seven database migrations added over one week. None had an owning page when it was added, and none has one now. Four of the tables they create are not named anywhere in the bundle; two are mentioned only in notes. The check flagged all seven. The other seven late files were samples.

**Synthetic cases.** The tool's tests build small bundles for each way of being early: no owner, an owner or its source still a proposal, and a draft open question on either. Each was warned. A decided owner, a decided or withdrawn question, and a provisional answer before its closing day were not. Once the closing day passed, the warning came back. Screens, styles and paths that only look like schema paths were not warned. The tests cover the configured list and the declaration with an owner and without one, not with every early state.

**What we did not measure.** The check warns; it does not make anyone decide. In the week after it was added, three of the seven migrations arrived and none of the seven got a deciding page. We have no count of rework avoided, and we do not claim that deciding first costs less. All seven real cases come from one bundle.

The check is different from [Give every decision record a section for what you did not verify](write-down-what-you-did-not-verify.md). That page asks what you did not check. This one asks whether the thing was built before anyone decided it.
