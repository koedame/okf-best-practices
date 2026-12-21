---
type: Pitfall
title: "OKF link dependencies: links are not dependencies"
description: "Whether OKF links between pages should count as staleness dependencies: when we treated every link as one, the links added about 14 times as many warnings as the baseline and raised recall by 2.6 points. Keep links for reading and declare dependencies separately."
x-okfbp-nav-title: "Links are not dependencies"
tags: [links, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF link dependencies: links are not dependencies

A link tells a reader where to go next. It does not tell a tool that the linking page goes stale when the target changes. When we let links carry staleness, the links added about 14 times as many warnings as we had without them, and caught almost nothing new.

## What happened

We wanted a staleness detector: when a file a page describes changes, flag the page until someone edits it. We tested it by replaying about five months of history (about 2,200 commits, about 220 pages) under two conditions.

- **Links ignored.** A page depended only on the repository files whose real paths appeared in its body: scripts, configuration, and similar. Other pages did not count.
- **Links as dependencies.** The same, plus every mention of another page was turned into a link, and dependencies were followed through links transitively. If page A links to page B and a file under B changes, A is flagged too.

A warning was one episode: from the commit where a dependency changed until the page was edited again. The ground truth was about 1,400 pairs where a dependency changed and, within 14 days, the page was fixed in a separate commit whose removed lines named that dependency.

![Following links added about 14 times the baseline warnings and raised recall only from 54.2% to 56.8%.](links-are-not-dependencies.svg)

| | Links ignored | Links as dependencies |
|---|---|---|
| Recall (pairs flagged when the dependency changed) | 54.2% | 56.8% |
| Warnings raised | about 1,900 | about 1,900 + about 26,000 |

The extra warnings came through hub pages. A few pages that many others link to (overview pages and widely used how-to pages) changed often, and every page that linked to them inherited each change.

The baseline was not quiet either. When we read a random sample of 40 baseline warnings, 4 (10%) pointed at text that had become wrong or incomplete. Multiplying that by 14 would have buried the useful warnings.

### A bundle that did the opposite

Another project bundle made the opposite choice, and the cost showed up as warnings nobody read. When it copied in a set of rule documents from another repository, it turned the mentions between the copied documents into typed dependency links: about 280 of them. Its tool marks every link that depends on a document for re-check when that document changes. The links gathered on a few hubs: 107 documents are depended on, and the most depended-on ones have 12, 10 and 9 documents leaning on them.

Over two days, a few of those hub documents were corrected to match how work was really done. Each correction marked its downstream links. 36 links ended up waiting for a re-check, most of them from three documents (11, 7 and 6 links). When we counted, 6 to 7 days later, none of the 36 had been looked at. The bundle had lowered these warnings to information and blocks on no check, so nothing forced anyone to read them. We did not check how many of the 36 needed a fix.

## What we did

We kept links for readers and declared dependencies in a separate place.

The specification gives us room for this. A link "asserts an untyped, directed relationship" ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). It says one page points at another, not why. The bundle graph is the links plus the path fields (OKF v0.3 §6.4); `sources` is one of those path fields (OKF v0.3 §5.1, §6.2). We use `sources` where a page restates a file:

```yaml
---
type: Design Record
title: Job runner limits
description: How many jobs each runner takes, and where that number is set.
sources:
  - id: runner-config
    resource: https://git.example.com/acme/ops/blob/main/config/runner.yaml
---

The runner takes four jobs at a time. See [How jobs are queued](../concepts/job-queue.md) for the order.
```

The link to `job-queue.md` stays a link. Only `runner.yaml` can make this page stale. A source outside the bundle is written as a full URL: a value that resolves outside the bundle root is external, and consumers must not read it as a local file (OKF v0.3 §6).

The detector follows the same split:

```text
for page in bundle:
    deps = declared_sources(page) or file_paths_in_body(page)
    # pages reached by links are not added to deps
    base = last_commit_that_edited(page)
    for dep in deps:
        if changed_since(dep, base):
            warn(page, dep)
```

When one document truly depends on another document, our traceability tool records it as a typed link in an extension key, not as a body link. See [Write each relationship once, from downstream to upstream](write-links-in-one-direction.md).

## What it costs, and when not to do it

- You give up the 2.6 points of recall that links would have added.
- Someone has to write `sources`, or the detector has to read file paths out of the body. Paths mentioned only by base name (`runner.yaml` without a directory) were missed: about 120 pairs in our replay.
- If your pages are short summaries that restate the pages they link to, a change to the target may really invalidate them. Declare those few dependencies explicitly instead of turning on link propagation for the whole bundle.

## How we know

Measured, once, on our own history: one replay of about 2,200 commits over about five months, about 220 pages, against about 1,400 ground-truth pairs. The pages followed OKF v0.2 at the time. The 10% precision comes from reading a sample of 40 warnings.

The bundle that turned mentions into dependencies was counted once, from its link records and its checker's output, about 12 days after it was created. That gives the number of open re-checks and how long they had been open, not how many were right.

Your multiplier depends on how many hub pages you have and how often they change. A bundle without hubs may see a much smaller increase. The direction should hold: transitive propagation through untyped links adds warnings faster than it adds true positives.
