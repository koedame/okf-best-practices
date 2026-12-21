---
type: Practice
title: "OKF staleness detection: staleness can come from history instead of hashes in frontmatter"
description: "Can OKF staleness be detected from version-control history instead of hashes in frontmatter? Replaying about five months of commits, a detector that used only history and the file paths written in each page flagged 54.2% of real fixes, and 89.1% once pages edited in the same commit as their dependency were set aside. Store hashes in frontmatter only when a page must be checked away from its history."
tags: [staleness, history, sources]
x-okfbp-nav-title: "Staleness from history"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF staleness detection: staleness can come from history instead of hashes in frontmatter

A page goes stale when something it describes changes. You can detect that from version-control history and the paths written in the page body, without adding a hash of each source to the frontmatter. In our replay, history found the same candidates a hash would have found.

## What happened

We wanted a practice we had seen in teams that keep LLM-maintained wikis: give each page a hash of the files it is based on, and mark the page stale, without asking a model, when a hash no longer matches. For our documentation that meant adding a `sources` list with a hash to about 220 operational guides and rules, most of which describe scripts and configuration files.

Before touching every page, we asked a narrower question. The hash would record the content of each source at the moment the page was last written. Version control already holds that moment. Can we compute the same thing from history?

## What we did

The detector reads no frontmatter. For each page, it takes the last commit that edited the page as the baseline, and treats every path written in the body that exists in the repository as a dependency. Mentions of other pages are not dependencies (see [Links are not dependencies](../links/links-are-not-dependencies.md)).

```text
for each page P:
    base = last commit that edited P
    deps = paths written in the body of P that exist in the repository,
           excluding other pages
    for each dependency D in deps:
        if content(D, now) != content(D, base):
            warn(P, D)     # the warning stays open until P is edited again
```

A warning reads like this:

```text
stale  guides/deploy-release.md
       depends on tools/release.sh, changed 3 commits after the page was last edited
```

If you later need a page that can be verified on its own, outside the repository, you can add the hash then. The specification requires `resource` on each entry in `sources` (OKF v0.3 §5.1) and lets producers add their own keys named `x-<producer>-<name>` (OKF v0.3 §4.1):

```yaml
sources:
  - id: release-script
    resource: ../tools/release.sh
    x-acme-sha256: "9f2c71d0b4e85a13"
```

## What it cost, and when not to do it

The detector touched no pages. There was nothing to add, and nothing to remove if we changed our mind.

It has limits you should know before copying it:

- **Only full paths count.** A page that names a file by its base name alone does not depend on it. In our replay, about 120 real fixes were missed for this reason.
- **Busy files keep a page on the list.** A page that mentions a file changed every day is flagged after every change. See [Record pages you checked and left unchanged](record-checked-and-unchanged.md).
- **A page cannot be checked alone.** Without a hash in the page, you need the repository history to know whether it is behind. If you exchange pages with another team or tool, add the hash.
- **Recall is not precision.** Most warnings did not point at a page that needed a fix. See [A staleness warning that is right one time in ten must not block](low-precision-means-no-blocking.md).

Do not use this approach if your pages are not in version control together with what they describe, or if pages travel without their history.

## How we know

This is `measured`, on one repository, by one small team.

We replayed about 150 days of history, about 2,200 commits. The correct answers were pairs of a page D and a dependency S where all of the following held:

1. S was a script, configuration file or other code, and D already mentioned S before the change.
2. Within 14 days after the commit that changed S, D was edited in a separate commit.
3. A line removed in that edit of D contained the name of S.

There were about 1,400 such pairs. Recall is the share of pairs for which the detector had a warning open on D at the moment S changed. It was 54.2%.

Many of the misses were pages edited in the same commit as the change to S. That edit moves the baseline to the new content of S, so history alone cannot predict the later fix. We call these pairs baseline resets. Leaving them out kept about 850 pairs, and recall on those was 89.1%.

![History alone flagged 54.2% of real fixes, and 89.1% once same-commit page edits were set aside; following links between pages added only 2.6 points.](staleness-recall.svg)

A variant that also followed links between pages reached 56.8%, a gain of 2.6 points, while raising about 14 times as many warnings. We dropped it.

What the numbers do not tell you:

- The correct answers are a proxy. A fix that changed a page without removing a line naming the dependency is not counted, and an edit made for another reason can be counted as a fix.
- The pages were operational guides that name files by path. Pages that describe code in prose, without paths, give the detector nothing to work with.
- This was one run on one set of documents. Your recall will depend on how your pages refer to what they describe.
