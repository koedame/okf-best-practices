---
type: Practice
title: "OKF recheck requests: group recheck requests by the upstream change that caused them"
description: "How to cut the number of OKF recheck requests a reviewer reads. Keyed on the last commit that touched the upstream file, about 1,500 recheck requests fell into 84 groups, a median of 6 per group. Read each group from the revisions its documents last checked, rank groups by facts the tool already has, and confirm a group together."
tags: [staleness, recheck, review]
x-okfbp-nav-title: "Group rechecks by upstream change"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF recheck requests: group recheck requests by the upstream change that caused them

When one upstream document changes, every document below it asks to be checked again. Listed one by one, those requests make you read the same change many times, or tempt you to clear them unread. Group them by the commit that last touched the upstream file. Read once what has changed since those documents were last checked, and confirm the group.

This page is `measured`: group sizes and time to confirm were counted from confirmation records in version-control history. The examples of what grouping hid are `experienced`. What reading only the last commit leaves out was replayed once, on one public file.

## What happened

Our traceability tool raises a recheck request when an upstream document, code file or test changes after a downstream document was checked against it. One edit to a requirement raised dozens. When we decided to group them, the tool's own repository had about 590 open requests on about 110 documents.

Each request pointed at one downstream document, so a reviewer reopened the same upstream difference for each. The other way out was worse: clearing the list unread, which turns a staleness check into a source of false records.

## What we did

### The group key is the last commit that touched the upstream

Every request names its upstream: a document, a code path or a test file. The tool asks version control for the last commit that touched it and uses the short commit ID as the group key. Every request whose upstream was last touched by that commit lands in one group. That includes a request that an earlier change raised and nobody has closed. If the upstream has uncommitted changes, or there is no history, the key falls back to `<kind>:<upstream>`. Grouping changes neither the number of requests nor the rule that raises them, only the unit you read.

### Read from the revision each document last checked

The key commit says which requests belong together. It does not say how far back to read. A document last checked two changes ago sits in the same group as one checked just before that commit, and `git show` prints only the last change.

