---
type: Pitfall
title: "OKF merge check: a merge can leave a pair of records that nobody checked together"
description: "Why an OKF staleness check can miss a pair after a git merge: one branch re-reads an upstream page and records it, another edits the downstream body, and the merge keeps both records though nobody read the new body against the upstream. In 20 test merges where both records survived, a checker that reads each record alone was silent every time. With a hash of the pair, none of the 20 passed in silence."
tags: [links, staleness, merging, fingerprints]
x-okfbp-nav-title: "A merge can leave an unchecked pair"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF merge check: a merge can leave a pair of records that nobody checked together

If a link records which version of the upstream page you last read, and the page records its own fingerprint, a merge of two branches can keep one record from each. Each record is correct on its own branch. Together they describe a state no one has reviewed. A checker that compares each record with its own side stays quiet.

This page is measured. We first saw the hole from how the records are built and closed it before it cost us anything. Later we reproduced the merge 40 times on small test bundles, with and without the fix. We have never seen it happen in a real merge.

## What happens

Our traceability tool records a link from a downstream page to an upstream page. The link stores `seen`, the upstream's fingerprint at the time someone re-read it. The downstream page has its own body fingerprint, which the person who edits the body updates. These are two separate records, written by two separate acts.

Consider two branches that start from the same state:

- Branch A re-reads the upstream page, which had changed, and records the new `seen` on the link. It leaves the downstream body alone.
- Branch B edits the downstream body and updates the body fingerprint. It leaves `seen` alone.

Merge them. If both changes survive, the link shows the new upstream and the body shows the new body. Both look current, and the checker says nothing. Nobody has read the edited body against the new upstream.

Whether both changes survive depends on where the lines sit:

- **The re-read link is not next to the body fingerprint.** Git merges the two branches without a conflict. In our test bundles this happened every time the page had a second link after the re-read one.
- **The re-read link is the line just above the body fingerprint.** Git reports a conflict in the frontmatter. If the person who resolves it keeps both changes, which is the natural choice, the pair is left unchecked. If they take one side's lines, the checker reports something else: either the upstream changed since the last re-read, or the body changed without a new fingerprint.

The tool's own history describes this case. Before the fix, a merge like this passed in either order.

## What we did

We added a `seal` to the link. It is a hash of the pair: the body as it was when the link was last confirmed, and `seen`. The checker recomputes it from the current body and the current `seen`. If it does not match, the checker reports that the link was recorded for a different body.

```yaml
x-acme-links:
  - rel: derives
    to: REQ-12
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
    x-acme-seal: "sha256:90b3e7a1c6d24f58"   # hash of (body fingerprint, seen)
```

In the normal flow nothing new appears. Confirming a link writes the seal. Creating a link does not: in our test, links made by the two commands that create them carried `seen` only, so a new link is unsealed until its first confirm. When you edit a body and then stamp it, the stamp moves the seal to the new body, so ordinary edits add no warnings. Only a merge that combines a re-read from one branch with a body edit from another leaves the pair mismatched. Because the stamp rewrites the seal on the link's own line, a sealed link also turns the clean merge above into a Git conflict.

When the checker reports a mismatch, read the current body against the current upstream, and then confirm again. Do not confirm without reading.

We did not make the seal mandatory. A link without a seal is checked as before, by `seen` alone, and is still open to this hole. We also did not go back and add seals to old links. The tool's upgrade command only tells you about them.

## What it costs, and when not to do it

- **One more field on each link.** It is written by the tool and nobody types it.
- **Some extra rereads.** After a merge that mixes the two kinds of change, you will be asked to read once more. That is the point.
- **Not needed if links and bodies change in one step.** If you have no parallel branches on the same pages, the two records cannot split.
- **It protects only sealed links.** Old links stay as exposed as before, and so does a new link until it is first confirmed.

## How we know

This is `measured`, on test bundles. We built the seal before we hit the problem; the design came from reading how the records are written. The tool's own tests are four, and one of them reproduces the merge case.

Later we measured the hole itself. We built a two-page bundle in a throwaway Git repository: an upstream page that had changed, and a downstream page with a link to it. Branch A confirmed the link. Branch B made one of five kinds of body edit and stamped the page. We merged in both orders, with the tool's seal and with every seal removed, and ran the checker on the result. Each case ran once; the tool is deterministic.

| Layout | Without the seal | With the seal |
|---|---|---|
| Re-read link not next to the fingerprint (10 merges each) | Git merged cleanly 10 of 10 times; the checker was silent 10 of 10 | Git reported a conflict 10 of 10 times; the checker flagged all 30 resolutions we tried |
| Re-read link next to the fingerprint, conflict resolved by keeping both changes (10 merges each) | Silent 10 of 10 | Flagged 10 of 10, as "confirmed against another text" |
| Same, conflict resolved by taking one side (20 resolutions each) | Flagged 20 of 20, for another reason | Flagged 20 of 20 |
| No merge: confirm, then edit and stamp on one branch (5 each) | No finding, 5 of 5 | No finding, 5 of 5 |

We wrote down the thresholds before running: three findings in ten without the seal, two misses in ten with it, or any finding in the no-merge flow would have counted against the claim. None was reached.

Sealed links are now common: about 370 pages in the tool's own documents and about 400 in our other bundles carry one. We have not seen the hole in real work. Our history has fewer than ten merge commits, and none touched these documents on both sides; most of our work lands by rebase, which leaves no merge to count. So we cannot say how often the hole would have opened or how many mismatches the seal has caught. How people resolve the conflict is also not measured; we tried every resolution.

For how a link and a dependency differ, see [Links are not dependencies](links-are-not-dependencies.md).
