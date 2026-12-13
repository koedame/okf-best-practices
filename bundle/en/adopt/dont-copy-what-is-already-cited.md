---
type: Practice
title: While the originals stay, point to records cited by number instead of copying them
description: When a new bundle needs existing numbered records that stay where they are, such as decision records cited more than 1,000 times, refer to them from outside. A copy creates two things with one ID. When the originals must be deleted, copying is moving, and one bundle moved about 130 records and deleted the originals the same day.
tags: [adoption, identifiers, decision-records]
x-okfbp-nav-title: "Cited records: point, don't copy"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# While the originals stay, point to records cited by number instead of copying them

If existing records are already cited by number and will stay where they are, do not copy them into a new bundle, and do not create a new document type that reuses their prefix. Keep the original as the only copy, and point to it from the new bundle. This rule is for originals that stay. If the originals have to be deleted, there is nothing left to point to, and the copy becomes the original.

## What happened

We had about 190 decision records, each named with a prefix and a number, such as `DEC-17`. About 140 of them were cited from outside their own folder, about 1,200 times in about 390 files. A decision record is not edited after the decision; when a decision changes, a new record replaces it. Its number and its location are what everything else uses.

Then we added a traceability tool with its own bundle. The tool identifies each document by a type prefix and a number, and it offers a decision-record type that uses the same prefix. The tool reads those IDs from document text and from test names to work out which test covers which document.

We expected two problems if we moved or copied the existing records into the new bundle:

- **Two things with one ID.** `DEC-17` in the old folder and `DEC-17` in the new bundle would be different files, or two copies of one file that drift apart. A reader citing `DEC-17` could mean either.
- **Misread IDs.** Even without copying, enabling the tool's own decision type would mean the tool treats every existing `DEC-` mention in text and test names as one of its own documents.

## What we did

The original records stayed where they were, as their own OKF bundle with `type: Decision`. In the traceability bundle we did not enable a decision-record type at all, and an automated test fails if anyone adds one.

When a document in the traceability bundle depends on a decision, it refers to the original through a small external-reference document: no summary of its own, only enough to notice when the original changes.

```yaml
---
type: External Reference
title: "DEC-42: Retry outbound mail with backoff"
description: Mirrors the decision record so dependent documents are told when it changes. Read the original.
resource: https://git.example.com/acme/handbook/blob/main/decisions/0042-retry-mail.md
x-acme-kind: pointer
x-acme-fingerprint: "sha256:3f9a1c0e7b2d4a65"
---
```

`resource` is the optional key for the asset a concept describes (OKF v0.3 §4.1). One detail matters when the original lives in another bundle in the same repository. A relative path that resolves outside the bundle root is treated as external, and consumers must not read it as a local file ([OKF v0.3 §6](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Use a URL, as above, or let your own tool resolve the path. Do not expect a generic consumer to follow `../../decisions/…` out of the bundle.

## When the originals have to go

Two of about 20 project bundles we later looked at did copy their numbered records, because the originals were leaving. Both projects had decided that internal documents would no longer live in their public code repositories.

- **One bundle** copied about 100 decision records and 30 development rules from its public repository, and the public repository deleted its internal documents the same morning. Copy and original existed side by side for 1 hour 23 minutes. The bundle declared itself the source of truth 13 minutes after the deletion.
- **The largest bundle** copied the decision records of two repositories along with about 1,000 other documents, and the originals were deleted six minutes after the import.

Neither bundle ended up with two things under one ID, because only one of them survived. The second risk, misread IDs, was still real, and both handled it the same way: the bundle's decision type got a different prefix from the one the code and the old documents used, while the numbers stayed the same: record 42 kept its number under a new prefix. With the old prefix, the check that reports source files naming bundle documents would have filled with false positives from every old mention. The larger bundle also had overlapping numbers between its two repositories, so it used two prefixes, one per repository, and then removed every mention of a document ID from the code. The smaller one kept the copied titles, so some document titles still begin with the old prefix.

How to do such a move without a window where neither copy is in charge is on [Moving documents out of a public repository](moving-documents-out-of-a-public-repository.md). When the code and the bundle stay in separate repositories after the move, numbers the code already uses can collide with the bundle's IDs; see [A second bundle for the same project drifts apart from the first unless you decide how they relate](two-bundles-for-one-project.md).

## What it cost, and when not to do this

- **One small document per referenced record.** You write an external reference only for records that something in the new bundle depends on, not for all of them.
- **Change detection only.** The external reference tells you the original changed. It does not tell you what changed or whether it matters; someone has to read the original.
- **A guard to maintain.** The test that forbids the duplicate type has to be kept when the tool's configuration changes.

If the original stays but you cannot fetch it on every check, or it changes without notice, a mirror with its own ID and a stored fingerprint is the better choice; see [Mirror an outside source with its fingerprint](../staleness/mirror-outside-sources-with-a-fingerprint.md). If your existing records are not cited anywhere, or their numbers do not overlap any prefix the new tool uses, moving them is cheaper than mirroring them. If you do move them, keep the old paths working; see [Keep paths stable](keep-paths-stable.md). If the originals are being deleted, as in the section above, copy them, change the prefix rather than the numbers, and finish the move within the day.

## How we know

Measured, on a copy of the repository; in our real work we never copied the records. The reference counts are from a search of the repository at the time of the decision. The risk of misread IDs is described in the traceability tool's own guidance for existing codebases. The rule for paths that leave the bundle root is in the specification (OKF v0.3 §6).

This part we measured later: the size of the risk. Today there are about 220 records, cited about 3,200 times in about 760 files. Inside the traceability bundle itself, about 180 mentions in 56 documents use the decision prefix, and there are about 210 more in about 120 test files. Each of those is a mention that the tool would read as one of its own documents if its decision type were enabled. Then we provoked the collision on a throwaway copy of the repository. We enabled the decision type with the old prefix and copied about 230 records into the bundle, body and all, each with the tool's ID fields set to its old number. The tool loaded all of them. Then:

- **One number, two documents.** In 59 existing bundle documents, the tool read 114 mentions of a decision number as naming its own new copy, and suggested linking to that copy. Before the copies, it read none of them that way.
- **A change in the original went unnoticed.** We changed the title of one original record. The tool reported nothing new, because nothing told it the copy came from there.
- **Test names were not misread.** The findings about tests did not change, so the second risk we expected, misread IDs in test names, did not show in this test.

The copies also added findings about the copying itself: 232 unstamped documents, 232 copies with no named source, and about 260 wording differences. Those go away with a careful copy; the two results above do not. This was one bundle and one way of copying. The tool can also warn when a copy drifts, if the copy names its source; we did not try that.

The other bundles do not test that claim, because in both of them the original did not stay. They show what happens in the other case. The times come from the bundle history and the public repository's history. The prefix decisions and their reason are written as comments in each bundle's configuration. In both bundles the misread-ID check reports nothing today, and in the larger one a search of the code finds 0 mentions of document IDs. We did not count how many false positives the old prefix would have produced; the configuration comment of the smaller bundle estimates hundreds.
