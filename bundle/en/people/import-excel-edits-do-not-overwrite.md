---
type: Practice
title: "OKF Excel review: take spreadsheet edits in through an import that never overwrites"
description: "How to take reviewers' spreadsheet edits back into OKF documents without overwriting them. Export rows with a hidden fingerprint of every column the sheet can change, import only the differences, never write a row that also changed in the document, and hand deleted rows and unknown columns back to a person. In 72 replayed round trips, writing every row back would have overwritten 12% of the rows after one day and 62% after two weeks."
tags: [people, review, spreadsheets]
x-okfbp-nav-title: "Spreadsheet edits never overwrite"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF Excel review: take spreadsheet edits in through an import that never overwrites

Many reviewers want to read and correct requirements and test lists in a spreadsheet such as Excel, not in Markdown. A ban on this tends not to hold. Give the spreadsheet a route in instead, keep the Markdown documents as the source of truth, and treat the spreadsheet as a temporary place to edit.

This page is measured. We replayed 72 spreadsheet round trips over the history of six of our bundles. Writing every row back would have overwritten 30% of the exported rows; the import described here overwrote one change, in a column its fingerprint did not cover.

## The problem

A spreadsheet export is a copy. While a reviewer works in it for a day or a week, the documents it was exported from keep changing. A naive import, which writes every row back, silently throws away whatever changed in the documents in the meantime. A row the reviewer deleted may be a deliberate removal or a mis-click, and an import that deletes the document cannot tell which.

## What we decided

Our traceability tool exports and imports spreadsheets with these rules. The tool does the comparison; an LLM agent or a person decides what goes back into the documents.

- **Record what you exported.** Each exported row carries a hidden fingerprint column, and a hidden sheet holds the content as it was at export time.
- **Import differences only.** The import compares each row with its recorded export-time content and reports only the cells that changed. A change to the documents is made afterwards, by an agent or a person, from that report.
- **Never overwrite a row that changed on both sides.** If the document also changed after the export, the row is marked as a conflict and nothing is written. Someone compares three versions: the export, the spreadsheet row and the document now.
- **Fingerprint every column the sheet can change.** The fingerprint decides what counts as "changed in the document". Ours covered the title, the description and the body, but not the links or the status. A document whose links or status changed after the export was not marked as a conflict.
- **Report deleted rows, do not act on them.** A row missing from the spreadsheet goes into a `removed` list. A person confirms it before the document is deprecated; see [When a decision is replaced, keep the old record and mark it](supersede-dont-delete.md).
- **Keep unknown columns.** A column the exporter did not write is returned as extra data, not dropped. A reviewer who adds a "comment" column has told you something.
- **Report edits to fields that are not theirs to edit.** If a reviewer changes a trust value in the sheet, the import lists it separately. A reviewer typing "reviewed" in a cell is not a human confirmation of a document; see [What human confirmation means](what-human-confirmation-means.md).
- **Do not raise trust on import.** A document updated from the spreadsheet stays unconfirmed until a person looks at the difference.

A report from the import looks like this:

```
sheet: requirements-review.xlsx   exported: 14 rows
changed:   REQ-0003 description; REQ-0007 priority
conflict:  REQ-0005 (document changed after export; not written)
removed:   REQ-0011 (row missing; document kept)
extra:     column "reviewer note" on 4 rows
```

## What it costs, and when not to do this

- **A second route to maintain.** The exporter and importer are code you test, and every new field needs a rule for what a spreadsheet may change.
- **Conflicts are work.** Each conflict needs a person. The longer a spreadsheet is out, the more rows conflict, so export small and import soon.
- **Importing the same workbook twice.** A second import would see the first import's changes as conflicts. Our tool now records each workbook it took in, by its export time, its rows and its cells, and refuses the same workbook a second time unless forced. We tried it on a copy: the second import wrote nothing.
- **Not worth it when nobody reviews in a spreadsheet.** If your reviewers read Markdown or a pull request, skip this.

## How we know

Measured, by replaying history. We took six of our bundles, three starting points in each, and exported a review sheet at each starting point: 72 round trips and about 18,600 exported rows. A script made reviewer edits: one row in five got a new description, one in twenty lost a link, one row was deleted and three rows got a note in a new column. The documents were then moved to their real state 1, 3, 7 or 14 days later, and the import was run. We computed what had changed on each side separately, by comparing the editable columns.

| Spreadsheet out for | Rows that changed in the documents meanwhile | Rows changed on both sides | Of those, marked as conflict |
|---|---|---|---|
| 1 day | 11.6% | 26 | 26 |
| 3 days | 16.2% | 32 | 32 |
| 7 days | 30.1% | 100 | 96 |
| 14 days | 61.6% | 366 | 366 |

A naive import writes every one of the rows in the second column back, so it loses every change made in the documents meanwhile. The import described here wrote only rows that had not changed in the documents, and only the cells the reviewer changed. Of about 8,600 cells changed in the documents, it overwrote one: a list of links that changed on both sides. The four rows it did not mark as conflicts had changed only in their links or their status, which its fingerprint did not cover. It marked nothing as a conflict that had not changed. In all 72 round trips it reported the deleted row instead of deleting the document, and every note on a remaining row came back as extra data.

The reviewer edits were made by a script, so the number of rows changed on both sides depends on our choice of one in five. The naive import's loss does not depend on it. The bundles were changing fast during the periods we sampled, some of them during a migration, so a quieter set of documents will lose less in a naive import. We have still not seen a reviewer use this route, and we have not measured how often reviewers edit in spreadsheets. Your numbers may differ.
