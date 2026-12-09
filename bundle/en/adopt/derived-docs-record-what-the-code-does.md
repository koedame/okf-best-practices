---
type: Practice
title: Documents written from existing code record what the code does, not what anyone meant
description: A document generated from code describes the code's present behavior, including its bugs. Mark it as derived, let only a person who read it confirm it, and turn each point you cannot tell apart as defect or intent into one open question instead of writing it into the text.
tags: [adoption, brownfield, trust]
x-okfbp-nav-title: "Derived documents are not intent"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Documents written from existing code record what the code does, not what anyone meant

When you add OKF to a codebase that has no documents, the first documents are written from the code, often by an LLM agent. Such a document says what the code does today. It cannot say what the code was supposed to do. Keep the two apart: mark the document as derived, call it confirmed only after a person has read it, and put every point you cannot classify into an open question of its own.

## What we decided

We expected a problem and set the rules before we generated anything. The reasoning is short. A function that rounds a price the wrong way and a function that rounds it that way on purpose look the same to a reader of the code. If the generated document states the behavior as a requirement, the defect becomes the specification, and every test and review built on that document protects it.

Our rules for documents generated from existing code:

- **Mark where the content came from.** Our traceability tool keeps a key for this, with the value `derived` until a person has reviewed the document and it is raised to `authored`. The specification has no such key. It is our own `x-` key, which the specification leaves to producers (OKF v0.3 §4.1).
- **Do not confirm in bulk.** A `verified` event with a `human:` actor says that person checked the document (OKF v0.3 §7). Adding one to a whole generated batch says people read documents that nobody has read. See [Record a human confirmation only when that person checked that document](../people/what-human-confirmation-means.md).
- **Do not improve the behavior while describing it.** If the code returns `null` where a reader would expect an error, the document says it returns `null`.
- **Do not invent a parent.** A requirement that nothing upstream explains stays without an upstream link. A traceability check then reports it as a gap, which is true.
- **Turn each doubt into one open question.** When you cannot tell a defect from an intent, do not write a hedged sentence into the text. Create one question per point, as its own document, and link it to the document it concerns.

A question looks like this. The type `Question` is a document type of our own for open questions:

```markdown
---
type: Question
title: Does a refund of zero units mean "cancel" or "invalid"?
description: The refund function accepts zero units and returns success without a record. Nothing we found says whether that is intended.
tags: [refunds]
---

# Does a refund of zero units mean "cancel" or "invalid"?

What the code does: accepts 0, writes nothing, returns success.
What we found: no test, no comment, no caller that passes 0.
Document concerned: [Refund behavior](/specs/refund-behavior.md)
```

The question is the only place the doubt lives. The behavior document keeps saying what the code does. When a person answers the question, the answer goes into the behavior document or into a fix, and the question is closed.

## When the document is ahead of the code, or behind it

Sometimes a document is the goal and the code has moved on. Return the document to the code's state only in two cases: a person who owns the decision approved the change the code made, or two documents disagree through a copying mistake or a stale progress note and the correct side is clear. If there is no evidence, or the choice decides how the product behaves, hand it back to the owner. When you do change the document, record who decided and on what basis; a decision made by an agent with no person who delegated it should be refused.

## What it costs, and when not to do this

- **Slower first documents.** Generated documents sit unconfirmed until someone reads them. If nobody will ever read them, the derived mark is honest but the documents stay low in trust.
- **A growing list of questions.** Every doubt becomes a document. Expect many at the start, and decide who answers them before you generate.
- **Not needed when the documents come first.** If people write the document and then the code, the document records intent and none of this applies.

## How we know

Reasoned. We chose these rules from how generated descriptions work, and we have not measured their effect. We did not count how many defects the derived documents exposed or how many questions led to a fix. In one bundle of about 370 documents, about 270 carry the derived mark and about 100 the authored mark, and a person has reviewed 8. We did not check whether any decision in that bundle returned a document to the state of the code. Your numbers will differ.
