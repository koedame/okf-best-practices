---
type: Practice
title: After drafting, have a reader who did not write the documents read the whole set
description: A checker with no errors does not say that an ID points at the page it should, or that two pages agree on a value. We hand the finished set to a different agent, with no request written by the author. In one bundle, the checker reported no errors while such readers recorded 226 findings, 32 of them on what IDs point at and on shared values.
tags: [agents, review, drafting, defects]
x-okfbp-nav-title: "Fresh reader after drafting"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# After drafting, have a reader who did not write the documents read the whole set

When you finish writing a set of documents, give it to a reader that did not write it and does not know why it says what it says. Your checker cannot do this reading, and you cannot do it yourself.

## What happened

A checker looks at structure: that frontmatter parses, that links resolve, that each ID exists. It does not look at what an ID points at. A page can cite requirement 14 for a claim that requirement 14 never makes, and the link is valid. Two pages can give the same limit as 30 and 300, and each page is valid. A checker with no findings leaves both in place.

The author does not find these either. The author reads a link and sees what they meant to write. Our tool's guidance for a first audit of existing code says the same about rereading two ends you wrote yourself: it finds nothing. It tells you to prefer tests that really exist and are linked, and to give the rest to a reader that has not seen the history.

## What we did

When a draft is finished, and before it goes to implementation, we start a different session or agent and give it the unreviewed documents and the tool's standard review items. The items name what to read: whether an ID points at a document that says what the citing page claims, whether a value shared between pages agrees, and whether a copied value matches its source.

Three rules keep the reading independent.

- **The author does not write the request.** A request written by the author carries the author's assumptions. The reader gets the standard items and the documents, and nothing else. In a small test this rule made no difference (see below); we keep it because it costs nothing.
- **The reader reads the documents, not the conversation.** If the answer is only in the author's head, it is a gap in the documents.
- **Findings are handled by kind.** A finding the agent may fix, it fixes. A finding that touches what a person wants goes into an open question. See [Have agents hand needs, requirements and acceptance criteria back to a person](agents-hand-back-intent-documents.md).

Each defect found is recorded twice: in the review record, and as a defect page with its outcome, fixed or accepted, so that a later reader can see what became of it.

```yaml
x-acme-resolution:
  state: fixed             # or: accepted
  found:
    by: "agent/independent-review"
    at: "<date>"
    severity: low          # low or medium in this bundle
```

The report says how far the reader got. A reader that read half the documents says so, and does not say it read all of them.

## What it costs, and when not to do it

- **A reading takes a full session.** It compares many pairs of documents. Do it once the draft is finished, not after each edit.
- **Findings can be wrong.** Each one needs a decision: fix it, raise it or accept it.
- **A small set does not need it.** For a few pages that you wrote today, reading them tomorrow may be enough.

## How we know

Experienced, with two parts measured.

**What the checker said, and what the readers found.** We went back to the state of one bundle, then about 140 documents, just before readers who had not written it read the whole set. Our checker, run on that state, reported 0 errors. Its 69 warnings were about tests not yet automated and about drift from code or tests. None was about what an ID points at or whether values agree. Two reading agents then read 95 of the documents, about 870 document pairs in all, and recorded 226 findings on 64 documents. 32 were about an ID pointing at the wrong page, a value shared between pages, or a copied value. The same day, 131 of the design and test-design findings and 28 findings from a second reading were fixed. The records do not say how many findings were wrong.

**A small test with planted defects.** We wrote a bundle of 16 files with six planted defects: three IDs pointing at a page that does not say what the citing page claims, and three values that disagree between pages. The official validator reported 0 errors and 0 warnings. A reading agent was given the bundle five times with only the standard review items, and five times with a request in the author's voice that repeated the author's wrong assumptions. Both found all 30 planted defects. So in this test the checker missed every defect and a reader found every one. The author's request did not hide any of them.

A search can find some value disagreements before a reader does, if it reads page bodies and shows the line that matched. It still misses a value written in other words. See [Searching only frontmatter for a conflicting value misses values stated in page bodies](frontmatter-search-misses-conflicts-in-bodies.md).

We have not compared a reader with the agent that actually wrote the documents. In the test, the request only claimed to come from the author. We have no count of defects that readers missed in real bundles. An earlier version of this page cited 25 recorded defects as found by readers; those were product defects from a review before a release, not findings from reading documents, so we no longer use them here. Your numbers may differ.
