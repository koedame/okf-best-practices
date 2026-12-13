---
type: Pitfall
title: Two fingerprint mechanisms ended up doing the same job
description: Our design pages carried a hash of the configuration files they described, and the traceability tool we adopted about three days later kept its own code fingerprint for the same purpose. That gave us two ways to say "this page is behind", so within the hour we moved 16 of the 17 pages into the tool.
tags: [staleness, fingerprints, extensions]
x-okfbp-nav-title: "One fingerprint mechanism"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Two fingerprint mechanisms ended up doing the same job

If two mechanisms in your repository both answer "is this document behind what it describes?", you will maintain both and explain both, and stamp both whenever what they describe changes. Pick one before the second one spreads.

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

The move took 16 pages, a change to the check's internals, and a change of fingerprint format. It was also not complete: one more page, a checklist, carried the old hash too and was left on it. The old mechanism stayed for about two weeks for that one page. In that time we rewrote the check in another language and had to port the old hash code too. We also added an input in the old format to a test that runs before merges. Removing the old mechanism at the end took out about 220 lines: check code, tests, and a hashing library nothing else used. A second mechanism you plan to retire tends to stay for its last few users, and you keep maintaining it while it does. It also tied the design pages to the tool's version: a release that changes how fingerprints are computed must wait until the pages are migrated (see [Take a new tool version only if it passes on your own bundle](../versions/gate-upgrades-on-your-own-bundle.md)).

Two mechanisms are fine when they answer different questions. A history-based staleness detector that warns weekly (see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md)) and a fingerprint that blocks merges for a few design pages do different jobs at different strengths, and we kept both. The problem was two mechanisms for the same pages, with the same strength, for the same question.

Before you add a hash or fingerprint to frontmatter, list what already answers "is this page behind?" for those pages. How to build the fingerprint itself is covered in [Fingerprint normalized content](../extensions/fingerprint-normalized-content.md).

## How we know

This is `experienced`. It happened once, with one set of about 16 pages. We did not measure what keeping both would have cost.

This part was measured from the commit history: the hash scheme ran for 2.7 days before the traceability tool came into the repository, and the pages moved 36 minutes after the tool did, so the two mechanisms sat side by side on the main branch for well under an hour. Seventeen pages carried the old hash just before the move; 16 moved and one stayed. During the 2.7 days, about 1 in 5 commits on the main branch, about 90 of about 430, touched the design pages. We also counted the two weeks in which the checklist alone stayed on the old hash. Among about 3,300 commits on the main branch, two changed the old mechanism only to keep it working: the port to another language and the old-format test input. Its source file did not change in that time, so its hash never needed restamping. We then looked for the same shape elsewhere. None of our other bundles, about two dozen, has a page with a second fingerprint key, now or in its history. With a single case, the central claim, that two mechanisms for one job means maintaining both, remains an experience, not a measurement.
