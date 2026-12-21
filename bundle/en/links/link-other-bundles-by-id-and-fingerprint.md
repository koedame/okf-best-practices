---
type: Practice
title: "OKF cross-bundle links: point to another bundle by ID and fingerprint, and say when you cannot read it"
description: "How to link from one OKF bundle to another: do not copy a page from the other bundle. Link to it as bundle:ID and record its fingerprint. If the other bundle cannot be read, report \"cannot check\" and keep going. Replayed over the history of about 60 real interface pages, this asked for 455 rechecks where a copy would have asked for 775."
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "Link other bundles by ID"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF cross-bundle links: point to another bundle by ID and fingerprint, and say when you cannot read it

Say a client's requirement derives from an interface that a server bundle owns. Do not copy the interface page into the client's bundle. Name it as `server:IF-0001`, record its fingerprint, and let a checker compare. If the other bundle is not available, the checker says that it could not check.

This page is measured. We ran the checker on two small test bundles, and we replayed the history of about 60 real interface pages to count how often a pointer and a copy would each ask for a recheck. We still have no link between two real bundles.

## The problem

A product with a server and an app may keep two bundles. The app's requirement needs the server's interface page as its upstream. The specification's links and bundle graph run between concepts inside one bundle (OKF v0.3 §6.4), and a path that resolves outside the bundle root counts as external (OKF v0.3 §6). An ordinary link cannot reach across.

The first workaround is to copy the interface page into the app's bundle. Then every change to the original makes the copy drift, and each update is manual. See [Mirror an outside source with its fingerprint](../staleness/mirror-outside-sources-with-a-fingerprint.md). That fits sources that are not bundles at all.

## What we decided

A link may name a bundle: `<bundle>:<ID>`. It records the other page's fingerprint, made from its type, title, description and normalized body. The record sits in the same field that a link inside one bundle uses for the last version read.

```yaml
# app bundle, requirements/REQ-30.md
x-acme-links:
  - rel: derives
    to: "server:IF-0001"
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
```

```yaml
# checker config: where to read each bundle
bundles:
  server:
    path: ../server-docs          # a checkout of the other bundle
  vendor:
    index: vendor-index.json      # an index, when the body cannot be shared
```

How it behaves:

- **A changed page raises a warning.** The checker flags the link when the other bundle's page was changed and stamped. A re-verify with no content change, or a blank-line edit, does not.
- **An unreadable bundle is reported as unreadable.** The checker reports "cannot check", at an informational level, and the other checks go on. The confirm command refuses to write anything, because you cannot confirm what you did not read.
- **A private bundle can share an index.** An export command writes a file with IDs, fingerprints, states and titles, and no body text. The other side can check against that.
- **The owning side reads the change.** Read the other bundle's change in that bundle, and then confirm the link. Never confirm a link to something you did not read.

Use a mirror only for outside material that has no bundle, such as a design file, an outside API specification or a customer's document. A page that lives in another bundle has an owner, and a pointer lets that owner stay the owner.

## What it costs, and when not to do it

- **A path or an index per bundle.** Every other bundle needs a place to read it from, and that place must stay current.
- **A weaker check when only an index is shared.** The index lets the checker see that a page changed. It does not show what changed, and it sees nothing until the other side exports the index again.
- **Only the reader's text is watched.** The fingerprint covers type, title, description and body. A change to other frontmatter alone, such as a status or a declared endpoint name, raises nothing. In the replay below, that happened up to 41 times.
- **Not for one bundle.** If all of your documents are in one bundle, ordinary links already do this.
- **Not for sources that are not bundles.** Mirror those.

## How we know

This is `measured`, on test bundles and on replayed history. Before measuring, we wrote down what would count against the page: a meaning change that raises nothing, two or more edits without a meaning change that raise a warning, or a pointer that asks for at least 0.9 times as many rechecks as a copy.

**Behaviour on two test bundles.** An app bundle's requirement pointed to `server:IF-0001`. We changed the server page in eight ways and ran the checker after each. We did the same with a mirrored copy of that page in the app bundle.

| Change to the server page | Meaning changes | Pointer | Copy |
|---|---|---|---|
| Body, then stamp | yes | warns | warns |
| Title, then stamp | yes | warns | warns |
| Description, then stamp | yes | warns | warns |
| Re-verify only | no | silent | warns |
| Blank line, then stamp | no | silent | warns |
| Trailing spaces | no | silent | warns |
| Stamp with no edit | no | silent | silent |
| Another frontmatter key | no | silent | warns |

The pointer warned on 3 of 3 meaning changes and 0 of 5 other edits. The copy warned on 4 of those 5. With the server bundle removed and no index, the checker added one informational "cannot check", the other seven findings stayed, and the confirm command refused and wrote nothing. With only an index, the checker warned after the server side exported the index again, and not before.

**Replayed history.** We took 59 interface pages from six bundles and walked every commit that changed one after it was created: 775 commits. A copy of the whole file would have raised a warning on all 775. The fingerprint changed on 455, a ratio of 0.59. Most of the other 320 changed only the page's own link records or the tool's version field.

**Not measured.** No real bundle links to another yet, so we have not seen how often a bundle is unreadable or what a recheck costs in time. The replay counts what a checker would have asked for, not rechecks people did. We also wrote 23 tests for the form. Those check the tool, not this advice.
