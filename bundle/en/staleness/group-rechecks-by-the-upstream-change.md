---
type: Practice
title: "OKF recheck requests: group recheck requests by the upstream change that caused them"
description: "How to cut the number of OKF recheck requests a reviewer reads. Keyed on the last commit that touched the upstream file, about 1,500 recheck requests fell into 84 groups, a median of 6 per group. Read each upstream change once, rank groups by facts the tool already has, and confirm a group together."
tags: [staleness, recheck, review]
x-okfbp-nav-title: "Group rechecks by upstream change"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF recheck requests: group recheck requests by the upstream change that caused them

When one upstream document changes, every document below it asks to be checked again. Listed one by one, those requests make you read the same change many times, or tempt you to clear them unread. Group them by the commit that last touched the upstream file, read that commit once, and confirm the group.

This page is `measured`: group sizes and time to confirm were counted from confirmation records in version-control history. The examples of what grouping hid are `experienced`.

## What happened

Our traceability tool raises a recheck request when an upstream document, code file or test changes after a downstream document was checked against it. One edit to a requirement raised dozens. When we decided to group them, the tool's own repository had about 590 open requests on about 110 documents.

Each request pointed at one downstream document, so a reviewer reopened the same upstream difference for each. The other way out was worse: clearing the list unread, which turns a staleness check into a source of false records.

## What we did

### The group key is the last commit that touched the upstream

Every request names its upstream: a document, a code path or a test file. The tool asks version control for the last commit that touched it and uses the short commit ID as the group key. All requests caused by one commit land in one group, and one `git show` is the reading for all of them. If the upstream has uncommitted changes, or there is no history, the key falls back to `<kind>:<upstream>`. Grouping changes neither the number of requests nor the rule that raises them, only the unit you read.

### Groups are ranked by facts, with the facts as the reason

Each group scores points for facts the tool already holds: how many documents sit below the change, how many of them a person has reviewed, how high the upstream sits, and how large the change is. We rejected learned weights, because nobody can correct a ranking they cannot explain. A downstream document edited in the same commit earns no points but stays in the group: being edited does not mean it needs no reading. The reason shown is the list of facts that scored:

```text
$ trace recheck list
3f9c2a1  score 8  6 downstream, change +96 -21 lines
         read:    git show 3f9c2a1
         confirm: trace recheck confirm 3f9c2a1
b7e0d44  score 2  change +88 -61 lines, 20 edited in the same change not counted
         read:    git show b7e0d44
         confirm: trace recheck confirm b7e0d44 --only design/order-export tests/order-export-nightly
```

`--only` records the documents actually read and leaves the rest open.

### Nothing that changes meaning is hidden

The tool merges two requests only when they point at the same thing twice. Groups whose change is mechanical, such as whitespace or one consistent rename, go last and are marked as needing no reading, but they stay listed.

### Each confirmation records its time and its group

```yaml
x-acme-relations:
  - relation: derived-from
    target: requirements/order-export
    seen: "sha256:5c1e0a9b7d24"
    at: "<time of the confirmation>"
    via: 3f9c2a1
```

`via` names the group. A separate check flags bursts of confirmations in a short time; a group counts as one read, and each of its documents as one document.

### What the specification provides

The record lives in an extension key, which producers editing a file must keep even if they do not know it (OKF v0.3 §4.1). The specification recommends shipping a bundle as a git repository (OKF v0.3 §2, §3); that history is what makes "the last commit that touched the upstream" usable as a key.

### Writing it yourself

A first version is a loop: for each open request, run `git log -1 --format=%h -- <upstream>`, group by the answer, score, sort. In our tool that part is about 150 lines.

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

We did not count requests that grouping caused someone to miss. The 4 disagreements among 63 documents come from an issue report, which we did not reproduce; the 19 groups and 61 documents come from the tool's change history. Your numbers will depend on how many documents sit below each upstream file.
