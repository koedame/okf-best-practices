---
type: Pitfall
title: Changes without a fresh stamp turned the main branch red for 2 hours 39 minutes
description: Two commits changed a configuration file without re-recording the hash on the pages that describe it, and every full test run failed for 2 hours 39 minutes. Run the staleness check after rebasing, at the step that pushes to main, and stop only on lines about files this change touched.
tags: [checks, ci, staleness, incident]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Changes without a fresh stamp turned the main branch red for 2 hours 39 minutes

If a check compares a page against the hash of a file it describes, the hash has to be recorded again whenever the file changes, and it has to be right on the commit that actually lands, after any rebase. Ours was checked in the test suite but not at the step that pushes to the main branch. Two commits slipped through and every full test run failed for 2 hours 39 minutes.

## What happened

Our design-records bundle describes the system's configuration. Each design page lists the configuration files it describes, and a checker we wrote stores a hash of each file. "Stamping" a page means reading it again, fixing it if needed, and recording the current hashes. If a file's hash no longer matches, the test suite fails and names the page.

An agent working on a task updated design pages for a change it was making. It then made two more commits that changed only a configuration file. Neither commit stamped the pages that describe that file. The agent's closing report said it had updated and stamped the design pages, which was true of the earlier commit but not of the two configuration-only commits.

![Two unstamped commits kept every full test run red for 2 hours 39 minutes; the red ended by chance, and the fix moved the check to the step that pushes.](unstamped-changes-break-main.svg)

- **What failed:** one test, the one that compares design pages with the configuration files they describe. It named each page that was behind.
- **For how long:** 2 hours 39 minutes, from the first unstamped commit until the next commit that recorded fresh hashes.
- **What it stopped:** every full test run during that window failed on this one test. Other work running the full suite had to stop and find out whether the failure was its own or already there.
- **What it did not break:** the running system. The configuration change worked; only the record that the pages had been checked against it was missing.

The red did not end because anyone fixed it. An unrelated change touched the same configuration file for its own reason, and whoever made it read the pages, found nothing to change, and stamped them. By the time someone looked at the failure, the test already passed and the pages needed no edits.

## Why the stamp went stale

A stamp is a hash of the file's bytes. Anything that changes those bytes after the stamp invalidates it:

- a later commit to the same file, which is what happened here,
- rebasing onto someone else's change to the same file.

In both cases the person or agent believes the stamp is done, because it was done, on an earlier version of the file.

## What we did

The tool that lands changes on the main branch now runs the checker after it rebases and before it pushes. If any reported line names a file that this change touched, it does not push.

```text
land(change):
    base = fetch_main()
    rebase(change, onto=base)
    touched = files_changed(base, HEAD)
    report = run("check-bundle")
    mine = [line for line in report.lines if mentions_any(line, touched)]
    if report.failed and mine:
        print("Pages describing files you changed are not stamped:")
        print(mine)
        print("Read each page, fix it, stamp it, add a log line, then land again.")
        exit(1)            # main was not changed
    push(HEAD, to=main)
```

Two choices in that sketch matter:

- **It runs after the rebase**, on the commit that will actually land, not on the commit as the author last saw it.
- **It only stops on your own files.** If main is already red because of someone else, this change still lands. Stopping everyone for one person's miss is its own failure ([Don't block unrelated work](dont-block-unrelated-work.md)).

We added three tests for the landing tool: an unstamped configuration change stops with a nonzero exit code and main does not move; the same change with a fresh stamp lands with exit code 0; someone else's unstamped change does not stop a change that touched no configuration file.

## A second case, and a gap that remains

About a week later, a change to the body of a document outside the design pages landed without a stamp. The nightly full run failed. The checker had only been enforcing stamps on the design pages; other documents' errors were not reported. We extended it to report errors, not warnings, for those documents too.

A direct push to main does not go through the landing tool, so it is not stopped. We wrote that limit into the checklist rather than claim the path is closed.

## How we know

This happened, and the times come from the commit history. We did not measure how much time other work lost during the red window; we know only that every full run in it failed and that other work had to stop and investigate.

This part was measured by replaying the main branch commit by commit over the whole period the hash scheme was in use, about 430 commits in 2.7 days, and recomputing every recorded hash at each commit, as the test does. The window in this story was 2 hours 39 minutes, and about 17 commits landed on the main branch while it was red. It was not the only one: main was red 15 times in those 2.7 days. Eleven of those lasted under 20 seconds, because a later commit in the same push stamped the pages. Four lasted a minute or more: this one, and three of 1.8, 5.6 and 10.5 minutes. This one came before the landing check went in, and the other three after it, so the check did not end red windows, but none after it lasted more than about 11 minutes. The history does not show which path those three changes took to the main branch. The test logs from that period are gone, so we could not count failed full runs. For the general approach of stopping by machine instead of by checklist, see [Enforce with checks, not prose](enforce-with-checks-not-prose.md).
