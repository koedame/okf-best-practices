---
type: Practice
title: "OKF log.md writing: in 16 changes, LLM log writers with the commit message kept the reason in 41 of 48 lines and those with the diff alone in 27; the gap came from 5 changes and missed our preset bar"
description: "How to keep an OKF log.md: one prose line per structural change, written in the change itself. In a test, writers without the commit message lost the reason only on changes whose diff did not show it. Even written in the change, only 29% of our entries landed under the heading for their day, and none of about 20 other bundles kept a log."
tags: [log, checks]
x-okfbp-nav-title: "Write the log in the same change"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF log.md writing: in 16 changes, LLM log writers with the commit message kept the reason in 41 of 48 lines and those with the diff alone in 27; the gap came from 5 changes and missed our preset bar

A `log.md` tells a reader what changed in a bundle and when, without reading version-control history. We write one line per structural change, in the same change that makes it. We measured how well we followed the rule. We did, but it did not keep the dates right on its own. The advice itself is reasoned: we tested whether the commit message helps a writer keep the reason, and the result fell short of the bar we set before the runs.

This practice belongs to one bundle, our bundle of design pages. About 20 other bundles that we keep for separate projects have no `log.md` at all, and we found no record of a problem caused by that.

## What the specification says

`log.md` is a reserved name, like `index.md`: producers MUST NOT use it for a concept, and consumers MUST NOT treat it as one (OKF v0.3 §3.1). It can sit at any level of a bundle. It MUST use date headings in the form `## YYYY-MM-DD`, with the newest date on top. Entries are prose; starting each with a bold word such as `**Update**` is a convention. A `log.md` has no frontmatter (OKF v0.3 §9).

## What we did

We keep a log for the bundle of design pages, the pages that describe how our system is put together. Each entry is one line that starts with `**Update**`, `**Fix**` or `**Remove**` and says what changed and which pages it affected. The log reached about 280 entries.

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

The last entry follows another rule of the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md): when a concept is removed or moved, leave a short deprecated concept at the old path (OKF v0.3 §5.4). The log line says why the stub exists.

The log line is the last item of our checklist for structural changes: update the pages, refresh their fingerprints, add one line to the log. The line itself is not checked. It travels with the fingerprint refresh, which a failing test forces whenever a page falls out of step with the files it describes, so the step that is enforced reminds the writer of the step that is not.

We checked how often the line did travel with the change, over every commit that touched a design page since the log began:

| Commits that touched a design page | Commits | Log entry in the same commit | In another commit of the same task | None found |
|---|---|---|---|---|
| Changed the text of a page | about 230 | 84% | 15% | 4 |
| Only refreshed fingerprints | about 100 | 57% | 42% | 1 |

"The same task" means another commit that names the same task reference in its message, or, without one, a commit within an hour that added an entry. The second part is loose, so the middle column is an upper bound. Many of the commits with the line elsewhere were follow-ups, such as a fingerprint refresh redone after another change landed first.

A checker we wrote enforces the format:

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

That check looks only at headings. It does not notice entries written above the first heading, which have no date at all. We found 20 such lines; see [log noise](log-noise.md). The official validator does not notice them either.

## Why in the same change

The reasoning is simple. The writer of the change is the one person who knows, at that moment, what changed and why. A line written later is written from memory or from a diff, and a diff often says what changed, not why.

That reasoning is ours, not a measurement. We tested the last part, and it held only for some changes. We took 16 changes from our log whose entries gave a reason. LLM writers wrote a log line for each, three times. Some writers got the change's commit message and its diff, as the person making the change would have them. The others got the diff alone, as someone writing later would. Before the runs, we chose words from the reason in each original entry, and counted lines that used them.

| Writer had | Lines that kept the reason (of 48) |
|---|---|
| The commit message and the diff | 41 (85%) |
| The diff alone | 27 (56%) |

The gap came from 5 of the 16 changes, where the writers without the message lost the reason. In none did the diff alone do better. The other 11 were ties. In 9 of them the diff carried the reason in a code comment or in the design page changed with it, so both kinds of writer kept it every time. In the other 2 neither the message nor the diff gave the reason, and no writer kept it. Where the reason was only in the commit message, the writers with the diff alone never wrote it (0 of 9 lines). With 16 changes, the difference could still be chance (p = 0.06), so we do not count it as shown.

We expected that writing the line in the same change would also put it under the date the change landed. It did not. We traced each of the roughly 280 entries back to the version of the log where it first appeared, and looked at the date heading above it:

