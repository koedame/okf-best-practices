---
type: Practice
title: Write a counted value once, and point to the page that owns it
description: A number or a range written in two pages goes stale in one of them. Name one page as the owner of each value, point to it by ID from the others, and for a counted value write how to count, not the digits. A machine only suggests candidates; a reader judges them.
tags: [links, duplication, consistency, review]
x-okfbp-nav-title: "Write a counted value once"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Write a counted value once, and point to the page that owns it

When two pages state the same number, range or name, one of them will be wrong after the next edit. Pick the page that decides the value. Every other page points to it by ID and does not repeat it. If a page needs a count, write how to count it (which page, which rows) and leave the digits out.

## What happened

The manual of our traceability tool gives two examples of the drift. A table of states grows from 30 cells to 42, while a test design still says "the 30 cells". A speed control offers 0.5, 1 and 2, and the notation page allows 0.25 to 4. These are the manual's examples, not counts from our bundles.

The same manual says what a machine can and cannot catch. Our linter compares names across documents. It cannot compare numbers, ranges or key values, so it does nothing about the two cases above. The manual's advice is to remove the copies before building any check for them.

We did add one thing: two items for an AI review pass. One asks whether a value counted in a table has been copied as digits into another page. The other asks whether pages that name the same term or page disagree about a value, a range, a name or a key. The commit that added them says that, in one bundle the linter passed with 0 errors, a reader with no context found 25 disagreements between pages. We cannot say which bundle that was.

Then two small bundles ran the items over about a week. The copied-value item produced 666 results: 67 findings and 599 "ok". Of the 67 findings, 24 were fixed in the same pass, 39 were reported for a person to decide, and 4 were raised as open questions. The shared-value item produced 670 results: 89 findings and 581 "ok".

Those counts are an AI's judgments. They were not checked by a person, so they are not the number of real errors. One finding was a design page that copied, as the digits "1 to 7", the number of items in a list on an interface page. Adding an item to the list would have made it wrong.

## What we did

Four rules, in the order we apply them.

1. **One owner per value.** The page that defines a range, a name or a key holds it. Other pages write "the speed options are in the notation table (SPEC-0003)".
2. **Write how to count.** For a count of cells, rows or items, write the method.

   ```markdown
   Expected result: one row for every state in the state table (SPEC-0005),
   times one column for every event in the same table.
   ```

   The page that owns the table is named in the text, so the number moves when the table does.
3. **A different value may be a relation.** The control's choices (0.5, 1, 2) are a subset of the notation's range (0.25 to 4). Write the relation, "a subset of the notation's range", and keep the range in one place.
4. **Treat the machine's output as candidates.** The review items list places to read. A reader decides which page is right. When it is unclear, the item raises a question for a person and does not edit.

This is the same idea as [writing each relationship once](write-links-in-one-direction.md), applied to values. A value that lives outside the bundle follows [the mirror rule](../staleness/mirror-outside-sources-with-a-fingerprint.md).

## What it costs, and when not to do it

- **Readers follow a pointer.** A page that says "see SPEC-0003" is less convenient than one that shows the digits. Keep the pointer where the number could change, and allow plain digits where it cannot.
- **Counting rules need care.** "Rows times columns" is exact only while the table stays a grid.
- **The review is slow.** Running the items took a pass over every document. The numbers above come from two small bundles.
- **A fixed number does not need this.** The number of days in a week is not worth an ID.

## How we know

This is `experienced`. We wrote the rule after finding the drift, ran the AI review on two bundles, and counted the recorded results.

The counts above are the AI's findings, not confirmed errors. We did not measure how many disagreements removing copies prevented. We did not count how many pages we rewrote to follow the rule.
