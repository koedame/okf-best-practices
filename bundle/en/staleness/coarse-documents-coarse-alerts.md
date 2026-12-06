---
type: Practice
title: Coarse documents get informational drift notices, not warnings
description: When we covered about 720 undocumented files with coarse module overviews, about 540 of them had changed about 2,100 times in the previous 30 days. Reporting every change as drift would have added a recheck to almost every task, so drift on coarse documents is informational and only detailed design pages block.
tags: [staleness, drift, granularity]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Coarse documents get informational drift notices, not warnings

The alert a document raises when its code changes should match how detailed the document is. A one-page overview of a feature area does not become wrong every time a file in that area changes. If it warns on every change, every task pays for a recheck that almost never finds anything.

## What happened

We wanted documentation to cover all of our code, not only the parts already described. Our traceability tool records, for each document, a fingerprint of the code it describes, and reports drift when that code changes. Most of the code had no document. Covering it in detail at once was out of reach, so we wrote coarse module overviews: one per feature area, stating its responsibility, entry points, boundaries and dependencies.

Before turning on drift for those overviews, we counted how often their code changed. Of about 720 files that had no document, about 540 had changed in the last 30 days, about 2,100 changes in total. With drift as a warning, nearly every task that touched the code would have been asked to reread an overview and confirm it, spending people's time and agents' tokens on a page that almost never needed an edit.

## What we did

We set the alert by document kind:

| Document | How detailed | Drift when its code changes | When it is updated |
|---|---|---|---|
| Design page | Tied to specific configuration files | Error: the check fails and merges stop | Every time a described file changes |
| Module overview | One page per feature area | Info: listed in a report, nothing stops | When responsibility, entry points, boundaries or dependencies change |

In the tool's settings that is one line per check:

```yaml
drift_alerts:
  design_pages: fail       # detailed design pages
  area_overviews: report   # coarse module overviews
```

The informational list stays available for anyone who wants to review drift on purpose, for example before a larger change to an area.

We also decide how much documentation procedure a change needs by asking the tool which documents own the files first:

```text
$ trace owners src/billing/export.py
owner: overview/billing  module overview (coarse)
detailed documents: none
```

If the only owner is a coarse overview, the agent goes ahead without loading the tool's full instructions, which run to about 32 KB. If a detailed document owns the files, it follows the full change procedure for that document.

## What it cost, and when not to do it

A coarse overview can now drift without anyone being told at the moment it happens. That is the price. We accept it because an overview states only what changes rarely, and because the informational list keeps the drift visible to anyone who looks.

Do not lower the alert for documents that make precise claims: settings, limits, interfaces or anything a reader will act on without opening the code. Those need the strict check. If your code changes slowly, warnings on every document may be affordable, and you can skip the split.

Fingerprints in frontmatter also become shared state when several agents work in one checkout. Keeping recheck fingerprints off the coarse documents reduced that too (see [Parallel agents in one working copy fight over the same fingerprints](../agents/parallel-agents-share-one-bundle.md)). For where to start detailed documentation, see [Start where change happens](../adopt/start-where-change-happens.md).

## How we know

This is `anticipated`. The change counts were measured: about 720 undocumented files, about 540 of them changed, about 2,100 changes in 30 days, in one repository. The cost of rechecking on every change was a forecast from those counts. We set coarse drift to informational before running it as a warning, so we never paid that cost and cannot show its size.
