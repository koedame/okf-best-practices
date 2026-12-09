---
type: Practice
title: Take spreadsheet edits in through an import that never overwrites
description: Reviewers will edit documents in a spreadsheet whether or not you allow it. Export rows with a hidden fingerprint of what you exported, import only the differences, never overwrite a row that also changed in the document, and hand deleted rows and unknown columns back to a person.
tags: [people, review, spreadsheets]
x-okfbp-nav-title: "Spreadsheet edits never overwrite"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Take spreadsheet edits in through an import that never overwrites

Many reviewers want to read and correct requirements and test lists in a spreadsheet such as Excel, not in Markdown. A ban on this tends not to hold. Give the spreadsheet a route in instead, keep the Markdown documents as the source of truth, and treat the spreadsheet as a temporary place to edit.

## The problem

A spreadsheet export is a copy. While a reviewer works in it for a day or a week, the documents it was exported from keep changing. A naive import, which writes every row back, silently throws away whatever changed in the documents in the meantime. A row the reviewer deleted may be a deliberate removal or a mis-click, and an import that deletes the document cannot tell which.

## What we decided

Our traceability tool exports and imports spreadsheets with these rules. The tool does the comparison; an LLM agent or a person decides what goes back into the documents.

- **Record what you exported.** Each exported row carries a hidden fingerprint column, and a hidden sheet holds the content as it was at export time.
- **Import differences only.** The import compares each row with its recorded export-time content and reports only the cells that changed. A change to the documents is made afterwards, by an agent or a person, from that report.
- **Never overwrite a row that changed on both sides.** If the document also changed after the export, the row is marked as a conflict and nothing is written. Someone compares three versions: the export, the spreadsheet row and the document now.
- **Report deleted rows, do not act on them.** A row missing from the spreadsheet goes into a `removed` list. A person confirms it before the document is deprecated; see [When a decision is replaced, keep the old record and mark it](supersede-dont-delete.md).
- **Keep unknown columns.** A column the exporter did not write is returned as extra data, not dropped. A reviewer who adds a "comment" column has told you something.
- **Report edits to fields that are not theirs to edit.** If a reviewer changes a trust value in the sheet, the import lists it separately. A reviewer typing "reviewed" in a cell is not a human confirmation of a document; see [Record a human confirmation only when that person checked that document](what-human-confirmation-means.md).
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
- **Importing the same workbook twice.** Our tool's guidance says not to, but we found no code that records which workbooks were already imported, so today a person keeps to it. If you add this route, record it.
- **Not worth it when nobody reviews in a spreadsheet.** If your reviewers read Markdown or a pull request, skip this.

## How we know

Reasoned. We set these rules from what a spreadsheet export is, and we read the importer's code and its tests: they cover conflicts, deleted documents and unknown columns or sheets. We found no record of a workbook being imported in our own work, so we have not seen the route used, and we did not measure how often reviewers edit in spreadsheets or whether the import prevented lost edits.
