---
type: Practice
title: Point to records that are already cited by number instead of copying them
description: When a new bundle needs existing numbered records, such as decision records cited about 190 times, leave them where they are and refer to them from outside. A copy creates two things with one ID, and a new type with the same prefix makes every ID ambiguous.
tags: [adoption, identifiers, decision-records]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Point to records that are already cited by number instead of copying them

If existing records are already cited by number, do not copy them into a new bundle, and do not create a new document type that reuses their prefix. Keep the original as the only copy, and point to it from the new bundle.

## What happened

We had about 220 decision records, each named with a prefix and a number, such as `DEC-17`. Those numbers were the target of about 190 references. A decision record is not edited after the decision; when a decision changes, a new record replaces it. Its number and its location are what everything else uses.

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

## What it cost, and when not to do this

- **One small document per referenced record.** You write an external reference only for records that something in the new bundle depends on, not for all of them.
- **Change detection only.** The external reference tells you the original changed. It does not tell you what changed or whether it matters; someone has to read the original.
- **A guard to maintain.** The test that forbids the duplicate type has to be kept when the tool's configuration changes.

If your existing records are not cited anywhere, or their numbers do not overlap any prefix the new tool uses, moving them is cheaper than mirroring them. If you do move them, keep the old paths working; see [Keep paths stable](keep-paths-stable.md).

## How we know

Anticipated. We never copied the records, so we did not see the collisions happen. The count of about 190 references is from a search of the repository. The risk of misread IDs is described in the traceability tool's own guidance for existing codebases. The rule for paths that leave the bundle root is in the specification (OKF v0.3 §6).
