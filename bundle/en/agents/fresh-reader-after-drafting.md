---
type: Practice
title: "OKF review by an LLM agent: an agent reviewing its own drafts found all 60 errors its notes had put there, as many as a reader who had not written them"
description: "Whether an LLM agent should review its own OKF drafts or hand them to a fresh reader. In one bundle, our checker reported no errors while readers who had not written it recorded 226 findings, 32 on what IDs point at and on shared values. So we hand a finished set to a separate reader. In a test of 15 pairs, the author reviewing in the same session found every planted error too, as many as the fresh reader."
tags: [agents, review, drafting, defects]
x-okfbp-nav-title: "Fresh reader after drafting"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF review by an LLM agent: an agent reviewing its own drafts found all 60 errors its notes had put there, as many as a reader who had not written them

When you finish writing a set of documents, give it to a reader that did not write it and does not know why it says what it says. Your checker cannot do this reading.

**What we measured did not show the author falling short:** in a test of 15 pairs, an agent that reviewed its own drafts found as many errors as a separate reader. The title reports that test. The case for a separate reader rests on the bundle described below and on reasoning.

## What happened

A checker looks at structure: that frontmatter parses, that links resolve, that each ID exists. It does not look at what an ID points at. A page can cite requirement 14 for a claim that requirement 14 never makes, and the link is valid. Two pages can give the same limit as 30 and 300, and each page is valid. A checker with no findings leaves both in place.

We expected the author not to find these either, because the author reads a link and sees what they meant to write. Our tool's guidance for a first audit of existing code says the same about rereading two ends you wrote yourself: it finds nothing. Our test did not bear this out; see below. That guidance tells you to prefer tests that really exist and are linked, and to give the rest to a reader that has not seen the history.

## What we did

When a draft is finished, and before it goes to implementation, we start a different session or agent and give it the unreviewed documents and the tool's standard review items. The items name what to read: whether an ID points at a document that says what the citing page claims, whether a value shared between pages agrees, and whether a copied value matches its source.

Three rules keep the reading independent.

- **The author does not write the request.** A request written by the author carries the author's assumptions. The reader gets the standard items and the documents, and nothing else. In a small test this rule made no difference (see below); we keep it because it costs nothing.
- **The reader reads the documents, not the conversation.** If the answer is only in the author's head, it is a gap in the documents.
- **Findings are handled by kind.** A finding the agent may fix, it fixes. A finding that touches what a person wants goes into an open question. See [Agents hand back intent documents](agents-hand-back-intent-documents.md).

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

## What a test showed

We had an agent write the pages and then review them. The author got the titles of 24 requirements and its own notes, and wrote 12 design pages without opening the requirements. The notes held six wrong beliefs: three values that disagree with a requirement, two citations of the wrong requirement, and one count that differed between two pages. The author then reviewed its pages in the same session, against the full requirement pages and the standard review items. A separate session got the same requirement pages, the same drafts and the same items, and nothing else. We ran 15 such pairs, after 12 pairs that set the difficulty and did not count.

| Reviewer | Errors in the drafts found (of 60) | Pairs where it found more |
|---|---|---|
| The author, same session | 60 | 0 |
| A reader who had not written them | 60 | 0 |

The two wrong citations never reached the drafts. Seeing the requirement titles, the author cited the right requirement in all 30 cases and added a note about the mismatch. The four value errors reached the drafts in every pair, and both reviewers found every one. The author also raised 29 other points and the reader 18, mostly small gaps between a page and a requirement's wording; we did not score those.

So in this setup the author's own review was as good as a fresh reader's. The setup was small, the review came right after the drafting, and the requirement pages were in front of both reviewers. The bundle above was about 140 documents written over many sessions, and no one compared the readers with the author's own review there.

## How we know

Measured, for the claim in the title: 15 pairs, scored by a script against a key written before the runs, and checked by eye for three pairs. The advice to use a separate reader is still experience and reasoning, and two other parts were measured earlier.

**What the checker said, and what the readers found.** We went back to the state of one bundle, then about 140 documents, just before readers who had not written it read the whole set. Our checker, run on that state, reported 0 errors. Its 69 warnings were about tests not yet automated and about drift from code or tests. None was about what an ID points at or whether values agree. Two reading agents then read 95 of the documents, about 870 document pairs in all, and recorded 226 findings on 64 documents. 32 were about an ID pointing at the wrong page, a value shared between pages, or a copied value. The same day, 131 of the design and test-design findings and 28 findings from a second reading were fixed. The records do not say how many findings were wrong.

**A small test with planted defects.** We wrote a bundle of 16 files with six planted defects: three IDs pointing at a page that does not say what the citing page claims, and three values that disagree between pages. The official validator reported 0 errors and 0 warnings. A reading agent was given the bundle five times with only the standard review items, and five times with a request in the author's voice that repeated the author's wrong assumptions. Both found all 30 planted defects. So in this test the checker missed every defect and a reader found every one. The author's request did not hide any of them.

A search can find some value disagreements before a reader does, if it reads page bodies and shows the line that matched. It still misses a value written in other words. See [Searching only frontmatter for a conflicting value misses values stated in page bodies](frontmatter-search-misses-conflicts-in-bodies.md).

In the earlier test, the request only claimed to come from the author; the test above compared a reader with the agent that wrote the pages. It used one agent model at a low reasoning setting and a small synthetic set. We have no count of defects that readers missed in real bundles. An earlier version of this page cited 25 recorded defects as found by readers; those were product defects from a review before a release, not findings from reading documents, so we no longer use them here. Your numbers may differ.
