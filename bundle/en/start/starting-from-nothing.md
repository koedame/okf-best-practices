---
type: Practice
title: "OKF new project: start a bundle from nothing as a marked draft, and turn every check on when code and tests arrive"
description: "How to start an OKF bundle in a project with nothing to migrate. In one such project, 84 documents were written in 13 minutes and none of the 54 requirements had a test design. Mark such a bundle as a draft, rebuild its indexes in the same change, and turn every check on once code and test results are linked; one bundle did that about 22 hours in."
tags: [adoption, checks, drafting]
x-okfbp-nav-title: "Starting from nothing"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF new project: start a bundle from nothing as a marked draft, and turn every check on when code and tests arrive

[A first bundle](your-first-bundle.md) starts from a directory you already maintain. A new project has no such directory. Three of our project bundles were written from nothing, before or alongside the first code. They filled up within minutes or days, their checks had nothing yet to check against, and the indexes fell behind the documents while the code moved ahead of them.

## What happened

**84 documents in 13 minutes, none of them checked.** One bundle was created with a configuration of four files and a mark in that configuration saying it was still being drafted. Within 13 minutes three commits added 84 documents: 9 owners and needs, 54 requirements, and 21 acceptance test designs, decisions and open questions. At the point we counted it, the checker gave 54 warnings because no requirement had a test design. The tool's release check counted 51 requirements and said all 51 were unverified; we did not check why it counted 51 and not 54. None of the 8 needs had been validated, and none of the 62 documents waiting for a review had one.

**The indexes were not rebuilt, and the main branch went red.** The commits that added the documents did not rebuild the indexes or the generated trace sections. A check on the main branch failed and blocked an unrelated change from merging. Twenty minutes after the bundle was created, one commit rebuilt them and touched 83 documents. That one rebuild accounts for 41.3% of the 201 document changes in the bundle's history. We did not measure how long the main branch stayed red.

**Then the bundle nearly stopped.** It had 86 documents 27 minutes after it was created, and the same 86 when we counted it about five hours later. On the same day the project's drafts and materials took 28 commits and its public repository 31, against 9 for the bundle. The documents written in the first minutes stayed as they were. Twelve smaller bundles filled from existing material froze the same way; see [Bundles filled from what there was to copy froze on the day they were created](../adopt/bundles-that-froze-on-day-one.md).

**A draft mark, removed when the evidence was there.** A project with a physical device started its bundle with the same draft mark: 29 files of needs, requirements and open questions, and no code or tests. About 22 hours later, the code for the first three milestones and the results of unit, emulator and browser tests were linked, and the checker showed 0 warnings. The mark was removed then, with the reason left as a comment in the configuration. The warnings stayed at 0 afterwards.

**Writing the bundle ahead of the code.** In another new project, the bundle's first commit came 9 minutes before the first commit in the code repository. The first bulk commit added 84 documents, and the first implementation was merged about 10.5 hours after the bundle was created. All of the bundle's about 210 documents were added within 7 days. Over 9 days the bundle took 155 commits that were not tool updates, and the code repository took 79. Every one of the 52 code files ended up linked to a document. The checker still reports 6 places where a specification was written after its code, and 7 open questions ask to bring documents in line with code that had already been released or merged. For one release the specification was written before the implementation, its documents were marked as in progress, and the mark was removed when the work was built. After that the documents were realigned to the merged code.

## What we did

- **Mark the bundle as a draft from its first commit.** The first two bundles above did. The one where the mark came off had a condition for it: code and test results linked, and the checker clean. Remove the mark when the condition is met, and leave the reason next to the setting.
- **Rebuild the indexes in the same change that adds the documents.** A bulk commit that leaves the indexes behind fails the next check, and that check may stop other people's work. See [Create documents in bulk without reloading the bundle each time](../scale/bulk-creation.md).
- **Mark specifications written ahead of the code as in progress,** and take the mark off when the code exists. While the mark is on, a gap between a document and the code reads as expected, not as drift.

## What it costs, and when not to do it

A draft mark lowers checks, so it hides real gaps for as long as it stays. The checker does not say when to remove it. In the first bundle the mark was still on when we counted it, under five hours after creation; in the second it came off after about 22 hours because the condition was written down.

Writing ahead of the code means rewriting toward it. The project that wrote first had nearly twice as many bundle commits as code commits, and still kept a queue of questions about aligning documents with code that had shipped.

If your project already has documents, do not start from nothing. Follow [Your first bundle](your-first-bundle.md) and move one directory you maintain.

## How we know

Measured, once per bundle. We counted three project bundles that were started for new projects, from their version-control history and from the tool's checker and status output, each at one point in time. The first bundle was less than five hours old when counted, so it has one day of history. The second and third had 7 to 9 days. Document counts per commit and per day, commit counts in the code repositories over the same days, and the checker's warnings are measured. We did not time how long people or agents spent writing, did not measure how long the main branch stayed red, and did not compare these projects with projects that started by migrating documents.
