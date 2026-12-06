---
type: Practice
title: Record pages you checked and left unchanged
description: A staleness detector keeps flagging a page after someone decides it needs no fix, because nothing it watches has changed. Keep a ledger of "checked, unchanged" keyed by the content of the page and of each dependency, so the entry expires on its own when either changes.
tags: [staleness, ledger, review]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Record pages you checked and left unchanged

When a reviewer decides a flagged page is still correct, the detector does not know. The page and its dependencies are exactly as they were, so the same warning comes back at the next run. Record the decision, and tie it to the content that was checked, not to a date.

## What happened

We expected this before it could cost us. Our staleness detector flags a page when a file named in its body changes after the page's last edit (see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md)). A weekly judgement reads the flagged pages and answers "yes, fix it" or "no, it is still correct" (see [A staleness warning that is right one time in ten must not block](low-precision-means-no-blocking.md)).

About nine warnings in ten end in "no". A "no" changes nothing the detector looks at: the page is not edited, so its baseline does not move. Without a record, every "no" would be asked again the next week, and the 20-page weekly budget would go to pages already cleared.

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

Pages that name a file which changes all the time come back after every change, ledger or not. For those pages, the judgement has a third option besides "fix" and "leave": rewrite the page to name fewer files, so it stops depending on something it does not need to track.

You do not need a ledger if your detector is precise enough that most warnings lead to a fix. A ledger then mostly records exceptions, and a short comment in the issue may serve as well.

## How we know

This is `anticipated`. We designed the ledger into the weekly judgement from the first week, so we never ran without it and cannot count the repeated warnings it prevented. The share of "no" answers that would have repeated comes from our precision sample: about 10% of warnings needed a fix, so about 90% would have been asked again.
