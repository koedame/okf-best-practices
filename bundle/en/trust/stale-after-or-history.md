---
type: Practice
title: Leave stale_after empty unless the review date is real, and read staleness from history
description: OKF's stale_after is a fixed date after which a page must be checked again. None of our pages carry one; we detect staleness from version history and fingerprints, and would use stale_after only where a decision's review really falls on a date.
tags: [trust, staleness, lifecycle]
x-okfbp-nav-title: "stale_after or history"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Leave stale_after empty unless the review date is real, and read staleness from history

`stale_after` answers "when should someone look at this again?" with a date. Most pages go stale because something they describe changed, not because a date passed. We detect that change instead, and leave `stale_after` out.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `stale_after` as an absolute time. A page is stale when the current time is at or after it. "Stale means that a person or a process must check the content again. It does not mean that the content is false." A consumer must not treat a value it cannot parse as fresh (OKF v0.3 §5.5).

The value is an RFC 3339 date-time with an offset, or a full date, which means midnight UTC on that day (OKF v0.3 §5). Many parsers and agents read a full date differently, so write the offset; see [A date-only stale_after is a different moment to each reader](date-only-deadlines.md). Like the rest of the provenance and lifecycle keys, it is optional (OKF v0.3 §5).

```yaml
---
type: Reference
title: Supported client versions
stale_after: "<the date the support window is reviewed>"
---
```

## What happened

When we moved our documentation to OKF, we looked at where `stale_after` would go. A search of all our bundles found no page that uses it, apart from analysis notes about other people's tools and a template in our traceability tool.

The pages that go stale for us are pages that describe something else: how-to pages describe scripts and configuration, design pages describe the system's structure, design documents describe code. They go stale when that thing changes. We first wrote that a date picked when the page is written cannot know when that will be. For our how-to pages that was wrong: most went stale soon, and a short date would have landed close to it. What a date does badly is different. It mostly comes due after the page was already fixed, and most of the times it does come due, nothing has gone stale.

We checked this against the version history of about 100 how-to pages, split into about 1,700 versions (from one edit of a page to its next edit). In 75% of the versions, a file the page names changed before the page was edited again. The time from the page edit to that first change had a median of about 1.4 hours; 92% came within a day, and the longest wait was 187 days. A `stale_after` set 7 days after each edit would have fallen after the change in 98% of those versions, and in about 40 versions it would have asked for a review before anything the page names had changed.

We then counted only the versions that really went stale: the next edit of the page changed a line naming a file that had changed in between. That was 350 versions. The page went stale a median of about 6 hours after it was written. 90% went stale within 3.7 days, and the longest took 187 days. A date 7 days after each edit would have come within a week after the page went stale in 92% of them, and before it in 8%. Before counting, we had said that a date landing that close in 50% of them or more would count against our claim, so we changed the claim.

A date restarts at each edit, though. Over all about 1,700 versions, a 7-day date would have come due 161 times; in the rest, the page was edited first. 33 of those 161 came after the page had gone stale. 27 came before it went stale, and 101 came in versions that never went stale by our test. Of the 350 versions that went stale, 290 were fixed before a 7-day date would have come due.

An analysis we did of an external OKF writing skill reached the same place from the other side: its rules for the writer say not to fill in a field it does not know. A writer, human or agent, rarely knows when a page will go stale.

## What we did

We left `stale_after` out and detect the change itself:

- **How-to pages and other prose:** a staleness detector reads version history. It takes the commit that last edited the page, finds the files the page mentions, and flags the page when one of them changes afterwards. Nothing is added to the page. See [Staleness from history](../staleness/staleness-from-history.md).
- **Design pages:** each page lists its source files in `sources` with a hash, and a test fails when a hash stops matching. See [Put trust fields only on the pages that must keep up with a source](trust-fields-where-they-pay.md).
- **Traceability documents:** our traceability tool stores fingerprints of the code and documents each one depends on, and reports a re-check when a fingerprint stops matching.

There is one place where we would use `stale_after`: a design decision whose review trigger really is a date, such as a contract renewal or a support window that ends. Our traceability tool already reports a page past its `stale_after` as a warning, so a decision like that can carry the date without any new mechanism.

## What it costs, and when not to do it

- Without `stale_after`, a generic OKF consumer sees every page as fresh. It does not know about our history-based detector. Only our own tools report staleness.
- History-based detection needs the pages in version control, and it needs the page body to name what it depends on. Pages that mention a file only by its base name, without a directory, are missed.
- A guessed `stale_after` does harm both ways. Set too early, it raises warnings on pages that are fine. Set too late, it tells consumers a stale page is fresh. If you cannot say why a date is the right one, leave the key out.

If your content expires on a schedule (prices, rotations, versions with announced end dates), `stale_after` fits well, and the specification's rule that an unparsable value is never fresh protects you from typos.

## How we know

Reasoned. That no page uses `stale_after` comes from a search of all our bundles, which found none in the frontmatter of about 4,000 pages. The reasons are our own judgement and the specification's text.

The timing figures in "What happened" are measured, once, from version history, and they use a stand-in. "A file the page names changed" is what our history-based detector looks for. Most of those changes do not make the page wrong: in a sample check, about one warning in ten pointed at a page that needed a fix (see [A staleness warning that is right one time in ten must not block](../staleness/low-precision-means-no-blocking.md)). So those figures show how unpredictable the triggers are, not when pages really became wrong. The second set counts only versions whose next edit touched a line naming the changed file. That test also counts an edit that only added a mention of the file. The 50% line was set before that count. The count of how often a date would come due was added afterwards, with no line set in advance. The page stays reasoned: the measured part went against the premise we first wrote, and what is left of the case for history rests on that later count. The dependencies were taken from each page's current text, and the pages describe a repository that changes many times a day. Pages about slower systems will show longer gaps.
