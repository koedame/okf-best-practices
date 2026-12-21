---
type: Practice
title: "OKF status values: use only draft, stable and deprecated, and be strict only with stable"
description: "Which status values should an OKF page use? OKF treats any status value other than its three as not current, so a custom value quietly removes a page from current knowledge. We keep the three values, mark undecided proposals with an extension key, let draft pages break rules with warnings, and turn those warnings into errors once a person reviews the page and it becomes stable."
tags: [trust, lifecycle, status]
x-okfbp-nav-title: "Three status values"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF status values: use only draft, stable and deprecated, and be strict only with stable

`status` has three values in OKF, and anything else makes a page disappear from what consumers treat as current. Keep to the three. Put other states in extension keys, and use `draft` to allow work in progress while holding `stable` pages to every rule.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `status` as one of `draft`, `stable` or `deprecated`, and a missing `status` means `stable`. An unknown value is not stable: consumers leave the page out when they narrow to current knowledge. `superseded_by` is one path and has meaning only when the status is `deprecated`. When a concept is moved or removed, a short deprecated concept should stay at the old path (OKF v0.3 §5.4). The specification lists "unknown `status` is not stable" among the clarifications in v0.3 (OKF v0.3 §13.2).

So a team that invents `status: proposed` or `status: in-review` has not added a state. It has hidden those pages from any consumer that filters for current knowledge.

## What we did

**Three values only.** Our traceability documents are not supposed to carry a fourth value. When we counted, one page did, out of about 2,500 pages with a `status`: `status: superseded`, on a note whose job was done. The consumer script published alongside the specification left it out when narrowing to current knowledge. The specification's validator warned about it. Our own tool's checker reported nothing at the time, so the page dropped out quietly. The checker has since gained a warning for status values outside the three. The page was an old draft of a text whose current wording lived elsewhere, so in this case dropping it lost nothing. Back then, the checker would have been equally silent about a page that was still needed.

A proposal that has not been decided gets an extension key instead:

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

The page stays visible to every OKF consumer as a draft, and our own tools can find proposals by the extension key.

**Lenient with draft, strict with stable.** Our traceability tool checks each document against the project's rules (required sections, links to upstream documents, test coverage). For a `draft` document, a rule violation is a warning, even when the rule is an error-level rule. It shows in the lists but does not stop the build. When a person reviews the document and records the review, the tool sets it to `stable`, and from then on the same violations are errors.

In our bundles, the leniency has not yet mattered. In a copy, we switched all of about 2,100 draft pages in 21 bundles to `stable` and ran the checker again. Errors stayed at 2 and warnings rose from about 80 to about 150: every error-level rule was already met, so no error had been held back as a warning. The mechanism itself works as described. When we raised every rule to error level in five bundles, the pages as they were (mostly draft) gave no errors, and the same pages set to `stable` gave about 190.

| Status | Rule violations | Who moves it |
|---|---|---|
| `draft` | warnings; listed, the build continues | written this way by agents and people |
| `stable` | errors; the build fails | a person, by recording a review |
| `deprecated` | out of coverage and rules; links to it are reported | anyone replacing it, with `superseded_by` when one page replaces it |

**Warn the reviewer before the review.** A review changes what fails the build. When we ask someone to review a document, we tell them first: "once you review this, its gaps will start failing the build." A reviewer who does not know that could approve a page and turn the main branch red for everyone.

**Start lenient, tighten later.** All the traceability documents we created when we adopted the tool were unreviewed, so none of them could stop the build until a person reviewed them. The tool also lets a project start with a lighter rule profile and raise the strictness later.

**Deprecate, do not delete.** A replaced document stays in place with `status: deprecated`. Coverage and rules skip it, links to it are reported so they can move to the successor, and history remains readable. See [Write superseded_by relative to the page](../links/superseded-by-needs-bundle-paths.md) for how to point at the successor.

## What it costs, and when not to do it

- The three values cannot express "in review", "approved by legal" or "blocked". Those go in extension keys, which generic OKF consumers ignore.
- Draft pages can pile up with warnings that nobody reads. Strictness arrives only with review, so a bundle where nobody reviews stays lenient forever. We have seen this happen. The largest of our project bundles, about 1,400 documents, kept every document at `draft` for its first 9 days and about 180 commits: 0 stable. Another, about 210 documents, had 0 stable after 12 days. In both, the strict side of this practice never switched on.
- Because a missing `status` means `stable` (OKF v0.3 §5.4), a page written without a status is already held to every rule. If your tool generates pages, have it write `status: draft` explicitly.

If you do not run rules against your pages, the draft-versus-stable strictness does not matter to you. The first rule still does: do not invent status values.

## How we know

Measured. The rules are built on the specification's definition of `status` (OKF v0.3 §5.4), and we measured what a custom value does.

We took 30 real pages with `draft` or `stable`, picked at random from about 2,900, and gave each one 7 custom values in turn: `proposed`, `in-review`, `approved`, `superseded`, `wip`, `Draft` with a capital letter, and `stable` with a trailing space. In all 210 cases, the consumer script published alongside the specification left the page out when narrowing to current knowledge, and the specification's validator warned. The same 30 pages with `draft`, `stable` or no `status` stayed in, 90 out of 90. An empty `status` also stayed in, 30 out of 30, because the script reads it as missing, which means `stable`. We gave our own checker 4 of the custom values. It now warns about each, 4 out of 4, but as a warning that does not fail the build. Each case ran once.

The other parts are measured too. We counted `status` values across about 3,750 pages in our bundles and in the version history of their status lines (about 380 additions); two values outside the three ever appeared, and one is still there. We ran the specification's consumer script and validator, and our own checker, on the bundle that has it, once each. That is one example, not a measure of how often custom values cause harm. We also ran the draft-to-stable switch above once on copies of our bundles. The result depends on a project's rules: ours put most rules at warning level, so a project with more error-level rules will see the leniency matter more. The run with 210 custom values above is what tests the central claim.

When we later counted the bundles of about 20 projects one by one, the custom value turned up again on that same page, in a small bundle of notes. None of the other bundles whose status values we counted had one. The counts of draft and stable documents in the two larger bundles come from the same survey, taken once.
