---
type: Pitfall
title: "OKF index and agent context: keep indexes out of always-loaded context"
description: "Whether to put OKF indexes in an agent's always-loaded context: files an agent loads on every call are paid for on every call. In a trial, putting those files into OKF shape with indexes raised them from about 65 KB to about 90 KB, past our 65 KB limit, so we kept them outside the bundle and put no index there."
tags: [index, agents, context]
x-okfbp-nav-title: "Indexes and always-loaded context"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF index and agent context: keep indexes out of always-loaded context

Coding agents load some files on every call: project instructions, rule files, anything the agent's configuration marks as always present. An index placed among those files is read on every call, whether the task needs it or not. We measured the cost in a trial and kept indexes out of that set.

## What we expected

We cap the size of our always-loaded files with a test. The limit is 65,000 bytes across all of them. The cap exists because these bytes are read again on every call an agent makes.

Before adopting OKF, we tried three setups on a branch: the pages as they were, the pages with two extra frontmatter fields, and the pages in full OKF shape. The OKF setup added `index.md` files to the directories involved, including the directory of always-loaded rule files.

## What we measured in the trial

| Setup | Whole files | Body text only (frontmatter removed) |
|---|---|---|
| Pages as they were | about 65 KB | about 65 KB |
| Two extra frontmatter fields | about 73 KB | about 65 KB |
| Full OKF shape, with indexes | about 90 KB | about 75 KB |

The limit was 65,000 bytes, counted over whole files. The pages as they were sat right at it.

![Indexes and frontmatter in always-loaded files pushed the total about 38% past the limit.](indexes-in-always-loaded-context.svg)

Two things pushed the total up. Frontmatter on always-loaded files is loaded too: the setup with two extra fields changed no body text and still broke the limit, because the test counts whole files. And the index files added text of their own. With frontmatter removed from the count, the OKF setup was still about 10 KB over, and the new index files accounted for most of that, about 9 KB.

## What we did

We declared the agent's always-loaded instruction directory out of scope for OKF. Its files carry no OKF frontmatter, and it has no `index.md`. The bundles sit in other directories that agents open when a task calls for them. See [decide what stays outside](../adopt/decide-what-stays-outside.md).

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) does not require an index anywhere (OKF v0.3 §8, §11), and it treats Markdown files without a `type` as non-concepts that readers skip (OKF v0.3 §3.2). Leaving a directory out costs nothing in conformance.

A layout that keeps the two apart:

```text
.agent/
  rules/                 # loaded on every call: no index.md, no OKF frontmatter
    writing.md
    testing.md
handbook/                # an OKF bundle: opened on demand
  index.md
  how-to/
    index.md
    rotate-keys.md
```

## When this does not apply

If your agent reads the index only when it decides to, the cost is per use, not per call, and an index is cheap. The problem is specific to files the agent cannot avoid loading.

If your always-loaded files are few and short, an index of them may fit within whatever budget you have. Set a number, measure against it, and decide. Our 65,000 bytes is our own limit, not a property of any model.

A long index in a bundle has a related cost when an agent opens it often: see [indexes grow](indexes-grow.md).

## How we know

Measured, once, on a trial branch, by summing the bytes of the always-loaded files under each setup. We never ran the OKF setup in daily use, because we excluded the directory before adopting the format. We did not measure the effect of the extra text on the agent's answers or cost per task; the limit itself is the only yardstick we applied.
