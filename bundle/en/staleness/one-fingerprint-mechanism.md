---
type: Pitfall
title: "OKF fingerprints: a second fingerprint kept for 1 of 17 pages needed 2 maintenance commits in 15 days"
description: "Why OKF pages should use one fingerprint mechanism, not two. Our design pages carried a hash of the configuration files they described, and the traceability tool we adopted kept its own fingerprint for the same purpose. We moved 16 of 17 pages to the tool within the hour. The old hash stayed 15 days for the last page, needed 2 of about 3,300 commits to keep working, and took about 220 lines to remove."
tags: [staleness, fingerprints, extensions]
x-okfbp-nav-title: "One fingerprint mechanism"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF fingerprints: a second fingerprint kept for 1 of 17 pages needed 2 maintenance commits in 15 days

Two mechanisms in our repository both answered "is this document behind what it describes?". We moved all but one page to one of them within the hour. The old one stayed 15 days for that last page, and in that time 2 commits changed it only to keep it working. Pick one mechanism, and move the last page too.

## What happened

We kept a small bundle of design pages, about 16, that describe how our services are configured. Each page carried, in an extension key, a hash of the configuration files it was written from. When a configuration file changed and the hash no longer matched, the test suite failed and merges stopped until someone reread the page and recorded the new hash.

A few days later we adopted a traceability tool for our code documentation. It also records, in each document's frontmatter, a fingerprint of the code that document describes, and it reports drift when the code changes. That is the same job. About three days after the hash scheme went in, we noticed we now had:

- two kinds of fingerprint in two places in frontmatter,
- two commands to record "I reread this and it is still right",
- two failure messages for the same kind of problem, worded differently.

## What we did

We moved the 16 design pages into the traceability tool as its document nodes, without changing their body text. The frontmatter changed from our own hash to the tool's fingerprint:

```yaml
# before: our own hash in an extension key
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
sources:
  - id: queue-config
    resource: ../../deploy/queue.yaml
x-acme-sha256: "e3b0c44298fc1c14"
---
```

```yaml
# after: one fingerprint, owned by the traceability tool
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged, and which files configure them.
x-acme-id: queue-layout
x-acme-fingerprint: "sha256:5d1c09a7e2b4f318"
---
```

We kept the entry point people and agents already used. The check command still fails when a configuration file changes and its page has not caught up, but it now reads the tool's fingerprint inside. The command to record a reread page is also unchanged. Only the stored format changed, to the tool's short hash.

If the tool cannot run, cannot read its result, or has detection turned off, the check does not treat the pages as current. It stops the merge (see [Checkers must fail closed](../checks/checkers-must-fail-closed.md)).

We rejected one alternative. The tool has a document type for architecture, but that type expects links to upstream requirements and to integration tests. Our design pages had neither, so each page would have shown several warnings permanently, and the only way to quiet them would have been to write upstream documents for the sake of the check.

## What it cost, and when two are fine

The move took 16 pages, a change to the check's internals, and a change of fingerprint format. It was also not complete: one more page, a checklist, carried the old hash too and was left on it. The old mechanism stayed for about two weeks for that one page. In that time we rewrote the check in another language and had to port the old hash code too. We also added an input in the old format to a test that runs before merges. Removing the old mechanism at the end took out about 220 lines: check code, tests, and a hashing library nothing else used. A second mechanism you plan to retire tends to stay for its last few users, and you keep maintaining it while it does. It also tied the design pages to the tool's version: a release that changes how fingerprints are computed must wait until the pages are migrated (see [Gate upgrades on your own bundle](../versions/gate-upgrades-on-your-own-bundle.md)).

Two mechanisms are fine when they answer different questions. A history-based staleness detector that warns weekly (see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md)) and a fingerprint that blocks merges for a few design pages do different jobs at different strengths, and we kept both. The problem was two mechanisms for the same pages, with the same strength, for the same question.

Before you add a hash or fingerprint to frontmatter, list what already answers "is this page behind?" for those pages. How to build the fingerprint itself is covered in [Fingerprint normalized content](../extensions/fingerprint-normalized-content.md).

## How we know

Measured, for the claim in the title. We counted it from the commit history. The hash scheme ran for 2.7 days before the traceability tool came into the repository, and the pages moved 36 minutes after the tool did. Seventeen pages carried the old hash just before the move; 16 moved and one stayed.

We then counted the 15 days in which the checklist alone stayed on the old hash, about 3,300 commits on the main branch. Two changed the old mechanism only to keep it working: the port to another language and the old-format test input. Its source file did not change in that time, so its hash never needed restamping. The commit that removed it took out about 220 lines across seven files.

What remains experience is the general advice. This happened once, with one set of pages. We looked for the same shape in our other bundles, about two dozen, and found no page with a second fingerprint key, now or in its history. So we cannot say how often two mechanisms for one job arise, or what keeping both for longer would cost. During the 2.7 days of the hash scheme, about 1 in 5 commits on the main branch, about 90 of about 430, touched the design pages. Your numbers may differ: the old mechanism's source file never changed in those 15 days, so it never needed a restamp.