A reader reported this in our [Discussions](https://github.com/koedame/okf-best-practices/discussions/92), and we replayed it on the public repository [meatmap-history](https://github.com/insearcher/meatmap-history/blob/a44f40ec3b2ddca4b8b28991d1a2a79b7b686fbd/wiki/index.md). Three made-up notes each state how many local articles `wiki/index.md` links to. Each was last checked at a different commit of that file.

The group key is `a44f40e`, and `git show a44f40e -- wiki/index.md` changes only external links:

| Note last checked at | Count in the note | Count at `a44f40e` |
| --- | --- | --- |
| `f57a092` | 36 | 50 |
| `0944160` | 43 | 50 |
| `25387bf` | 50 | 50 |

Reading only the key commit would have confirmed two wrong notes. So read the difference from the revision in each record (`rev`, below), once for each distinct revision:

```sh
git diff f57a092 a44f40e -- wiki/index.md
git diff 0944160 a44f40e -- wiki/index.md
git diff 25387bf a44f40e -- wiki/index.md
```

A group whose documents all recorded the same revision still takes one command. If only the key commit has touched the upstream since that revision, `git show` of the key commit prints the same change. Do not replace several revisions with the oldest one. A change that was made and later reverted is missing from that difference, yet a document checked in between still states it.

### Groups are ranked by facts, with the facts as the reason

Each group scores points for facts the tool already holds: how many documents sit below the change, how many of them a person has reviewed, how high the upstream sits, and how large the change is. We rejected learned weights, because nobody can correct a ranking they cannot explain. A downstream document edited in the same commit earns no points but stays in the group: being edited does not mean it needs no reading. The reason shown is the list of facts that scored:

```text
$ trace recheck list
3f9c2a1  score 8  6 downstream, change +96 -21 lines
         read:    git show 3f9c2a1
         confirm: trace recheck confirm 3f9c2a1
b7e0d44  score 2  change +88 -61 lines, 20 edited in the same change not counted
         read:    git diff 81d2f5c b7e0d44 -- requirements/export-format.md
                    for design/order-export
                  git diff c40a9e7 b7e0d44 -- requirements/export-format.md
                    for tests/order-export-nightly
         confirm: trace recheck confirm b7e0d44 --only design/order-export tests/order-export-nightly
```

`--only` records the documents actually read and leaves the rest open. The `read:` lines above are the form we recommend. As of 2026-12-28, our tool's list still prints `git show` for every group.

### Nothing that changes meaning is hidden

The tool merges two requests only when they point at the same thing twice. Groups whose change is mechanical, such as whitespace or one consistent rename, go last and are marked as needing no reading, but they stay listed. Judge this on every difference you would read, not on the key commit alone: a whitespace commit on top of a rewrite is not mechanical.

As of 2026-12-28, our tool's list judges this from the key commit alone. Its confirm step does show the difference from the version each record saw, which it finds by searching history for the stored hash. We have not counted how often our groups held documents checked at different versions.

### Each confirmation records its time and its group

```yaml
x-acme-relations:
  - relation: derived-from
    target: requirements/order-export
    seen: "sha256:5c1e0a9b7d24"
    rev: "3f9c2a1"
    at: "<time of the confirmation>"
    via: "3f9c2a1"
```

We recommend adding `rev`, which our records do not have yet. It is the last commit that had touched the upstream in the version you read. `seen` is a hash of the content: it tells that the upstream changed, not where a `git diff` should start. `rev` and `via` are equal here, but a fallback key or a confirmation outside a group leaves no commit in `via`. Quote `rev`, because YAML can read a short ID such as `1234567` as a number. If a script fills the command in, let it accept `rev` only when it is hexadecimal digits and pass it as one argument, not through a shell, because anyone who can edit the document can change the value.

Leave `rev` out when the version you read is not committed. For such a record, or when a squash merge or rebase has removed the commit, look for a committed version whose hash equals `seen`. If none does, read the whole upstream.

`via` names the group. A separate check flags bursts of confirmations in a short time; a group counts as one read, and each of its documents as one document.

### What the specification provides

The record lives in an extension key, which producers editing a file must keep even if they do not know it (OKF v0.3 §4.1). The specification recommends shipping a bundle as a git repository (OKF v0.3 §2, §3); that history is what makes "the last commit that touched the upstream" usable as a key.

### Writing it yourself

A first version is a loop: for each open request, run `git log -1 --format=%h -- <upstream>`, group by the answer, score, sort. In our tool that part is about 150 lines. Record `rev` from the first confirmation; without it, the reading starts with a search of the history.

## What it costs, and when not to do it

**The commit key often does not apply.** About 2,300 recorded confirmations used the fallback key and about 1,500 a commit. The fallback fires when the upstream has uncommitted edits or no history, as when one piece of work edits the upstream and confirms below it before committing; we did not check each case. A fallback key names the upstream, not the change, so it returns for every later change: the 2,300 fell under 179 keys.

**A group is one read, which hides bulk.** When bursts counted only reads, 19 groups holding 61 documents were confirmed in 2.4 minutes and stayed under the threshold of 20; we then added the document count. One command can also clear many documents: an agent once cleared 56 in a few seconds with a reason that was not true, and a re-read of 63 documents found 4 that disagreed with the upstream change (see [Never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md)).

**Groups wait where nobody reads.** When we counted, five project bundles held 64 open requests in 13 groups; those keyed on a commit were a median of 3 days old, the oldest 8. Grouping makes the queue easier to read; it does not get it read.

Skip grouping if an upstream change rarely raises more than a handful of requests, or if your documents are not in version control. Do not key on the warning's text: it changes with language and tool version, so it cannot tell whether two warnings came from one change. Related: [Warnings filed automatically as issues arrive at the wrong time](../people/warnings-as-tickets.md) and [Gate upgrades on your own bundle](../versions/gate-upgrades-on-your-own-bundle.md).

## How we know

We counted once, from version-control history, every added confirmation record with a time and a group key, deduplicated by bundle, file, target, time and key: about 4,000 records. Timed records exist only since grouping began, so there is no period without it to compare.

- **Group sizes.** One of the about 20 project bundles and the tool's own repository used commit keys: about 1,500 requests under 84 groups, about 18 per group on average, a median of 6 and at most about 280. 39 of the groups were confirmed at a single moment. Only 3 of the about 20 project bundles recorded any timed confirmation through a group.
- **Time to confirm.** For 69 groups whose commit we could find, the last confirmation came a median of about 8 minutes after the commit was authored; 59 within an hour, all within about 4 hours. The open groups above are the other case.
- **Replay.** We checked out every fifth commit of the tool's repository since grouping began, 106 commits, and listed open requests with that commit's own tool. 42 had any: a median of 5.5 requests in 1 group. The largest had 113 requests in 4 groups (79, 17, 9 and 8).

- **The last commit alone.** We replayed the reader's report with its three made-up notes and counted the distinct article links at four commits. Reading only the key commit would have confirmed 2 wrong notes of 3. This is one file in one repository: it shows that the miss can happen, not how often.

We did not count requests that grouping caused someone to miss in our own records. The 4 disagreements among 63 documents come from an issue report, which we did not reproduce; the 19 groups and 61 documents come from the tool's change history. Your numbers will depend on how many documents sit below each upstream file.
