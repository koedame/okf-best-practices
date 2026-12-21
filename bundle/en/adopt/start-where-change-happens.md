---
type: Practice
title: "OKF existing codebase: document where change happens first, then cover the rest coarsely"
description: "Where to start when you add OKF documents to an existing codebase. Add detailed documents where code is changing, cover the rest with coarse overviews whose drift is listed rather than flagged, and leave records that do not follow code out of the code-tracking bundle. Twelve small bundles that started from what there was to copy gained 0 detailed documents while their code moved."
tags: [adoption, scope, traceability]
x-okfbp-nav-title: "Start where change happens"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF existing codebase: document where change happens first, then cover the rest coarsely

When you start tying documents to an existing codebase, write detailed documents only where the code is changing. Cover everything else with coarse overview documents that do not ask for a review every time their code moves. Leave out documents that were never meant to follow code. A new project with no code yet is a different case: there, writing the documents first and tying every file as it appears has worked.

## What happened

We added a traceability tool that keeps OKF documents linked to the source files they describe and reports when a linked file changes. The codebase had about 730 files and no such documents. In the previous 30 days, about 540 of those files had changed, about 2,100 times in total.

We expected two problems if we documented everything in detail at once. Reviewing that many new documents would not keep up. And with that much change, commits would keep raising "code changed, check the document" findings for documents nobody had asked for. We later replayed the history: about half of all tasks would have raised one, against 8% under the design we chose (see How we know).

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
| Cover everything coarsely and review on every change | Documents stay fresh, but about half of all tasks pay for a review |
| Document only the about 170 core files | Nothing records which document covers the remaining about 550 files |

## What other bundles did

We later looked at about 20 project bundles that use the same traceability tool. Three patterns stand out.

**Documents placed where there was something to copy.** Twelve small bundles (4 to 11 documents each) were created in one batch. Their documents sit where source material existed: records pulled out of tickets, copied wiki pages, legal and security notes. None of them holds a requirement, design or test design, and no document names a code file. After the bundles were created, the code in those repositories moved on by about 70 commits in total, and not one detailed document was added. The documents that kept up were single lines in records: security check records written by a tool, and a few legal and security lines edited in the same task as the code change, between 0.3 and 11 minutes after the code commit. What that left behind is on [Bundles filled from what there was to copy froze on the day they were created](bundles-that-froze-on-day-one.md).

**A new project that wrote the documents first.** One project created its bundle 9 minutes before the first commit in its code repository. In the first 7 days it wrote about 210 documents, from needs and requirements down to test designs, and tied each code file to a document as it appeared: today 52 of 52 code files are tied. It paid for writing ahead of the code. Seven of its open questions are of the form "change the document to match code that is already merged or released", and its checker lists 6 documents that have not been re-read since a decision above them changed, and 2 whose code changed after their last confirmation. There was no existing code to cover coarsely, so the two-step order above did not apply.

**Records that do not follow code, kept in the code-tracking bundle anyway.** Two bundles went against the last rule. One moved its wiki pages, legal and security notes and planning notes into its code-tracking bundle, which now holds 12 such records among 92 documents. In the other, all 20 documents are records of that kind, with no links to code and no test designs, and the tool's health report calls its shape sustainable. We found no harm in the first bundle. In the second, 8 of the 10 records written from tickets were never touched after the day they were created, and no check looks at them.

## What it cost, and when not to do this

- **Overviews go stale in detail.** No check stops them from drifting. Anyone reading one must confirm details in the code.
- **Coverage looks better than it is.** Every file belongs to some document, but most documents are coarse. Mark them so, and make reports show coarse and detailed coverage separately.
- **Two rules to explain.** Contributors need to know which documents block and which only inform.

If your codebase is small or rarely changes, document it in detail once and skip the coarse layer. If the project is new and has no code yet, you can write requirements and designs first and tie each file as it is created, but expect to rewrite parts of them to match the code that ships. If you are filling a bundle from tickets or a wiki, do not count that as documenting where change happens: the source decides where those documents land, not the code. How to treat drift warnings on coarse documents is on [Coarse documents, coarse alerts](../staleness/coarse-documents-coarse-alerts.md).

## How we know

We chose this before documenting the codebase and never ran the all-detailed alternative. Afterwards we replayed the repository history to count how often each design would have asked for a review.

- **What we counted.** For every commit in the 30 days before the decision, the code files it changed. We grouped commits into tasks by the task number in the commit message, about 810 tasks. Under "every file has a detailed document", any task that changed code would have raised a finding. Under the chosen design, only a task that changed one of the 11 files with strict design documents would.
- **Result before the decision.** 52.7% of tasks (28.7% of commits) changed code and would have raised a finding under the all-detailed design. 8.0% of tasks (4.6% of commits) touched a strictly tracked file.
- **Result in use.** In the about two weeks after the decision, about 1,150 tasks: 55.4% changed code, and 10.8% touched a strictly tracked file.

So the all-detailed design would have asked for a review on about half of all tasks, not on almost every task as we first expected, and 6.6 times as often as the design we chose. This counts tasks that would raise a finding, not the time a review takes. The code scope and the strict file list are the ones in force on the day of the decision, the numbers come from one repository with a small team and many parallel agent tasks, and a slower-moving codebase will show lower rates. The file counts in "What happened" come from the same history.

The other bundles were counted from their files and history, about a week after most of them were created. For the twelve small bundles: document types, documents that name code files (0), documents added after the first day (0), and code commits in their repositories since the bundles were created, from local copies that were not refreshed. For the new project: documents per day, code files tied to documents, and the titles of its open questions. For the two bundles with records that do not follow code: document types and how many commits touched each document after it was created. Pairs of code and document changes were matched by hand from commit messages, so only the pairs we found are counted.
