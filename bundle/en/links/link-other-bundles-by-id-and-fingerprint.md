---
type: Practice
title: Point to another bundle by ID and fingerprint, and say when you cannot read it
description: When one product keeps its documents in several bundles, do not copy a page from the other bundle. Link to it as bundle:ID and record its fingerprint. If the other bundle cannot be read, report "cannot check" and keep going. We decided this but never used it in a real bundle.
tags: [links, multiple-bundles, fingerprints, external-sources]
x-okfbp-nav-title: "Link other bundles by ID"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Point to another bundle by ID and fingerprint, and say when you cannot read it

Say a client's requirement derives from an interface that a server bundle owns. Do not copy the interface page into the client's bundle. Name it as `server:IF-0001`, record its fingerprint, and let a checker compare. If the other bundle is not available, the checker says that it could not check.

This is a decision we made and built. We have not used it in a real bundle, so the page records the reasoning and what we did not test.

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
- **A weaker check when only an index is shared.** The index lets the checker see that a page changed. It does not show what changed.
- **Not for one bundle.** If all of your documents are in one bundle, ordinary links already do this.
- **Not for sources that are not bundles.** Mirror those.

## How we know

This is `reasoned`. We added the form and wrote 23 tests for it. We decided it because the alternative, copies that update by hand, scales badly. We did not measure that claim.

We have no case of use. None of our bundles declares another bundle, and no link in the tool's link field names a page in another bundle. The index export has no record of use either. We do not know how often the warning fires, how often a bundle is unreadable, or whether recheck work falls compared with a mirror.
