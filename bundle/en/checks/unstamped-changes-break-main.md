---
type: Pitfall
title: "OKF staleness stamps: changes without a fresh stamp turned the main branch red for 2 hours 39 minutes"
description: "What happens when an OKF change skips the staleness stamp: two commits changed a configuration file without re-recording the hash on the pages that describe it, and every full test run failed for 2 hours 39 minutes. In bundles that no test checked, the same miss turned nothing red, and errors stayed 3 and 7 days until an unrelated change cleared them. Run the staleness check after rebasing, at the step that pushes to main, and stop only on lines about files this change touched."
tags: [checks, ci, staleness, incident]
x-okfbp-nav-title: "Unstamped changes broke main"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF staleness stamps: changes without a fresh stamp turned the main branch red for 2 hours 39 minutes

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

## In bundles with no gate, the same miss turned nothing red

Everything above happened in our main bundle, where the test suite runs the checker. We later looked at about 20 project bundles that use the same tool and the same stamps, but that no test, landing step or upgrade gate checks for errors. There, a missing stamp does not turn anything red, and that turned out to be worse.

- **Six small bundles, one hand-added line each.** Someone added the same requirement line by hand to a security record in six small bundles. Three of the six edits landed without a stamp. Each error went away 11 to 37 minutes later, only because another commit stamped the page. About three and a half days later, a second hand edit to one of those records also landed without a stamp. That error stayed for about 3 days and 7.5 hours. Nobody fixed it on purpose: an unrelated task that changed how links were written in the same bundle stamped the page along the way. Until then, the page's recorded date was the old one, so the earlier review of that page still looked valid.
- **Another small bundle, about seven and a half days.** A person corrected a note by hand and did not stamp it. The error stayed for about 7 days and 15 hours. It ended when an unrelated change to the same bundle's check settings stamped the note.
- **Tools stamped; people forgot.** Across those six bundles, 28 commits changed document bodies in a single bundle. Of the 13 written by tools, such as the tool that records a security check, 0 left a page unstamped. Of the 15 written by hand, 4 did.
- **A separate stamp step leaves a gap even when nobody forgets.** In one more small bundle, a person edited a note by hand twice and stamped it in a separate commit each time, 36 seconds and 8 seconds later. For those seconds the main branch held a version whose body and hash disagreed. The tools that write pages stamp in the same commit as the edit; hand edits did not.

In the main bundle the miss cost 2 hours 39 minutes of red runs and was over the same day. Outside it, the same miss cost nothing visible, and the errors stayed for days. In both places the error ended by chance, when someone touched the same pages for another reason. We have not yet changed anything in those bundles. What would close the gap is making the stamp part of the same step as a hand edit, as the tools already do, and having something read checker errors in every bundle ([Someone must read the result](someone-must-read-the-result.md)).

## How we know

This is `measured`: the times below come from replaying the commit history and running the checker at each commit. We did not measure how much time other work lost during the red window; we know only that every full run in it failed and that other work had to stop and investigate.

This part was measured by replaying the main branch commit by commit over the whole period the hash scheme was in use, about 430 commits in 2.7 days, and recomputing every recorded hash at each commit, as the test does. The window in this story was 2 hours 39 minutes, and about 17 commits landed on the main branch while it was red. It was not the only one: main was red 15 times in those 2.7 days. Eleven of those lasted under 20 seconds, because a later commit in the same push stamped the pages. Four lasted a minute or more: this one, and three of 1.8, 5.6 and 10.5 minutes. This one came before the landing check went in, and the other three after it, so the check did not end red windows, but none after it lasted more than about 11 minutes. The history does not show which path those three changes took to the main branch. The test logs from that period are gone, so we could not count failed full runs. The project bundles were counted once. For six small bundles we took every commit that changed a document body, recreated the bundle at each one, and ran the checker on it, 28 commits specific to one bundle plus 6 shared ones. We ran today's release of the checker, not the release of the day, on those past commits. For the bundle with the seven-and-a-half-day error, we ran seven releases of the checker on the page, and all of them report the error. The 36-second and 8-second gaps come from commit times; we did not check whether any checker ran inside them. We have not counted how often people read these bundles. "Nobody fixed it on purpose" is read from the subject and scope of the commit that cleared each error, not from the record of the work.

We counted again about a week later. We ran today's checker on 23 of the 24 project bundles (one could not be copied with the repository it describes). None had an unstamped page. A test edit to one page in a copy was reported, so the check still finds the miss. We then searched the history of the two bundles that still had errors at the first count, running the checker at each commit. The two durations above come from that search: the last commit with the error and the first without it.

For the general approach of stopping by machine instead of by checklist, see [Enforce with a check, not only prose](enforce-with-checks-not-prose.md).
