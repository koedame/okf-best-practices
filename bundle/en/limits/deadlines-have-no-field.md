---
type: Concept
title: "OKF deadlines: deadlines and milestones had no field, so one project kept them in a note"
description: "Can OKF frontmatter hold deadlines and milestones? One project rewrote its plan twice in a day, into a rough first release and a ledger of deferred work with deadlines, and listed 7 things that neither OKF nor its tool could express. Dates, milestones and \"not now, but by then\" lived in a note, a custom phase and the ticket system."
tags: [limits, planning, frontmatter]
x-okfbp-nav-title: "Deadlines have no field"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF deadlines: deadlines and milestones had no field, so one project kept them in a note

An OKF bundle can say what a document is, where it came from and when it must be checked again. It has no place for when something is due. One of our project bundles needed that, found no field in the specification or in its tool, and wrote down what was missing.

This page is measured for its title. We gave past due dates to test pages in four ways and ran an official validator and our checker on them, and we looked for due dates across about 25 bundles. The numbers are under "How we know".

## What happened

One project rewrote its roadmap twice in one day, in commits of 29 and 39 files. A three-stage plan became a rough first release plus a ledger of work deferred until after it, each row with a deadline. Requirements that did not have to be in the first release were moved out of it: 23 items of a baseline requirement set were sent to a later phase.

The project also wrote a note listing what it could not express in the bundle:

1. **A deadline.** Deferred items could name a later phase, but not a date or a deadline counted from an event, such as 14 days after release.
2. **The ledger itself.** No document type or key held a deferred item with its reason, deadline, state and the number of times it had been postponed, so no check could find an expired row, a row without a reason, or a second postponement.
3. **"Not now, but by then" on a requirement.** Priority described the current iteration only. Marking a requirement as one the project would not do stopped it counting toward the baseline, so the ledger rows were not written as requirements.
4. **Whether a requirement can be undone.** There was a free tag for it, but no key, and nothing checked that such a requirement stayed at "must" and out of the ledger.
5. **A review finding moved to the ledger.** The review record had no field for "deferred to the ledger".
6. **What the release check looks at.** It counted verified requirements only, not the legal checklist or the owner's decision to publish.
7. **Anything happening on the day.** The tool sends no notice when a date arrives.

## What the specification gives

OKF's time keys are `generated.at`, `verified[].at`, `stale_after`, `sources[].last_modified` and `usage_window` (OKF v0.3 §5). None of them is a due date. `stale_after` is the closest: it marks when a person or a process must check the content again, and stale does not mean false (OKF v0.3 §5.5). `status` has three values, `draft`, `stable` and `deprecated` (OKF v0.3 §5.4), with nothing for planned, deferred or overdue. An `x-` key could hold a date (OKF v0.3 §4.1), but a generic tool would not act on it.

## What we added

The project changed its phase names, which the tool allows, from four default phases to three, and added a final phase of its own, `cleared`, as the place deferred items go. The deadlines and delays stayed outside the tool, in a table in the note and in tickets. A reminder on the deadline came from the ticket system's waiting feature, not from the bundle.

## What it costs, and when not to do it

The release check still says the project cannot release: 8 of its 16 release requirements are unverified. It cannot see the ledger, the legal checklist or the owner's decision, so a person has to read the note to know how close the release is. The phases are an agreement outside the tool, and nothing warns when a deadline passes.

If you need deadlines now, this project's split is one way to do it: the plan and its reasons in a note in the bundle, the dates and the reminders in the ticket system.

## How we know

This is `measured` for the title: there is no field that acts on a due date, and due dates end up in notes. Before measuring, we wrote down what would count against it: a validator or checker finding that says a date has passed on a due-date key, or a bundle that keeps due dates in frontmatter.

We wrote a test bundle with four pages, each with a date that had already passed, and ran the official validator and our checker.

| How the date was written | Official validator | Our checker |
|---|---|---|
| A `due` key | "extension key without the x- prefix" | nothing |
| An `x-` key for the due date | nothing | nothing |
| `stale_after` | "the concept is stale" | "past stale_after; re-check" |
| `status: deferred` | "status is draft, stable, or deprecated" | the same |

Neither tool said that a due date had passed. `stale_after` was flagged, but as a date to check the content again, not a date to finish the work. Since the project wrote its note, our checker has gained two dates it acts on: a closing day for a provisional answer to an open question, and an end date for a quarantined test. Neither holds a deadline for deferred work.

We then searched about 25 bundles. No page has a due-date key in its frontmatter. In 3 other bundles we found a date by which something must happen, written in a note's prose: an expiry to renew, a token's end date, and a list of exceptions with end dates. Each check ran once and gives the same result each time.

The 7 items above are the project's own list, which we read. We also read the two commits that rewrote the plan and the tool's status and checker output at one point in time. We have not built a field for deadlines or tested one.
