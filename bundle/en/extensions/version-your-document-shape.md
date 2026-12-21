---
type: Practice
title: "OKF shape version: give each document the version of its shape"
description: "How to version your tool's OKF frontmatter shape. Record on each document, in an x- key, which shape it follows. Upgrades can then migrate only the documents that need it, and an old document merged from another branch after the upgrade is still found."
tags: [extensions, versions, tools, migration]
x-okfbp-nav-title: "Version your document shape"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF shape version: give each document the version of its shape

When a tool defines its own keys, their shape will change: a key gets renamed, a list becomes a mapping, a value moves. Record on each document which version of the shape it follows. A project-wide setting is not enough, because documents written before and after an upgrade will end up side by side.

## Why a project-wide version is not enough

The specification has a bundle-level version: the bundle-root `index.md` MAY declare `okf_version` (OKF v0.3 §8.1, §12). That covers the specification's own shape. It says nothing about the shape of your `x-` keys, and it is one value for the whole bundle.

A single value per project fails in a common case. You upgrade the project and migrate every document. Meanwhile, a branch that started before the upgrade adds or edits documents in the old shape. It merges. The project setting says "new shape", the new documents say "old shape", and nothing tells you which is which.

## What we did

Our traceability tool writes its shape version into every document it manages:

```yaml
---
type: Requirement
title: Exports finish before the morning
description: The nightly export completes before the first people start work.
x-acme-shape-version: "3"
x-acme-relations:
  - type: refines
    target: ../needs/timely-reports.md
---
```

The rules around it:

- **The tool writes the key; people do not.** Nobody edits the version by hand.
- **A check lists what needs migrating.** `upgrade --check` prints the IDs of documents whose version is older than a migration and whose content is not yet in the new shape. The version narrows the search; the content decides. A document whose version is old but whose content already has the new shape is not listed.
- **Migration touches only those documents.** `upgrade` migrates the listed documents and advances their version. Documents already on the current shape are not rewritten, so the diff shows only real migrations.
- **A missing version means "before versions existed".** Documents without the key are treated as written by the last tool release before the key was added. An automatic migration writes the key the first time.
- **A document newer than the tool is not touched.** If a document says a version the tool does not know, the tool refuses to rewrite or migrate it, and its lint reports an error. An old copy of the tool on someone's machine cannot downgrade newer documents.

```text
$ acme-trace upgrade --check
2 documents are on an older shape (current: 3)
  REQ-0031  version 2  (merged from another branch)
  DES-0007  version 2
run `acme-trace upgrade` to migrate them
```

## What it costs, and when not to do it

- One more key on every managed page. Readers who do not run your tool see a number they cannot interpret.
- Every shape change needs a written migration, and the tool has to keep the old migrations around for documents that skip versions.
- The "newer than the tool" error means everyone must update the tool before working on upgraded documents. That is the point, but it is a speed bump.

Do not add a per-document version if your tool never changes the shape of what it writes, or if documents are always regenerated from scratch, or if only one branch ever writes them. A bundle-level setting is then enough.

The same problem exists one level up. The specification itself is before 1.0, and a minor version MAY contain breaking changes (OKF v0.3 §12). Declare `okf_version` in the bundle root so a consumer knows which rules your pages follow ([Breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md)).

## How we know

Measured, on copies. The design came from reasoning about how branches merge, not from an incident, and we have no count of how often the check has caught an old document in real use. We tested the mechanism instead.

On a copy of the tool's own documents, we kept the old versions of 10 documents that needed the newest migration, ran `upgrade`, and then put the 10 old versions back, as a merge from an old branch would. Before we put them back, `upgrade --check` listed none of them. Afterwards it listed all 10. In a second copy, of a bundle that was fully upgraded, we changed only the version key on 10 documents, removing it from 5 and setting an old value on 5, and left their content in the new shape. None were listed, which is what the content check is for. Each test ran once. In the first copy, the project still had two upgrade decisions waiting; we did not repeat the test with every decision made.

Mixed versions are the normal state for us. In 23 of our 24 traceability bundles, documents carry between 2 and 94 different version values. The value records the tool version that last wrote the document, so a different value does not always mean a different shape. In the tool's own documents, `upgrade --check` listed about 160 of about 650 documents for the newest migration.
