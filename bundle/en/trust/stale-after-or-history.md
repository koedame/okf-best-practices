---
type: Practice
title: Leave stale_after empty unless the review date is real, and read staleness from history
description: OKF's stale_after is a fixed date after which a page must be checked again. None of our pages carry one; we detect staleness from version history and fingerprints, and would use stale_after only where a decision's review really falls on a date.
tags: [trust, staleness, lifecycle]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Leave stale_after empty unless the review date is real, and read staleness from history

`stale_after` answers "when should someone look at this again?" with a date. Most pages go stale because something they describe changed, not because a date passed. We detect that change instead, and leave `stale_after` out.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `stale_after` as an absolute time. A page is stale when the current time is at or after it. "Stale means that a person or a process must check the content again. It does not mean that the content is false." A consumer must not treat a value it cannot parse as fresh (OKF v0.3 §5.5).

The value is an RFC 3339 date-time with an offset, or a full date, which means midnight UTC on that day (OKF v0.3 §5). Like the rest of the provenance and lifecycle keys, it is optional (OKF v0.3 §5).

```yaml
---
type: Reference
title: Supported client versions
stale_after: "<the date the support window is reviewed>"
---
```

## What happened

When we moved our documentation to OKF, we looked at where `stale_after` would go. A search of all our bundles found no page that uses it, apart from analysis notes about other people's tools and a template in our traceability tool.

The pages that go stale for us are pages that describe something else: how-to pages describe scripts and configuration, design pages describe the system's structure, design documents describe code. They go stale when that thing changes, which can happen the day after the page was written or not for a year. A date picked when the page is written cannot know which.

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

Reasoned. That no page uses `stale_after` comes from a search of all our bundles. The reasons are our own judgement and the specification's text. We have not compared `stale_after` against history-based detection on the same pages.
