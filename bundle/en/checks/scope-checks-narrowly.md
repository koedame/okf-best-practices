---
type: Practice
title: Run a check only where it is usually right
description: A staleness check across all pages was right about one warning in ten when we sampled it. We kept the same mechanism but pointed it at 11 configuration files and the 17 design pages that describe them, where a change to the file nearly always means the page needs reading.
tags: [checks, staleness, scope]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Run a check only where it is usually right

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

Do not narrow a check that is already usually right. If your sample says most warnings are real, the whole bundle is the right scope.

## How we know

The one-in-ten figure is measured: a five-month replay over about 220 pages, one random sample of 40 warnings, read by hand. Your documents will differ; sample your own warnings before deciding. The narrowing itself is experienced: we moved to the 11-file scope and have run it since, but we did not repeat the sample on the narrowed scope, so we have no precision figure for it. For where `sources` and other trust fields are worth writing at all, see [Trust fields where they pay](../trust/trust-fields-where-they-pay.md).
