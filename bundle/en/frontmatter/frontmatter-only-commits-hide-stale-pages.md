---
type: Pitfall
title: Frontmatter-only commits hide stale pages
description: A staleness detector that dates a page by its last commit treats the commit that added frontmatter as an edit, so pages with outdated body text drop out of its candidates. Date each page by the last commit that changed its body.
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Frontmatter-only commits hide stale pages

Moving pages into OKF means a commit that adds frontmatter to every page. If you detect stale pages from git history, that commit looks like a fresh edit and hides the pages you most need to see. We expected this before our migration and changed the detector first.

## What would have happened

We use a staleness detector that reads git history. It looks at the files a page talks about, and if one of them changed after the page was last edited, the page becomes a candidate for review. "Last edited" meant the newest commit that touched the page.

A migration commit touches every page and changes only its frontmatter. To the detector, every migrated page would have become newer than the code it describes. Pages whose body text was months out of date would have left the candidate list on the day they were migrated, and the list would have shrunk fastest exactly when we were changing the most files.

![Dating by the last body change keeps the stale page on the list after migration.](frontmatter-only-commits-hide-stale-pages.svg)

## What we did

Before migrating any pages, we changed what counts as an edit. The detector now dates a page by the last commit that changed its body, meaning everything after the frontmatter block and the blank lines that follow it. A commit that changes only frontmatter is ignored.

```python
def body(text):
    # drop the frontmatter block and the blank lines right after it
    if text.startswith("---\n"):
        end = text.index("\n---\n", 4) + len("\n---\n")
        text = text[end:].lstrip("\n")
    return text

def baseline(path):
    for commit in history(path):                 # newest first
        before = body(read(path, commit.parent))
        after = body(read(path, commit))
        if before != after:
            return commit                        # last commit that changed the body
    return first_commit(path)
```

We applied the same rule to the record of pages someone checked and left unchanged. An entry in that record stays valid as long as the body is the same as when it was checked, so adding frontmatter to a checked page does not throw the check away. See [record checked and unchanged](../staleness/record-checked-and-unchanged.md).

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) draws the same line for its own timestamp. `generated.at` marks the last meaningful change to the content, and whitespace, formatting and link repairs do not update it (OKF v0.3 §5.2). A metadata-only commit is not a meaningful change to what a page says.

## What it costs, and when it does not apply

The change was one function and its tests. The side effect is intended: a commit that rewrites a `description` or a `status` does not count as reviewing the page, because the body a reader relies on did not change.

This applies only if you date pages from version-control history. If you mark staleness with an explicit date (`stale_after`, OKF v0.3 §5.5) or with fingerprints of the files a page describes, a frontmatter commit does not move anything. The broader approach is described in [staleness from history](../staleness/staleness-from-history.md).

The same trap returns any time you run a bulk metadata change: adding tags, renaming an extension key, normalizing quotes. Fix the dating once and every later metadata sweep is safe.

## How we know

This is anticipated. We made the change before the migration started, so we never saw how many pages the full migration would have hidden, and we cannot state that cost.

We did measure one thing. When we compared the old and new dating on the main branch at that time, 4 of about 150 pages the detector tracked moved their baseline back to an older commit. In each case the newer commit had added a single metadata key to a set of rule files and nothing else. So metadata-only commits were already shifting the dates before any OKF migration began, on a small scale. We did not check whether those four would have changed the candidate list. Your numbers will depend on how often you touch metadata and how many pages you migrate at once.
