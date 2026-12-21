---
type: Practice
title: "OKF staleness check: run a check only where page and file are tightly linked"
description: "Where to run an OKF staleness check: across all pages it was right about one warning in ten when we sampled it. We kept the same mechanism but pointed it at 11 configuration files and the 17 design pages that describe them. There, about one stamp in three came with an edit to the page, about five times the rate across all pages."
tags: [checks, staleness, scope]
x-okfbp-nav-title: "Scope checks narrowly"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF staleness check: run a check only where page and file are tightly linked

Before you make a check blocking, find out how often its warnings are right. If most are wrong across the whole bundle, do not tune the threshold; shrink the target. We had a staleness check that was right about one warning in ten across all pages. We kept the mechanism and ran it only on a small set of pages whose relationship to their source files is direct.

## What happened

We wanted to know whether recording source hashes in frontmatter would tell us when pages went stale. A page lists the files it is based on; when a file changes and the page does not, the page is flagged.

We replayed about five months of history, about 2,200 commits, against a documentation set of about 220 pages, as if every page had carried those hashes. The replay raised about 1,900 warnings, about 88 a week, spread over about 140 of the pages.

Then we read a random sample of 40 warnings and asked of each: did the page actually become wrong or incomplete? Four did.

![Across all pages, about 9 in 10 sampled warnings were false alarms.](scope-checks-narrowly.svg)

A second number agreed. Only about 7% of warnings were followed, within 14 days, by an edit to the page whose removed lines named the changed file. That is a lower bound, but it is the same order.

At that rate, a blocking check would have stopped work nine times for every real problem. Most pages mention files in passing: a how-to page names a script, a reference page names a config file it does not describe line by line. A change to those files usually does not change what the page says.

## What we did

We did not put the hashes on every page. We kept the mechanism for one bundle where the link between page and file is tight: design records that describe the system's configuration.

- **11 configuration files** are in scope: container definitions, network allow-lists, job settings, and similar.
- **17 design pages** describe them. Each page lists in `sources` the configuration files it describes.
- **Every configuration file must be covered.** If a file in scope is not in any page's `sources`, the check fails. Coverage is enforced; links from elsewhere are not.

```yaml
---
type: Component
title: Report scheduler
description: Which machine runs the scheduler, what it reads and what it may call.
sources:
  - id: compose
    resource: ../../compose.yaml
x-acme-sha256:
  compose: 7e0b2c19a4d85f31
---
```

```text
$ check-bundle --scope design
design/components/report-scheduler.md: compose.yaml changed since this page was stamped.
  Read the page, fix it if needed, then: check-bundle stamp design/components/report-scheduler.md
config/firewall-allow.yaml: not in the sources of any design page.
2 problems
```

The rest of the documentation is still checked for staleness, but by a separate, non-blocking process that reviews candidates weekly; see [Low precision means no blocking](../staleness/low-precision-means-no-blocking.md).

## What it costs, and when not to do it

- **Someone has to choose the scope and keep it current.** A new configuration file is outside the check until it is added to the list.
- **Pages outside the scope can go stale without any block.** That is the trade: fewer false alarms, and nothing forces those pages to be read.
- **The scoped check is still strict.** Any change to a listed file blocks until the page is stamped, even when the change is irrelevant. We accept that because the stamp is cheap when nothing needs fixing: read, confirm, record.
- **A file that many pages name is noisy even inside the scope.** Our container definition file is in the sources of five design pages. When it alone changed, the page text was edited in only 14 to 19% of the stamps. Files named by one to three pages were followed by an edit in about half of them. If one file feeds many pages, consider splitting what each page claims about it.

Do not narrow a check that is already usually right. If your sample says most warnings are real, the whole bundle is the right scope.

## How we know

The one-in-ten figure is measured: a five-month replay over about 220 pages, one random sample of 40 warnings. Your documents will differ; sample your own warnings before deciding. We measured the narrowed scope later, from the commit history of about two and a half weeks, about 370 commits that touched the design pages. We counted every stamp, meaning every time a page's recorded hash for one of its configuration files changed, about 890 in all. A stamp is the moment the scoped check made someone read the page. In 34% of them the same commit also changed the page's text, and in 41% the text had changed at some point since the previous stamp. Across all pages, the comparable figure was the 7% lower bound above, so the narrowed check is followed by an edit about five times as often.

That is better, but it is not a majority: most stamps still end with the page unchanged. What we could not measure is whether the reading was needed, which is what the scoped check actually asks for; nobody judged a sample of stamps by hand. The edit counts include edits made for other reasons, and the scope changed a little during the period. For where `sources` and other trust fields are worth writing at all, see [Trust fields where they pay](../trust/trust-fields-where-they-pay.md).
