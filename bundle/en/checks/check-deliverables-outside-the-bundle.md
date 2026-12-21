---
type: Practice
title: "OKF deliverables check: on a made-up bundle, it reported all 30 planted mistakes in six readable formats, and none without a declaration"
description: "Can an OKF checker verify deliverables stored outside the bundle? We planted five mistakes in one report saved in eight formats. The checker found all 30 in the six readable formats, none when the report was not declared, and reported the PDF and spreadsheet as not read. None of about 25 of our bundles uses it yet, so its value is reasoned."
tags: [checks, deliverables, figures, coverage]
x-okfbp-nav-title: "Check deliverables outside the bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF deliverables check: on a made-up bundle, it reported all 30 planted mistakes in six readable formats, and none without a declaration

A bundle passes its checks, and the slide deck made from it still quotes a retired ID, shows an internal ID to a customer, or gives a number the bundle no longer holds. A checker that stops at the bundle's edge cannot see this. Declare each deliverable as a page, let the checker read its text, and have it say which files it could not read.

We measured that the checker finds what it was built to find, on a made-up bundle. We have no real case of use, so the advice below, to declare and read your deliverables, is reasoned.

## The gap

A deliverable is a file the bundle produces or describes but does not contain: a slide deck, a report, a spreadsheet of results, a document for a customer. Its text mentions requirement IDs and quotes numbers. The bundle may change after the file was made, and the file will not notice.

Two kinds of mistake follow. An ID in the text may point at a page that no longer exists, or that is deprecated. A document for customers may show an internal ID that means nothing to them. And a figure in the text, such as "99.9% availability", may differ from the value the bundle now holds.

## What we built

A page names who the deliverable is for and which files it covers.

```yaml
---
type: Report
title: Quarterly availability report
x-acme-audience: customer          # internal | customer
x-acme-code:
  - deliverables/report.docx
x-acme-figures:
  - text: "99.9%"
    value: metrics.availability     # which value in the bundle this number is
---
```

For each declared file in a readable format (HTML, Markdown, text, CSV, XLSX, DOCX, PPTX), the checker reads the body and compares it with the bundle.

- **An ID the bundle does not have, or has retired,** is reported.
- **An internal ID in a customer document** is reported. For customers, write the ID as words.
- **A file the checker cannot read,** such as a PDF, is reported as unread. So is a page whose files are all in unreadable formats. The report says "not checked", and not "passed".
- **A figure is matched to a declared value.** Rounding is allowed: 99.87 matches `99.9%`. The values 100% and 0 match only when exact, so 99.96 written as 100% is a mismatch, because rounding would otherwise hide a shortfall.
- **A number that cannot be compared** is reported as unchecked.
- **A number with no declaration** is counted and only the count and the first five are shown. Nothing guesses which bundle value an unexplained number means, because a coincidence of values would give false matches.

Tie each deliverable to the pages its text relies on, with the same one-direction links you use elsewhere (see [Write each relationship once, from downstream to upstream](../links/write-links-in-one-direction.md)). Then a change to those pages can send the deliverable back for a read.

## What it costs, and when not to do it

- **A declaration for every figure.** Someone must say which bundle value each quoted number is. That takes more work than the check saves for a one-off report.
- **Partial coverage.** Formats the checker cannot read stay unchecked, and a short "unchecked" line is easy to ignore.
- **Noise from undeclared numbers.** A long deliverable can hold hundreds of numbers nobody declared, and the report shows only a count and the first five.
- **Skip it if deliverables are hand-made once.** If nothing is produced twice, read it by eye.

The rule underneath is the one in [When a checker cannot run, the answer is not "pass"](checkers-must-fail-closed.md): a file the checker could not read must not look like a file that was fine.

## How we know

Measured, for the claim in the title. We made a small bundle and put the same five mistakes into one report saved in eight formats: an ID the bundle lacks, a retired ID, an internal ID in a customer report, a wrong figure, and 99.96 written as 100%. In the six readable formats, the checker reported all 30 mistakes. With the same files present but no declaration, it reported none. The PDF was reported as not read. So was the spreadsheet, because the machine lacked the library that opens spreadsheets. Neither looked like a pass. We also wrote tests for each step: 28 for the text check and 33 for the figure check, including the cases that keep 100% and 0 from passing by rounding.

This shows the checker works as built, on mistakes we chose. It does not show how often real deliverables go wrong. We looked through about 25 project bundles, and none of their pages declares an audience or a list of figures. So no real deliverable has been checked this way, and the advice to declare them is reasoned.

We also looked for real deliverables outside our bundles, such as slides, reports and spreadsheets, and found none to check. IDs cited from other documents could not be checked either, because an ID is only unique within its bundle. Without a declaration, a stale ID and an ID from another bundle look the same. To measure the value, a bundle that produces the same report again and again would need the declarations for a month or so. Then we would count the mistakes found and the minutes the declarations took.
