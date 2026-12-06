---
type: Practice
title: Migrate one directory at a time, reading each page
description: Do not convert an existing documentation tree in one scripted pass. Make each directory its own bundle, list the pages still to move, and move them in batches where someone reads every page and writes its description.
tags: [adoption, migration, descriptions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Migrate one directory at a time, reading each page

Make each top-level documentation directory its own bundle, and move pages into it in batches small enough that every page is read before its `description` is written. A scripted pass over the whole tree is faster, but it writes descriptions nobody checked against the page.

## What happened

When we decided to adopt OKF, about 360 existing pages had no OKF frontmatter: decision records, how-to pages, and a few smaller folders of team and project notes. A separate collection of about 1,000 reference cards needed the same treatment.

A script could have added `type`, `title` and `description` to every page in minutes. The `title` is easy to derive. The `description` is not: it is the sentence a reader sees in the index to decide whether to open the page (OKF v0.3 §8). A description generated without reading the page tells the reader what the file name already told them, or something wrong.

## What we did

**One directory, one bundle.** Each top-level directory under the documentation folder became a bundle with its own root `index.md`. A bundle may be a subdirectory of a larger repository, and a root `index.md` with frontmatter marks where it starts (OKF v0.3 §2, §3, §8.1).

```
docs/
  how-to/              <- bundle
    index.md
    restore-a-backup.md
  decisions/           <- bundle
    index.md
    0007-use-a-queue.md
  team/                <- bundle
    index.md
```

```markdown
---
okf_version: "0.3"
title: How-to pages
description: Step-by-step procedures for operating the system, one task per page.
---
```

**A backlog file.** We listed every page still to move, one path per line. Moving a page meant: read it, add the three keys, add its line to the bundle's index, delete its line from the backlog. The checker required full frontmatter on every page not in the backlog, so a migrated page could not slip back (see [Mixed bundles are valid](mixed-bundles-are-valid.md)).

```
# Pages not yet in OKF form. Delete a line when the page has
# type, title, description and a line in its bundle's index.
how-to/restore-a-backup.md
decisions/0007-use-a-queue.md
```

**Batches by directory.** We split the backlog into batches of about 30 to 60 pages, each one directory or a slice of one, and ran each batch as a separate task. In every batch an LLM agent read the pages one at a time and wrote each description from what the page said. The about 1,000 reference cards went in 8 batches of about 125. The batches were low-priority work that ran only on spare capacity, so they did not compete with other tasks.

![The backlog waited five days for spare capacity, then emptied in about 2.5 hours.](migrate-one-directory-at-a-time.svg)

The backlog barely moved for five days, then emptied in about two and a half hours once spare capacity appeared. The 1,000 cards finished the same day, their 8 batches landing within about 20 minutes of each other. The whole migration took six days from the decision. We kept file names and locations as they were (see [Keep paths stable](keep-paths-stable.md)).

When the backlog reached zero we deleted the file and the code that read it, so no new page can be parked there.

## What it cost, and when not to do this

- **Throughput is the speed of reading.** A batch of 60 pages costs 60 reads. That was the point, but budget for it.
- **Indexes grow by one line per page.** Two of our indexes passed 200 lines. See [Indexes grow](../index-and-log/indexes-grow.md).
- **The backlog is a temporary exception.** It is safe only if you delete it when it is empty.

If you have a few dozen pages, skip the backlog and batches and convert them in one sitting, still reading each page. If your descriptions can be copied from an existing field that someone already wrote by hand, such as a summary line, a scripted pass loses less, but check a sample first. The reasoning for reading every page is on [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md).

## How we know

Experienced, not measured as an experiment. The page counts come from the history of the backlog file: about 360 lines on the day we decided, zero six days later. This part we counted from the history: the backlog held about 360 lines on the day we decided and about 360 five days later. The eight batches of pages, 28 to 61 pages each, were committed between the first and the last within about 2 hours 20 minutes on one afternoon, and the eight card batches of about 125 within about 20 minutes. The migration commits renamed 0 files and deleted 0 body lines. We did not compare against a scripted conversion, so we cannot say how many generated descriptions would have been wrong. A comparison of read and scripted descriptions on a sample of pages is possible, but we have not run it, so the central claim stays `experienced`.