| Where a new entry landed | Entries | Share |
|---|---|---|
| Under the heading for the day it was written | 83 | 29% |
| Appended at the end of the file, under the oldest heading | 170 | 60% |
| Elsewhere, under an older heading | 11 | 4% |
| Above the first heading, with no date | 20 | 7% |

In the first few days most entries went under the right heading. After the ninth day nobody opened a new date heading. From then on every entry went to the end of the file or above the first heading, and the newest heading stayed nine days old. The checks passed the whole time. The headings stayed in order, and neither our checker nor the official validator compares an entry with the day it was written.

Writing in the same change gives the writer the date. It does not make them open a heading for it. If the dates matter, check them: for example, reject a change that adds an entry anywhere other than under the heading for the day of that change. We have not built that check yet.

## Our project bundles kept no log

We later counted about 20 bundles that we keep for separate projects, with the same traceability tool. The largest has about 1,400 documents and twelve have 4 to 11 each. None of them has a `log.md`.

Their record of change is elsewhere:

- **Commits.** Structural changes appear only in commit messages. In one bundle the roadmap was rewritten twice on one day, touching 29 and 39 files, and 58 files were renamed in one commit; nothing outside the history records either. In another, about 1,000 documents moved in from other repositories, about 840 broken links were repaired in one commit across about 500 documents, and a second copy of the pages in a wiki was retired. Each of these is recorded only in a commit message that names the task.
- **Recheck records.** When a document is confirmed again after something it depends on changed, our tool writes a short file that says why. One bundle of about 210 documents has about 200 of these files and about 260 commits, and no log.
- **Comments in the configuration.** One bundle started in a mode that relaxed its checks and left it about 22 hours later. The reason is a comment in its configuration file and a commit message.

We looked for trouble caused by the missing logs in the commit messages and the documents, and found none recorded. We did not ask readers, so this does not show that a log would not have helped them.

One project's product is itself a bundle, separate from its project bundle, and that one does keep a log of about 90 lines. When it moved to OKF v0.3, the log entry in the same change recorded which breaking changes applied and what the validator reported.

If your bundle lives in a repository that every reader also uses, the history may be enough, as it was for these bundles. The cost is that a reader has to separate structural changes from routine ones in the history; in most of these bundles, automatic tool updates make up most of the commits. See [log noise](log-noise.md).

## What it costs, and when not to do it

One line per structural change. The cost rises when many changes are mechanical. In our log, about a quarter of the entries recorded a fingerprint refresh with no change in content; see [log noise](log-noise.md).

You may not need a log if every reader of the bundle also has its version-control history and reads it. The specification lets a bundle travel as a tar or zip archive or as a subdirectory of a larger repository (OKF v0.3 §3). In those forms the history may not travel with it, and the log is what a reader has.

A log records what was done, not what is left. For changes an agent may not finish in one session, see [Write down the remaining steps before an agent's work can be cut off](../agents/tasks-md-for-interrupted-work.md).

## How we know

Measured, for the claim in the title. The writer test used one LLM model, 16 changes taken from our log by a fixed rule, and three runs per change and condition. A script scored each line against words chosen from the original entry before the runs. Before the runs we wrote down that a p-value of 0.05 or more, counted per change, would not support a difference. The result was 0.06, so the title reports the counts and not an effect. Our log had no more changes that met the same rule, so we did not add any. To settle it we would need about 40 changes, with at least ten whose reason is missing from the diff.

The advice is reasoned: the writer of a change is the best person to say why it was made. We did not measure how often readers use the log. We also counted the log itself. Later in the same log, about 680 entries had been added, and 98% of them came in a commit that also changed other files. Only 12 came in a commit that changed the log alone, too few to compare; we had set 20 as the minimum before counting.

Two parts we did measure, on one log kept by a small team (about 280 entries over about 18 days):

- Whether the line traveled with the change: every commit that touched a design page, grouped by whether it changed page text or only refreshed fingerprints, and whether it added a log entry. One pass over the history.
- Where each entry landed: each entry traced to the version of the log where it first appeared, and the date heading above it compared with the date of that commit. Lines that were later edited in place were not counted as new entries. One pass over the history.

We also ran both checks once on copies of the log: frontmatter added at the top (both reject it), and an entry appended at the end of the file under the oldest heading (neither reports it).

The shares depend on how a team adds entries. A team whose tooling inserts the heading for them may not see this at all.

For the project bundles we counted, in the files of about 20 bundles at one point in time, whether a `log.md` exists at any level (none did), and read the non-automatic commit messages of the larger ones for structural changes. Whether a log was missed is from those messages and the documents only; we did not survey readers.
