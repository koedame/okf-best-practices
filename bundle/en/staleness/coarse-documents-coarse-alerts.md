---
type: Practice
title: "OKF staleness warnings: coarse documents get informational drift notices, not warnings"
description: "What severity should OKF staleness give drift on coarse module overviews? We covered about 720 undocumented files with them, and about 540 of those had changed about 2,100 times in the previous 30 days. A replay of the next two weeks showed that drift warnings would have asked about 7 in 10 tasks for a recheck, and only about 2% of those rechecks came with an edit to the overview, so drift on coarse documents is informational and only detailed design pages block."
tags: [staleness, drift, granularity]
x-okfbp-nav-title: "Coarse documents, coarse alerts"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF staleness warnings: coarse documents get informational drift notices, not warnings

The alert a document raises when its code changes should match how detailed the document is. A one-page overview of a feature area does not become wrong every time a file in that area changes. If it warns on every change, every task pays for a recheck that almost never finds anything.

## What happened

We wanted documentation to cover all of our code, not only the parts already described. Our traceability tool records, for each document, a fingerprint of the code it describes, and reports drift when that code changes. Most of the code had no document. Covering it in detail at once was out of reach, so we wrote coarse module overviews: one per feature area, stating its responsibility, entry points, boundaries and dependencies.

Before turning on drift for those overviews, we counted how often their code changed. Of about 720 files that had no document, about 540 had changed in the last 30 days, about 2,100 changes in total. With drift as a warning, most tasks that touched the code would have been asked to reread an overview and confirm it, spending people's time and agents' tokens on a page that almost never needed an edit.

After two weeks with the overviews in place, we replayed the main branch to see what warnings would have cost. About 1,500 commits changed code. About 850 of them, 56%, touched a file owned by an overview, and they came from about 580 of the about 810 tasks behind those commits, 71%. Counting one recheck per overview per commit, that is about 2,600 rechecks in two weeks. In only about 50 of them, 1.9%, did the same commit change the overview's text. Over the whole two weeks the overviews' text changed about 100 times, about 4% of the rechecks a warning would have asked for.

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

Fingerprints in frontmatter also become shared state when several agents work in one checkout. Keeping recheck fingerprints off the coarse documents reduced that too (see [Parallel agents, one bundle](../agents/parallel-agents-share-one-bundle.md)). For where to start detailed documentation, see [Start where change happens](../adopt/start-where-change-happens.md).

## How we know

We measured it by replaying history, not by running the warning. The first counts were taken before we chose the alert level: about 720 undocumented files, about 540 of them changed, about 2,100 changes in 30 days, in one repository. Two weeks after the overviews went in, we replayed every commit on the main branch in that period, about 3,200 commits, and at each commit took the files every overview owned at that point. We counted the commits and tasks that touched an owned file, the rechecks a warning would have raised, and how many of those commits also edited the overview's text.

Two limits. An edit in the same commit is a stand-in for "the recheck found something": nobody actually did the rechecks, so we cannot say how many would have ended in "no change needed". And we did not measure the time or tokens a recheck takes. The shares depend on how fast your code changes and how large your overview areas are.
