---
type: Pitfall
title: Version numbers written in prose go stale when you upgrade
description: When we moved a bundle from OKF v0.2 to v0.3, a page still said in its text that the documents used v0.2. Search the prose for version mentions in the same change that raises okf_version.
tags: [versions, prose, upgrades]
x-okfbp-nav-title: "Version mentions in prose"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Version numbers written in prose go stale when you upgrade

Raising `okf_version` updates one key. Sentences elsewhere that name the version do not update with it. Find them in the same change.

## What happened

We moved one of our bundles from OKF v0.2 to v0.3. The tool that maintains it also jumped many minor versions in the same step. The frontmatter and the bundle-root `okf_version` were updated by the upgrade.

One page in the bundle, a review of the licenses and terms the project depends on, said in plain text: "Documents use OKF (Open Knowledge Format v0.2)." Nothing in the upgrade touched it. It needed its own edit, and a reader of that page would otherwise have been told the wrong version.

## What we did

In the commit that raises the version, we also change every page that states which OKF version the documents use.

To find them, search the bundle's Markdown for the version in prose before you commit:

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

The second match is the key itself, which is expected. Every other match is a sentence to read and, usually, to change.

Where you can, state the version in one place and point to it. The bundle-root `index.md` declares it with `okf_version` (OKF v0.3 §8.1). A sentence such as "Documents use the OKF version declared in the bundle-root index" does not go stale.

## What it costs, and when it does not apply

The search takes seconds. The pattern above catches "OKF v0.2", "OKF 0.2" and "OKF (Open Knowledge Format v0.2)", ignoring case. It misses "Open Knowledge Format v0.2" written without the abbreviation; add a second pattern if your pages use the full name alone. It will not catch a version stated without the name nearby, such as "the 0.2 rules".

If your pages never state the version in prose, there is nothing to find. The same pitfall applies to any version number in text, such as a tool's version or an API's, whenever something else holds the authoritative value.

For the broader upgrade process, see [Four breaking changes in two upgrades](four-breaking-changes-in-two-upgrades.md) and [Take a new tool version only if it passes on your own bundle](gate-upgrades-on-your-own-bundle.md).

## How we know

This is `experienced`. It happened once, on one bundle, during a v0.2 to v0.3 upgrade.

One part is measured: what the search finds. We ran the search above once over the prose of every bundle we keep, about 3,950 pages, leaving out frontmatter and code blocks. It found 30 mentions on 22 pages. 26 named the version the bundle declares. Of the 4 that named another version, 3 were statements about the past that are still true, such as which version an earlier decision considered, and 1 was another tool's version number. None needed an edit. So a match that differs from `okf_version` is a sentence to read, not a sentence to change automatically.
