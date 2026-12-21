---
type: Practice
title: "OKF migration batches: migrate one directory at a time, and check what the script generated when you cannot"
description: "How to migrate a large set of Markdown to OKF: move pages in batches where someone reads each one and writes its description. When a deadline forces one scripted pass, check that every source line landed in some document; about 640 template descriptions and about 840 broken links appeared in one move of about 1,000 documents."
tags: [adoption, migration, descriptions]
x-okfbp-nav-title: "Migrate one directory at a time"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF migration batches: migrate one directory at a time, and check what the script generated when you cannot

Make each top-level documentation directory its own bundle, and move pages into it in batches small enough that every page is read before its `description` is written. If the old location must be emptied by a deadline and a single scripted pass is the only way, you can still prove that no content was lost. What you cannot prove that way is the quality of what the script wrote itself: descriptions, titles and links.

## What happened

When we decided to adopt OKF in our largest repository, about 360 existing pages had no OKF frontmatter: decision records, how-to pages, and a few smaller folders of team and project notes. A separate collection of about 1,000 reference cards needed the same treatment.

A script could have added `type`, `title` and `description` to every page in minutes. The `title` is easy to derive. The `description` is not: it is the sentence a reader sees in the index to decide whether to open the page (OKF v0.3 §8). A description generated without reading the page tells the reader what the file name already told them, or something wrong.

Not every bundle we later looked at could wait. Of about 20 project bundles, the largest (about 1,400 documents) started with a move of about 1,000 documents in one night, by one script run. The project had decided that its two public code repositories would no longer hold development documents, and the documents were deleted there about six minutes after the import. About 15 more bundles were created in one batch, from wiki pages and from records pulled out of tickets.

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

![The backlog waited five days for spare capacity, then emptied in about 2 hours 20 minutes.](migrate-one-directory-at-a-time.svg)

The backlog barely moved for five days, then emptied in about 2 hours 20 minutes once spare capacity appeared. The 1,000 cards finished the same day, their 8 batches landing within about 20 minutes of each other. The whole migration took six days from the decision. We kept file names and locations as they were (see [Keep paths stable](keep-paths-stable.md)).

The backlog's length, counted from its history, went from about 360 to about 355 over five days, then to about 175 in three batches within half an hour (60, 60 and 61 pages), and to 0 in five more batches within five minutes (33, 36, 40, 38 and 28 pages).

We did not delete the file at the first zero. Another directory joined the bundle about 3.5 hours later, and the file filled again. We deleted the file, the code that read it and the command that moved pages out of it together, once every place we planned to move was done, about 5 hours after the first zero. After that no new page can be parked there. The details are on [Mixed bundles are valid](mixed-bundles-are-valid.md).

## When one pass is the only option

The bundle that moved about 1,000 documents in one night did it with a single-use import script and a check written with it:

- **Line assignment.** About 200 pages that were one file each were copied with the body unchanged, and the check compared them byte for byte with the originals. Two requirement tables and a few scenario files were split into about 420 documents, one per row or scenario, and the check confirmed that each of the about 1,600 source lines landed in exactly one document. IDs and priorities were kept as they were.
- **A record of the mapping.** The script wrote out the old path of every document and every line in the code that mentioned a document, before those mentions were removed.

The check worked for what it covered: no source line was lost. Everything the script had to invent broke instead:

- **Descriptions.** About 640 documents got a template description that names where the row came from and says nothing about its content.
- **Titles.** About 200 requirement titles were cut from the first words of the row and end in an ellipsis. In five of them the cut fell inside a Markdown link. The tool that writes index lines and trace sections uses the title as link text, so those index lines no longer read as links, and our checker reports the trace sections but not the index lines.
- **Links.** About 840 relative links in bodies pointed at the old repository layout. They were fixed five days later, by one commit that changed about 500 documents.

The bundles created from tickets and wiki pages show the same split. The wiki pages were copied unchanged and checked line for line. The ticket records were new text: about 630 tickets yielded about 1,060 items, about 130 were dropped as already present, and about 930 went into about 80 documents marked as derived and unreviewed. In six small bundles, all 25 of these documents carry the same template description. What happened next varied: in one bundle all 17 of them were later edited, and in another 8 of 10 were never touched again.

```
# Checks for a one-pass import (the names are made up)
for page in copied_pages:           assert bytes(page.body) == bytes(source(page))
for line in split_sources.lines():  assert count(documents_containing(line)) == 1
report: generated descriptions, titles cut short, relative links that do not resolve
```

## What it cost, and when not to do this

- **Throughput is the speed of reading.** A batch of 60 pages costs 60 reads. That was the point, but budget for it.
- **Indexes grow by one line per page.** Two of our indexes passed 200 lines. See [Indexes grow](../index-and-log/indexes-grow.md).
- **The backlog is a temporary exception.** It is safe only if you delete it when it is empty.

If you have a few dozen pages, skip the backlog and batches and convert them in one sitting, still reading each page. If your descriptions can be copied from an existing field that someone already wrote by hand, such as a summary line, a scripted pass that copies it is less likely to write a wrong description, but check a sample first. The reasoning for reading every page is on [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md).

Choose one pass when the old location must be emptied quickly, for example because documents have to leave a public repository. Then check the line assignment, and list the generated descriptions, cut titles and unresolved links as work still to do, instead of assuming the import is finished. The two-stage handover we used for that kind of move is on [Moving documents out of a public repository](moving-documents-out-of-a-public-repository.md).

## How we know

The directory-by-directory migration is experienced, not measured as an experiment. The page counts come from the history of the backlog file: about 360 lines on the day we decided, still about 360 five days later, and zero six days later. The eight batches of pages, 28 to 61 pages each, were committed between the first and the last within about 2 hours 20 minutes on one afternoon, and the eight card batches of about 125 within about 20 minutes. The migration commits renamed 0 files and deleted 0 body lines.

The one-pass side is measured in other bundles. We looked at about 20 project bundles in the same organization. From the bundle files and their history we counted template descriptions found by a text search, titles ending in an ellipsis, and broken body links from the checker's output and the fixing commit. For the ticket records we also counted how many commits touched each document after it was created. The line-assignment result is what the import's own check reported; we read that report and did not rerun the check. We did not compare read and scripted descriptions on the same pages, so we cannot say how many generated descriptions in a directory-by-directory move would have been wrong. Your counts will depend on how much of each document a script has to invent. The batch sizes and times in the backlog's history come from counting its lines at each commit that changed it.
