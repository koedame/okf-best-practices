---
type: Pitfall
title: "OKF stale pages: frontmatter-only commits hide stale pages"
description: "Why an OKF migration can hide stale pages from a staleness detector: one that dates a page by its last commit treats the commit that added frontmatter as an edit, so pages with outdated body text drop out of its candidates. Replaying our history, the old dating would have dropped 36% of the candidates on the day we migrated. Date each page by the last commit that changed its body."
tags: [frontmatter, staleness, migration]
x-okfbp-nav-title: "Frontmatter-only commits hide staleness"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF stale pages: frontmatter-only commits hide stale pages

Moving pages into OKF means a commit that adds frontmatter to every page. If you detect stale pages from git history, that commit looks like a fresh edit and hides the pages you most need to see. We expected this before our migration and changed the detector first. Afterwards we replayed the migration with the old dating to see what it would have done.

## What would have happened, replayed

We use a staleness detector that reads git history. It looks at the files a page talks about, and if one of them changed after the page was last edited, the page becomes a candidate for review. "Last edited" meant the newest commit that touched the page.

A migration commit touches every page and changes only its frontmatter. To the detector, every migrated page would have become newer than the code it describes. Pages whose body text was months out of date would have left the candidate list on the day they were migrated, and the list would have shrunk fastest exactly when we were changing the most files.

After the migration we checked this. We ran the detector's own code over our history twice, once with each dating rule, at the end of each day of the migration and at a few points after it. Only the dating differed; we left out the record of pages already checked.

| When | Candidates, dated by body change | Candidates, dated by last commit | Dropped by the old rule |
|---|---|---|---|
| Migration start | about 150 | about 150 | 0 |
| Each day while other sections migrated | about 150 to 160 | the same | 0 |
| End of the day the how-to pages migrated | about 160 | about 110 | 59 (36%) |
| Two days later | about 160 | about 155 | 7 |
| Ten days later | about 190 | about 190 | 2 |

The old rule never produced a candidate the new rule missed. Most dropped pages came back within days: when a file the page describes changed again, it was newer than the migration commit. But a page that came back was dated from the migration commit, so the detector showed only the changes made after it. On the migration day, 48 more candidates had that later date, and for 35 of them fewer changed files would have been listed. Ten days later, 33 candidates still had the later date.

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

We measured this after the fact. We made the change before the migration started, so the old rule never ran on the migrated pages. Instead we replayed the history: the detector's code, unchanged except for the dating rule, evaluated at the end of each migration day and at points after it, on about 240 to 290 how-to and rule pages of one repository kept by a small team. The calculation is deterministic, so we ran it once per point. We did not judge whether the dropped pages actually needed fixing; most candidates from this kind of detector do not.

Before the migration, we had measured one thing. When we compared the old and new dating on the main branch at that time, 4 of about 150 pages the detector tracked moved their baseline back to an older commit. In each case the newer commit had added a single metadata key to a set of rule files and nothing else. So metadata-only commits were already shifting the dates before any OKF migration began, on a small scale. In the replay, they did not change the candidate list at that point. Your numbers will depend on how often you touch metadata and how many pages you migrate at once.
