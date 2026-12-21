---
type: Pitfall
title: "OKF version numbers: 2 of 15 version bumps left the old number in the prose"
description: "How to keep OKF version numbers in prose current: in 15 version bumps where the Markdown named the current version, 13 changed every such sentence in the same commit and 2 left some on the old number. Search the prose for the old number in the same change that raises the version."
tags: [versions, prose, upgrades]
x-okfbp-nav-title: "Version mentions in prose"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF version numbers: 2 of 15 version bumps left the old number in the prose

Raising a version updates one key. Sentences elsewhere that name the version do not update with it. In 15 version bumps we counted, the bump commit changed every such sentence 13 times and missed some twice. Find them in the same change.

## What happened

We moved one of our bundles from OKF v0.2 to v0.3, by hand, in one commit. That commit changed the bundle-root `okf_version` and also two sentences in the same repository that said the folder was an OKF v0.2 bundle.

A third sentence was in a different bundle: our notes about the same project, in a review of the licenses and terms it depends on. It said in plain text: "Documents use OKF (Open Knowledge Format v0.2)." The upgrade commit could not touch it, because it lives in another repository. It needed its own edit, and a reader of that page would otherwise have been told the wrong version.

That was one upgrade, so we counted every version bump in the histories we can read. Two left sentences behind, both in one project's releases:

- A release raised a library from 0.5.0 to 0.6.0. A README table still said other packages depend on `^0.5.0`. It was fixed 1.1 days later.
- A later release raised the same project to 0.10.0. The usage examples in two pages still pinned the previous tag, `@v0.9.1`, in five lines. The same commit had updated two other lines in the same README. The five lines were still unchanged 2 days later, the last time we read the history.

## What we did

In the commit that raises the version, we also change every sentence that states which version is current.

To find them, search the Markdown for the old version before you commit:

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

The second match is the key itself, which is expected. Every other match is a sentence to read and, usually, to change. For a tool or package version, search for the old number itself, such as `grep -rnF '0.9.1' --include='*.md' .`, and leave out change logs.

Where you can, state the version in one place and point to it. The bundle-root `index.md` declares it with `okf_version` (OKF v0.3 §8.1). A sentence such as "Documents use the OKF version declared in the bundle-root index" does not go stale.

## What it costs, and when it does not apply

The search takes seconds. Reading the matches takes longer. In our count, about 410 lines named an old version just before a bump, and only 42 of them named it as the current one. Most of the rest were true statements about the past, in decision records, release notes and migration guides. So read each match; do not replace them all.

The OKF pattern above catches "OKF v0.2", "OKF 0.2" and "OKF (Open Knowledge Format v0.2)", ignoring case. It misses "Open Knowledge Format v0.2" written without the abbreviation; add a second pattern if your pages use the full name alone. It will not catch a version stated without the name nearby, such as "the 0.2 rules".

If your pages never state the version in prose, there is nothing to find. The same pitfall applies to any version number in text, such as a tool's version or an API's, whenever something else holds the authoritative value.

For the broader upgrade process, see [Breaking changes in two upgrades](four-breaking-changes-in-two-upgrades.md) and [Gate upgrades on your own bundle](gate-upgrades-on-your-own-bundle.md).

## How we know

Measured, for the claim in the title. We read the full history of every repository we can read, 39 distinct histories. We found about 400 commits that changed an authoritative version value: a package or crate manifest's version, a tool's version constant, or a bundle's `okf_version`. Seven repositories had at least one.

Before each bump, we found every Markdown line that named the old version, leaving out change logs. We then followed each line forward: changed in the bump commit, changed later, or still there today. We read every line and sorted it by hand: a statement of the current version, an example, a statement about the past, or another package's number.

15 bumps had at least one line stating the current version, 42 lines in all. In 13 of them, every such line changed in the bump commit. In 2, 7 lines did not; both cases are described above. The 15 bumps come from only three projects, 9 of them from one, so treat 2 of 15 as a rough rate. Your numbers may differ with other projects and release habits.

Two choices affect the count. A README line that said `from: "0.2.0"  // replace with the latest release tag` stayed through three bumps and 155 days. We counted it as an example, because it tells the reader to replace it. Counted as a current statement, the result would be 4 of 15. The sentence in another bundle after our OKF upgrade is not counted, because it lives outside the repository that was bumped.

What remains experience is the OKF upgrade itself, the only `okf_version` change in all the histories. The advice to state the version in one place is our reasoning, not something we counted.

We also ran the OKF search above once over the prose of every bundle we keep, about 3,950 pages, leaving out frontmatter and code blocks. It found 30 mentions on 22 pages. 26 named the version the bundle declares. Of the 4 that named another version, 3 were statements about the past that are still true, and 1 was another tool's version number. None needed an edit.
