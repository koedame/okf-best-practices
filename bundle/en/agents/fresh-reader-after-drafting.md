---
type: Practice
title: After drafting, have a reader who did not write the documents read the whole set
description: A checker with no findings does not say that an ID points at the page it should, or that two pages agree on a value. We hand the finished set to a different agent, with no request written by the author. In one bundle of about 210 documents, such readers found 24 of the 25 recorded defects.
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

- **The author does not write the request.** A request written by the author carries the author's assumptions. The reader gets the standard items and the documents, and nothing else.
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

Experienced. In one bundle of about 210 documents, 25 defects are recorded with who found them. A reading agent that had not written the documents found 21 on one day. A second reading agent found 3 more a few days later. A person found 1. Of the 25, 18 were fixed and 7 accepted, and 15 are low and 10 are medium in severity. None is higher.

We did not record what the checker reported before each reading, so we cannot say that it had no findings and the readers still found defects. We have no count of defects that a reader missed, and no comparison with the same set read by its author. Your numbers may differ.
