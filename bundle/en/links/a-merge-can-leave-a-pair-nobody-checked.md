---
type: Pitfall
title: A merge can leave a pair of records that nobody checked together
description: One branch re-reads an upstream page and records that it did. Another edits the downstream body. After the merge both records survive and the checker is silent, though nobody read the new body against the upstream. We expected it, and added a hash of the pair to the link record to catch it.
tags: [links, staleness, merging, fingerprints]
x-okfbp-nav-title: "A merge can leave an unchecked pair"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# A merge can leave a pair of records that nobody checked together

If a link records which version of the upstream page you last read, and the page records its own fingerprint, a merge of two branches can keep one record from each. Each record is correct on its own branch. Together they describe a state no one has reviewed. A checker that compares each record with its own side stays quiet.

## What we expected

Our traceability tool records a link from a downstream page to an upstream page. The link stores `seen`, the upstream's fingerprint at the time someone re-read it. The downstream page has its own body fingerprint, which the person who edits the body updates. These are two separate records, written by two separate acts.

Consider two branches that start from the same state:

- Branch A re-reads the upstream page, which had changed, and records the new `seen` on the link. It leaves the downstream body alone.
- Branch B edits the downstream body and updates the body fingerprint. It leaves `seen` alone.

Merge them in either order. The link now shows the new upstream, and the body shows the new body. Both look current, and the checker says nothing. Nobody has read the edited body against the new upstream.

The tool's own history describes this case. Before the fix, a merge like this passed in either order. We never watched it bite us in a real merge. We saw it from how the records are built, and we closed it before it cost us anything.

## What we did

We added a `seal` to the link. It is a hash of the pair: the body as it was when the link was last confirmed, and `seen`. The checker recomputes it from the current body and the current `seen`. If it does not match, the checker reports that the link was recorded for a different body.

```yaml
x-acme-links:
  - rel: derives
    to: REQ-12
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
    x-acme-seal: "sha256:90b3e7a1c6d24f58"   # hash of (body fingerprint, seen)
```

In the normal flow nothing new appears. Confirming a link, or creating one, writes the seal. When you edit a body and then stamp it, the stamp moves the seal to the new body, so ordinary edits add no warnings. Only a merge that combines a re-read from one branch with a body edit from another leaves the pair mismatched.

When the checker reports a mismatch, read the current body against the current upstream, and then confirm again. Do not confirm without reading.

We did not make the seal mandatory. A link without a seal is checked as before, by `seen` alone, and is still open to this hole. We also did not go back and add seals to old links. The tool's upgrade command only tells you about them.

## What it costs, and when not to do it

- **One more field on each link.** It is written by the tool and nobody types it.
- **Some extra rereads.** After a merge that mixes the two kinds of change, you will be asked to read once more. That is the point.
- **Not needed if links and bodies change in one step.** If you have no parallel branches on the same pages, the two records cannot split.
- **It protects only sealed links.** Old links stay as exposed as before.

## How we know

This is `anticipated`. The design comes from reading how the records are written. We built the seal before we hit the problem. The added tests are four, and one of them reproduces the merge case.

Sealed links are now common: about 370 pages in the tool's own documents and about 400 in our other bundles carry one. We could not find, from history or logs, a real merge in which the seal reported a mismatch. We therefore cannot say how often the hole would have opened or how many mismatches the seal has caught.

For how a link and a dependency differ, see [Links are not dependencies](links-are-not-dependencies.md).
