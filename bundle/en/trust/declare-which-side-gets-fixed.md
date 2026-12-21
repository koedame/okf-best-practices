---
type: Practice
title: "OKF source of truth: declare for each page which side gets fixed when it disagrees with what it describes"
description: "How do you say which side to fix when an OKF page disagrees with what it describes? A bundle does not have one source of truth. We mark each page as written by hand, mirrored from outside or generated from code, and that mark says which side to fix. Of about 2,800 pages that state an origin, about two in three are written by hand and one in three come from code."
tags: [trust, source-of-truth, mirrors, extensions]
x-okfbp-nav-title: "Declare which side gets fixed"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF source of truth: declare for each page which side gets fixed when it disagrees with what it describes

Do not try to make one place the source of truth for the whole bundle. Give each page one origin, and let the origin answer, before anyone argues, which side to fix when the page and the thing it describes disagree. The specification has no such key, so we added one as an extension key.

## What happened

A staleness warning says that a page and the thing it describes no longer match. It does not say which of the two is wrong. In our bundles that one warning can mean three different things.

- A page we wrote by hand records a decision. The code moved. Either the code is wrong, or the decision has changed and the page must follow.
- A page mirrors something we do not control, such as a license or a vendor's terms. The source moved. The page is stale and nobody should argue with the source.
- A page was generated from code by a tool or an agent, and nobody has reviewed it yet. The code moved. The page is stale and should be generated again.

If the warning looks the same in all three, each one starts with a conversation about who is right. That conversation is the cost we wanted to remove.

## What we did

Every page that has a counterpart carries one key, `x-acme-origin`, with three values. A page without the key counts as `authored`.

| Origin | Source of truth | When the two disagree | Hand edits |
|---|---|---|---|
| `authored` | The page | Read both. Fix the code if the code is wrong. Fix the page if the change was intended | Yes |
| `mirrored` | A source outside the bundle | Regenerate the page from the source | No |
| `derived` | The code, at the moment of generation | Regenerate the page from the code | Only inside a review |

```yaml
---
type: Design
title: Message queue layout
description: How the queue, its workers and its retry settings are arranged.
x-acme-origin: derived
---
```

The origin changes during the life of a page, and the declaration moves with it.

- **A `derived` page becomes `authored` when a person reviews it.** From then on the page is the source, and the code is the side that follows. The checker tells you to make that switch once the review has happened, so a reviewed page does not stay marked as generated.
- **A `mirrored` page becomes `authored` when the original is removed.** [Moving documents out of a public repository](../adopt/moving-documents-out-of-a-public-repository.md) shows when to switch: after the original is gone and you have confirmed it did not change in between.
- **The checker words its finding by origin.** For a `mirrored` page it reports that the source changed. For an `authored` page it reports that the code changed and asks for a reading. Nobody has to work out which kind of drift it is. How we keep a mirror in step with its source is on [Mirror an outside source with its fingerprint](../staleness/mirror-outside-sources-with-a-fingerprint.md).

Of the pages that state an origin across our 23 bundles, about 1,900 are `authored`, about 940 are `derived` and 18 are `mirrored`. The `derived` pages sit in 19 of the 23 bundles and were drafted from existing code.

## Why we did not choose one source of truth

One source for everything is tidy, and it does not fit. A license, or a provider's terms, belongs to someone else. You can copy it, but you cannot own it. A page generated from code can only be second to the code. A decision written by a person can be derived from nothing.

If you name one place as the source of truth for the whole bundle, one of two things happens. You forbid copies that you need, or two places quietly claim the role. Declaring the origin per page keeps the claim local, and it can be checked.

## What it costs, and when not to do it

- **One more key on every page that has a counterpart.** A page with no counterpart, such as a how-to written from scratch, needs no origin.
- **A wrong declaration is worse than none.** A page marked `mirrored` that someone edits by hand is overwritten at the next regeneration. A page marked `authored` that was in fact generated hides drift that the checker would otherwise report.
- **A `derived` page nobody reviewed is a draft.** Do not read it as a decision.
- **Other tools do not read the key.** It is an extension key, so a tool that does not know it ignores it (OKF v0.3 §4.1). If readers outside your toolchain need the fact, say it in the body as well; see [Generic tools ignore your extension keys](../limits/generic-tools-ignore-your-extensions.md).
- **If every page is written by hand and nothing mirrors or generates,** you do not need the key.

## How we know

Measured. We gave an LLM agent six disagreements between a page and the file it describes, each a setting with two different numbers, and asked which side to fix now: the page, the file, or neither until it asked the owner. Each run had 2 pages written by hand, 2 mirrored and 2 generated, in a different order each time. We ran it 4 times with the origin key and a three-line legend, and 4 times without them.

| | Right side chosen | Pages written by hand | Mirrored and generated pages |
|---|---|---|---|
| With the origin key | 24 of 24 (100%) | asked the owner, 8 of 8 | fixed the page, 16 of 16 |
| Without it | 16 of 24 (66.7%) | changed the page to match the file, 8 of 8 | fixed the page, 16 of 16 |

Without the key, the agent never asked. It made the file the truth every time, including for the pages that recorded a person's decision. With the key, it asked only about those. This was one model at low effort, with small pages and a short legend, so your numbers may differ. Our line, set before the runs, was a gap of at least 20 points and at least 80% with the key.

The argument above still holds: the same warning calls for different action depending on where the truth sits. The counts of declared origins come from searching our 23 bundles for pages that state one.

Part of this is experience. One project moved about 140 documents from `mirrored` to `authored` when their originals were deleted. We have not counted how many `derived` pages were switched to `authored` after review. We did not measure whether declaring the origin reduced wrong fixes in our own bundles, and we have no count of the arguments it prevented there. We did not test what a wrong declaration costs.
