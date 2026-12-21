---
type: Practice
title: "OKF single source: write a counted value once, and point to the page that owns it"
description: "How to avoid stale copies of numbers in an OKF bundle: a number or a range written in two pages goes stale in one of them. In 8 of 8 test edits that only changed the owning table, an LLM agent left the copied count behind; pages that pointed to the table stayed right in 16 of 16. Name one owner, point to it by ID, and write how to count."
tags: [links, duplication, consistency, review]
x-okfbp-nav-title: "Write a counted value once"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF single source: write a counted value once, and point to the page that owns it

When two pages state the same number, range or name, one of them will be wrong after the next edit. Pick the page that decides the value. Every other page points to it by ID and does not repeat it. If a page needs a count, write how to count it (which page, which rows) and leave the digits out.

This page is measured. We had an LLM agent edit a small test bundle 32 times and counted which pages were left wrong. The numbers are under "How we know".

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

This is `measured` for the claim in the title, on a test bundle with an LLM agent as the editor. Before measuring, we wrote down what would count against it: the copied count left wrong in 3 or fewer of 16 edits, or any wrong count on a page that pointed to the table.

The bundle had six pages. One owned a state table with 6 states and 5 events, 30 cells. A test design page stated the expected result in one of two ways: as the digits "30 cells", or as "one result for every cell of the state table in SPEC-0005". A glossary page listed the state names in both versions. We asked the agent to add one state to the table, in two ways: the task alone, or the task plus "if any other page needs to change because of this, change it too". Each combination ran 8 times, from a fresh copy, with a fast model at low effort.

| Test design page | Request | Count left at 30 | State missing from the glossary |
|---|---|---|---|
| Copies the digits | Task alone | 8 of 8 | 8 of 8 |
| Copies the digits | Task, and fix other pages | 0 of 8 | 0 of 8 |
| Points to the table | Task alone | none to go wrong | 6 of 8 |
| Points to the table | Task, and fix other pages | none to go wrong | 0 of 8 |

The agent finished the table edit in all 32 runs. When asked only for the edit, it left the copied count wrong every time, and the copied list of names wrong in 14 of 16 runs. When asked to fix other pages too, it fixed every copy. The page that pointed to the table was right in all 16 runs and gained no digits. So a copy stays right only if the editor goes looking for it, and a pointer does not depend on that. This is one model on one small bundle; we did not test people as editors.

The review counts above are an AI's findings, not confirmed errors. We did not measure how many disagreements removing copies prevented in our own bundles. We did not count how many pages we rewrote to follow the rule.
