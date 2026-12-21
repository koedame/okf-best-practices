---
type: Pitfall
title: "OKF frozen bundles: bundles filled from what there was to copy froze on the day they were created"
description: "Why an OKF bundle written in one batch from existing records stops growing. Twelve small bundles were written from tickets and wiki pages and then stopped; in six, all 41 documents were created within 11 hours and none was added in the next 7.5 days, while their code moved on and some documents fell behind it."
tags: [adoption, migration, staleness]
x-okfbp-nav-title: "Bundles frozen on day one"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frozen bundles: bundles filled from what there was to copy froze on the day they were created

A bundle written in one batch from existing records can stop on the day it is written. The kinds of document it holds are the kinds the source happened to have, so changes in the code that no document type covers leave no trace. If those documents are also not tied to code, no check notices when they fall behind.

## What happened

About 20 project bundles share one traceability tool. Twelve of them are small, 4 to 11 documents each. They were created in one batch for repositories that had no bundle yet, and filled from what there was to copy: wiki pages, copied unchanged, and records pulled out of tickets by a script. Legal and security notes were added the same night.

Then they stopped:

- **No new documents.** In six of the bundles, all 41 documents were created within 11 hours of the bundles' creation. In the following 7.5 days not one document was added. After the first day, only the legal notes and the security requirements of two bundles changed in their text.
- **Holding areas that never emptied.** Each ticket record started with a line saying that items moved into requirement, design or decision documents would be deleted from it. Across six bundles, those 25 records held 193 items, and 7.5 days later every one was still there. In the other six bundles, 24 of 32 such records were committed once and never again. None of the twelve bundles has a requirement, design or decision document to move items into.
- **Code that moved on.** The code in those repositories gained about 70 commits after the bundles were created. No document in the twelve bundles names a code file.

Some documents fell behind the code:

- **A premise gone within two hours.** A legal note described a design file as containing no embedded images. 1 hour 39 minutes after the note was written, a code commit deleted that file. The note still describes it.
- **One fact in two documents, one updated.** A project published its repository. Its security requirements document recorded the publication 9.4 minutes later. Its threat model, in the same bundle, still says the repository is private. The two documents do not link to each other.
- **A kind of change with no document type.** One bundle had no security document, because there was no wiki page to copy one from. Its code took three dependency-safety changes that week, and two other bundles recorded the same kind of change in their security documents. In this bundle the changes are recorded nowhere.

No check reported any of this. The documents do not name code files, so code changes raise no staleness finding for them, and the organization's separate staleness detector excludes the folder where project bundles live. The bundles' own checks stayed green because their rules had nothing to apply to; see [Zero subjects is not a pass](../checks/zero-subjects-is-not-a-pass.md).

The same pattern appears in two more bundles of the same batch: in one, 7 of 10 ticket records were never changed; in another, all seven ticket records stayed as written while the code of the tool they describe gained about 500 commits.

## What we did

Not fixed yet. Nothing has changed in the frozen bundles: the ticket records are still in place, and the threat model and the legal note still state what is no longer true.

Two kinds of document did keep up, and they show what worked:

- **Records a tool writes.** Security check records, written by a tool after a code commit, landed 1 to 11 minutes after the commit in six bundles.
- **A document a rule ties to a task.** A bundle that holds the runtime architecture of a web application has a rule that the architecture document is updated in the same task as an infrastructure change. After the two such changes we could time, it was updated about 2 minutes and 25 seconds after each merge.

## What it costs, and how to avoid it

- **Documents that read as current.** A frozen document carries no mark of age. Its last change may be a frontmatter rewrite that makes it look recent.
- **Fixed costs without the benefit.** In the six bundles, the configuration file alone is 86 or 87 lines, against 4 to 9 documents.

To avoid it:

- **Decide the document types from the code, not from the source.** If the code has dependencies, it needs somewhere to record dependency decisions, whether or not a wiki page existed.
- **Give holding areas an owner and a date.** A record that says "move these items, then delete them" needs a document type to move them into and a task that does it.
- **Tie each document to code, or to a task.** A document tied to code files gets staleness findings. A document that cannot be tied to code needs a rule like the architecture one above, or a tool that writes it.
- **If none of that is worth it, do not create the bundle.** See [When not to use OKF](../start/when-not-to-use-okf.md). Where to start instead is on [In an existing codebase, document where change happens first, then cover the rest coarsely](start-where-change-happens.md).

## How we know

Measured, from the bundles' files and git history, about a week after they were created. We counted documents per day and the day each was created, the lines starting with a list marker in each ticket record at creation and today, commits per document, and code commits in each repository after the bundle's creation, from local copies that were not refreshed. The documents that fell behind were found by pairing code commits with document commits by their messages; we found 13 pairs in six bundles, so other gaps may exist. The time gaps are committer times. We did not record whether anyone opened these documents, so we cannot say whether a frozen document misled a reader.
