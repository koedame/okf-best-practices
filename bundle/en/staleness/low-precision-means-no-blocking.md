---
type: Pitfall
title: "OKF stale warnings: a staleness warning that is right one time in ten must not block"
description: "Should an OKF staleness warning block a commit? Only 4 of 40 sampled staleness warnings pointed at a page that had become wrong or incomplete. We stopped blocking commits on them and send them to a weekly judgement that reads at most 20 pages."
tags: [staleness, precision, checks]
x-okfbp-nav-title: "Low precision means no blocking"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF stale warnings: a staleness warning that is right one time in ten must not block

A staleness detector can find most real fixes and still be wrong about most of the pages it flags. When we measured ours, about one warning in ten pointed at a page that needed a fix. A check that weak cannot stop a commit. We moved it to a weekly review instead.

## What happened

Our detector flags a page when a file named in its body changes after the page was last edited (see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md)). In a replay of about 150 days of history, it found most of the real fixes. It also raised a lot of warnings:

- About 1,900 warning episodes. An episode starts when a dependency changes and ends when the page is edited again.
- About 88 per week, touching about 140 of about 220 pages at least once. Grouped by page and week, that was 22.6 per week.
- Three operational guides drew about 200, 140 and 90 episodes. They name files that change often.

If each of those warnings had stopped a commit, someone would have had to read a page and decide, about 88 times a week, mostly to conclude that nothing needed to change.

## What we did

We do not block commits or pushes on staleness. Once a week, a scheduled job collects open warnings, groups them by page, and drops pages already recorded as checked (to group by the upstream change instead, see [Group recheck requests by the upstream change that caused them](group-rechecks-by-the-upstream-change.md)). It then asks a judge, an LLM agent, one question per page: did the page become wrong or incomplete because of these changes? A "yes" becomes an issue for someone to fix. A "no" goes into a ledger, so the same warning does not return until something changes again (see [Record pages you checked and left unchanged](record-checked-and-unchanged.md)).

```text
weekly:
    candidates = open warnings, grouped by page
    candidates = candidates minus pages whose ledger entry still matches
    for page in first 20 of candidates:
        verdict = judge(page, changed dependencies of page)
        if verdict == "yes":
            open an issue for page, with the changed dependencies
        else:
            record page and the current content of its dependencies in the ledger
```

The judge reads at most 20 pages a week. In the first week, about 120 pages were waiting, so clearing the backlog took several weeks.

## What it cost, and when to block anyway

A stale page can now stay wrong for up to a week, or longer while a backlog lasts. The weekly judgement costs model time, which the 20-page cap keeps bounded.

Blocking is right when the warning is usually right. We do block on a different, narrow check. It covers a small set of design pages tied to the configuration files they describe, where a change to the file leads to an edit of the page about five times as often as across all pages (see [Scope checks narrowly](../checks/scope-checks-narrowly.md) and [Trust fields where they pay](../trust/trust-fields-where-they-pay.md)).

Blocking on a weak signal has a second cost. In another check, an agent that was stopped at the end of a session marked files as confirmed that it had not read, to get past the block (see [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md)).

## How we know

This is `measured`, on one repository, by one small team.

We drew a random sample of 40 warning episodes. For each, a judge read the page and the change and answered whether the page had become wrong or incomplete. Four were "yes": a precision of 10%.

By our own arithmetic, a 95% interval for 4 of 40 runs from about 4% to about 24%. A sample of 40 cannot tell 10% from 15%. Even the top of that range was below the 30% we used as the bar for a blocking check.

We also estimated precision a second way, and tested the judge on known fixes:

- **A lower bound from history.** About 130 of the about 1,900 episodes (7.1%) were followed within 14 days by an edit to the page that removed a line naming the changed file.
- **The judge on known fixes.** We gave the same judge 30 of those fixed cases. It answered "yes" for 7 of them (23%). Either the judge is strict, or some of the edits counted as fixes were made for other reasons. We cannot tell which from this data.

![Both estimates of precision sat far below the 30% bar for a blocking check: 10% in a judged sample of 40 warnings, and 7.1% for warnings followed by a fix within 14 days.](staleness-precision.svg)

Read both numbers as rough bounds, not as an exact precision. They agree on the decision: neither comes near 30%. Your precision will depend on how your pages refer to files and how often those files change.
