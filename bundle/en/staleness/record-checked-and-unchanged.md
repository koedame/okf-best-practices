---
type: Practice
title: "OKF checked ledger: record pages you checked and left unchanged"
description: "How to stop an OKF staleness detector from flagging a page again after someone decided it needs no fix. The detector keeps flagging it because nothing it watches has changed. Keep a ledger of \"checked, unchanged\" keyed by the content of the page and of each dependency, so the entry expires on its own when either changes."
tags: [staleness, ledger, review]
x-okfbp-nav-title: "Record checked and unchanged"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checked ledger: record pages you checked and left unchanged

When a reviewer decides a flagged page is still correct, the detector does not know. The page and its dependencies are exactly as they were, so the same warning comes back at the next run. Record the decision, and tie it to the content that was checked, not to a date.

## What happened

The ledger was part of the weekly judgement from its first week, so we never ran without it. Our staleness detector flags a page when a file named in its body changes after the page's last edit (see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md)). A weekly judgement reads the flagged pages and answers "yes, fix it" or "no, it is still correct" (see [A staleness warning that is right one time in ten must not block](low-precision-means-no-blocking.md)).

About nine warnings in ten end in "no". A "no" changes nothing the detector looks at: the page is not edited, so its baseline does not move. Without a record, every "no" would be asked again the next week, and the 20-page weekly budget would go to pages already cleared. When we counted later, 13 of the 19 pages cleared three days earlier would have been candidates again without the ledger. Of the other 6, 5 had already changed and 1 would not have been flagged anyway.

## What we did

We keep a ledger in a file outside the bundle. Each entry records the content of the page and of each dependency at the moment of the "no":

```json
{
  "guides/deploy-release.md": {
    "page_hash": "3b18e512c0d4",
    "dependency_hashes": {
      "tools/release.sh": "a9c04f7e1b22",
      "settings/release.yaml": "51d2be90f7a6"
    }
  }
}
```

An entry silences a warning only while it still matches:

```text
suppressed(P) =
    ledger has an entry for P
    and content(P, now) == entry.page_hash
    and for every dependency D of P: content(D, now) == entry.dependency_hashes[D]
```

If the page is edited, or any dependency changes again, the entry stops matching and the page can come back as a candidate. Nobody has to expire entries by hand, and an old "no" cannot hide a newer change.

### Why not use `verified`

The specification has a place to record a check: a `verified` event with `by` and `at` (OKF v0.3 §5.2). A verified event counts as current when its `at` is at or after `generated.at` (OKF v0.3 §5.3), and `generated.at` marks the last meaningful change to the page's own content (OKF v0.3 §5.2). A change to a dependency moves neither. A "checked" recorded as `verified` would stay current after the dependency changed again, which is the case we need to catch. So the record has to be keyed by the content of the dependencies, and that does not fit the frontmatter.

## What it cost, and when not to do it

The ledger is tool state outside the bundle. A consumer that reads the bundle alone does not see which pages were checked. For us that was acceptable, because the ledger only decides what the weekly judgement reads.

Pages that name a file which changes all the time come back after every change, ledger or not. In our count, 17 of the 21 entries made one to two weeks earlier had already expired because a dependency had changed again, so in practice an entry saves about one week of repeats, not more. For those pages, the judgement has a third option besides "fix" and "leave": rewrite the page to name fewer files, so it stops depending on something it does not need to track.

You do not need a ledger if your detector is precise enough that most warnings lead to a fix. A ledger then mostly records exceptions, and a short comment in the issue may serve as well.

## How we know

We measured this once, on our own repository, three weeks after the ledger started. We ran the detector twice on the same day, with and without the ledger, and looked at every entry. The ledger held about 40 entries from three weekly judgements. Without it there were about 190 candidate pages; with it, 11 fewer, and 3 more had some of their dependencies silenced. Of the 19 entries from the most recent judgement, three days old, 13 were still silencing a page that would otherwise have come back. Of the 21 entries from one and two weeks earlier, 17 had expired on their own, all because a dependency had changed again (in most of them the page had also been edited). Nobody expired an entry by hand.

These numbers come from one repository at one moment, and they depend on how often the watched files change. The ledger was part of the weekly judgement from the first week, so we have no period without it to compare against; the count above compares the two outputs on the same day instead. We did not measure the time or tokens a repeated check costs.
