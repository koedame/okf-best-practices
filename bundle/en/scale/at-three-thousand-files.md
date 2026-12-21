---
type: Concept
title: "OKF at scale: what changed at about 3,000 files"
description: "What happens to an OKF bundle at about 3,000 Markdown files across many bundles: the format still held, but three things grew with size - checker run time, index length, and breakage in the tools around the bundle. One bundle per directory and a single walk over all of them kept it manageable."
x-okfbp-nav-title: "What changed at about 3,000 files"
tags: [scale, performance, index]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF at scale: what changed at about 3,000 files

Our bundles together hold about 3,000 Markdown files. The format itself did not strain at that size. What grew with the file count was the time our checker took, the length of our indexes, and the number of tools around the bundle that frontmatter broke.

These numbers come from one count of our own repository. A collection with fewer, longer pages, or with more agents calling the checker, would see different numbers.

## What the 3,000 files are

We counted every `.md` file in every bundle, `index.md` and `log.md` included: about 3,100. Most of the files sit in a few large bundles.

![One store of about 1,400 files, about 1,000 of them reference cards, holds close to half of all files; the other bundles hold a few dozen to a few hundred files each.](at-three-thousand-files.svg)

| Bundle | Files |
|---|---|
| A store of reference cards and their supporting pages | about 1,400, of which about 1,000 are cards |
| Traceability documents (requirements, designs, tests) | about 350 |
| Decision records | about 220 |
| How-to pages | about 190 |
| Profile pages | about 130 |
| Four small bundles | about 80 together |
| Everything else | about 750 |

When we decided to move our main documentation folders to OKF, about 360 pages there had no frontmatter. Other stores, the reference cards among them, were converted later in the same way.

## What grew with size

### The checker's run time

A checker we wrote reads the frontmatter of every page and checks shape and reachability. At about 1,700 pages it took 4.0 to 4.9 seconds per run. That would be tolerable once a day. It was not tolerable because it was called often: in one tally of the shell commands our agents ran, about 660 of about 54,000 were this checker. Most of the time went into parsing YAML. We cut it to 1.4 to 1.9 seconds with a faster parser and by reading each page only once, then cached the parsed results, and later rewrote the checker in a compiled language. See [make the checker fast](../checks/make-the-checker-fast.md).

In a separate bundle of about 1,300 documents, the cause of slowness was different: not reading files but recomputing results on every call. See [recomputation, not reading](recomputation-not-reading.md).

### Index length

An index has one line per concept (OKF v0.3 §8). Two of our indexes passed 220 lines, and the index of reference cards is about 1,000 lines, one per card. The specification allows an `index.md` at any level of the tree, with no frontmatter below the root (OKF v0.3 §8), so a large group can have its own index one level down. That keeps each index readable, but it does not make the total shorter. See [indexes grow](../index-and-log/indexes-grow.md).

### Breakage around the bundle

The more files carry frontmatter, the more tools meet it. Three broke for us:

- A size check that limited an entry page's line count counted frontmatter as content.
- Pages sent to a wiki showed frontmatter as text. See [frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md).
- A benchmark whose task texts were pinned by a hash of their content would have changed if we added frontmatter, so those files stay outside: they are listed, with a reason, in an exclusion table. See [exclusions need reasons](../adopt/exclusions-need-reasons.md).

## What kept it manageable

**One bundle per directory.** Each top-level directory of documents is its own bundle, with its own root `index.md` declaring `okf_version` (OKF v0.3 §8.1). A bundle can be a subdirectory of a larger repository (OKF v0.3 §2, §3). A problem in one bundle does not hide in a list of 3,000 files.

**One walk over all bundles.** The checker walks the tree once and checks every bundle in that pass, instead of once per bundle. Parse results are cached by file content, so an unchanged page is not parsed again.

**Checks scoped to where they pay.** Checks that need extra frontmatter, such as content hashes, run only on the few pages that carry it, not on all 3,000. See [scope checks narrowly](../checks/scope-checks-narrowly.md).

## What did not change

The official validator reported no errors when we ran it across our bundles. Size cost us run time and maintenance work; it did not make pages nonconforming.

## How we know

Measured: one count of `.md` files across all bundles; checker run times measured before and after each change, on about 1,700 pages; call counts taken from one tally of agent shell commands. The other observations happened to us and were not counted.
