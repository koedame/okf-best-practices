---
type: Practice
title: Document where change happens first, then cover the rest coarsely
description: Do not try to write detailed documents for a whole codebase at once. Add detailed documents where code is changing, cover the rest with coarse overviews whose drift is listed rather than flagged, and leave records that do not follow code out of the code-tracking bundle.
tags: [adoption, scope, traceability]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Document where change happens first, then cover the rest coarsely

When you start tying documents to code, write detailed documents only where the code is changing. Cover everything else with coarse overview documents that do not ask for a review every time their code moves. Leave out documents that were never meant to follow code.

## What happened

We added a traceability tool that keeps OKF documents linked to the source files they describe and reports when a linked file changes. The codebase had about 730 files and no such documents. In the previous 30 days, about 540 of those files had changed, about 2,100 times in total.

We expected two problems if we documented everything in detail at once. Reviewing that many new documents would not keep up. And with that much change, every commit would raise "code changed, check the document" findings, on almost every task, for documents nobody had asked for.

## What we did

We decided in two steps, on the same day.

**Step 1: detailed documents where change happens.** Requirements, architecture and design documents were added only for the area a task was changing. We rejected covering the whole codebase with coarse architecture documents at this stage. Parallel tasks would have triggered "code changed, document did not" findings on every change and competed to update the same fingerprints in the same frontmatter.

**Step 2: coarse overviews over everything else.** About 720 files were still not linked to any document, and for those nobody could tell which feature a file belonged to. So we covered all of them with one overview document per feature, marked as coarse, with the code as the source of truth:

```yaml
---
type: Module Overview
title: Reminder delivery
description: Schedules reminders and sends them through the notification queue. Entry points, boundaries and dependencies only.
x-acme-detail: overview
x-acme-written-from: code
x-acme-covers: [src/reminders/, src/queue/sender.py]
---
```

For these documents, a change in linked code is listed as information, not raised as a warning. An overview is edited only when the feature's responsibilities, entry points, boundaries or dependencies change. Detailed design documents keep the strict rule: if their code changes, the check stops the change until someone updates or confirms the document.

![Strict tracking applies only where code is changing; the rest is covered coarsely or not tracked against code at all.](start-where-change-happens.svg)

**Not every document follows code.** We moved only about 16 design pages into the code-tracking bundle. Decision records stayed where they were: they record a decision and do not change afterwards. How-to pages, research notes and project material stayed too, in ordinary OKF bundles. Tracking them against code would only produce findings nobody needs to act on. See [Don't copy what is already cited](dont-copy-what-is-already-cited.md).

We also considered and rejected:

| Option | Why not |
|---|---|
| Cover everything coarsely and review on every change | Documents stay fresh, but nearly every task pays for a review |
| Document only the about 170 core files | The owners of the remaining about 550 files stay unknown |

## What it cost, and when not to do this

- **Overviews go stale in detail.** No check stops them from drifting. Anyone reading one must confirm details in the code.
- **Coverage looks better than it is.** Every file belongs to some document, but most documents are coarse. Mark them so, and make reports show coarse and detailed coverage separately.
- **Two rules to explain.** Contributors need to know which documents block and which only inform.

If your codebase is small or rarely changes, document it in detail once and skip the coarse layer. How to treat drift warnings on coarse documents is on [Coarse documents, coarse alerts](../staleness/coarse-documents-coarse-alerts.md).

## How we know

Anticipated. We chose this before documenting the codebase and never ran the all-detailed alternative, so we cannot show what its review load would have been. The file counts and change counts come from the repository history over 30 days.
