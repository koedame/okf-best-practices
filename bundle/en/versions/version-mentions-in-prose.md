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

We moved one of our bundles from OKF v0.2 to v0.3, by hand, in one commit. That commit changed the bundle-root `okf_version` and also two sentences in the same repository that said the folder was an OKF v0.2 bundle.

A third sentence was in a different bundle: our notes about the same project, in a review of the licenses and terms it depends on. It said in plain text: "Documents use OKF (Open Knowledge Format v0.2)." The upgrade commit could not touch it, because it lives in another repository. It needed its own edit, and a reader of that page would otherwise have been told the wrong version.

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

For the broader upgrade process, see [Four listed breaking changes in two upgrades, and one unlisted](four-breaking-changes-in-two-upgrades.md) and [Take a new tool version only if it passes on your own bundle](gate-upgrades-on-your-own-bundle.md).

## How we know

This is `experienced`. It happened once, on one bundle, during a v0.2 to v0.3 upgrade.

We also tried to count it. We searched the full history of every repository we can read, about 40, for a commit that changed `okf_version` in an index. There is exactly one, the upgrade above; every other bundle was created at v0.3. Just before it, three sentences said the bundle used v0.2. Two were in the upgraded repository and were fixed by hand in the upgrade commit. One was in another bundle and was fixed in a separate commit. With one upgrade, we cannot say how often prose is left behind, so the level stays `experienced`.

One part is measured: what the search finds. We ran the search above once over the prose of every bundle we keep, about 3,950 pages, leaving out frontmatter and code blocks. It found 30 mentions on 22 pages. 26 named the version the bundle declares. Of the 4 that named another version, 3 were statements about the past that are still true, such as which version an earlier decision considered, and 1 was another tool's version number. None needed an edit. So a match that differs from `okf_version` is a sentence to read, not a sentence to change automatically.
