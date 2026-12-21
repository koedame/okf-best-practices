---
type: Practice
title: "OKF documents from code: documents written from existing code record what the code does, not what anyone meant"
description: "How to handle OKF documents generated from existing code. They describe the code's present behavior, including its bugs, so mark them as derived, let only a person who read them confirm them, and turn each point you cannot tell apart as defect or intent into one open question."
tags: [adoption, brownfield, trust]
x-okfbp-nav-title: "Derived documents are not intent"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF documents from code: documents written from existing code record what the code does, not what anyone meant

When you add OKF to a codebase that has no documents, the first documents are written from the code, often by an LLM agent. Such a document says what the code does today. It cannot say what the code was supposed to do. Keep the two apart: mark the document as derived, call it confirmed only after a person has read it, and put every point you cannot classify into an open question of its own.

## What we measured

We wrote a small made-up module of 12 functions: 4 with ordinary behavior, 4 with a bug, and 4 with an odd but intended rule of the same shape as a bug. For example, one function rounds a price down on purpose, and another wrongly counts Saturday as a working day. An LLM agent wrote a requirements document from the code, 5 times in each of three conditions, and we compared each stated example value with what the code returns.

| Condition | Bugs written as the code behaves | Bugs written as intended, silently | Bugs stated as a requirement | Bugs turned into a question | Intended quirks turned into a question |
|---|---|---|---|---|---|
| No rules, no place for doubts | 17 of 20 | 3 of 20 | 17 of 20 | — | — |
| A field for open questions only | 17 of 20 | 3 of 20 | 1 of 20 | 17 of 20 | 17 of 20 |
| The rules on this page | 20 of 20 | 0 of 20 | 0 of 20 | 20 of 20 | 20 of 20 |

Three things follow. The document records what the code does: with no rules, 85% of the bugs became requirements. The agent cannot tell a bug from an intent: in both conditions with a place for doubts, it questioned the bugs and the intended quirks at the same rate, and it questioned none of the ordinary functions. And without the rule against improving the behavior, 15% of the bugs were silently written as what the code should do, so the document no longer matched the code either.

## What we decided

We expected a problem and set the rules before we generated anything. The reasoning is short. A function that rounds a price the wrong way and a function that rounds it that way on purpose look the same to a reader of the code. If the generated document states the behavior as a requirement, the defect becomes the specification, and every test and review built on that document protects it.

Our rules for documents generated from existing code:

- **Mark where the content came from.** Our traceability tool keeps a key for this, with the value `derived` until a person has reviewed the document and it is raised to `authored`. The specification has no such key. It is our own `x-` key, which the specification leaves to producers (OKF v0.3 §4.1).
- **Do not confirm in bulk.** A `verified` event with a `human:` actor says that person checked the document (OKF v0.3 §7). Adding one to a whole generated batch says people read documents that nobody has read. See [What human confirmation means](../people/what-human-confirmation-means.md).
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

Measured, for the title's claim. We first chose these rules from how generated descriptions work. Later we tested the claim with an LLM agent as the writer: one made-up module of 12 functions, 15 runs in three conditions, and a scoring key of what the code returns and what was meant, written before the runs. The table above is the result. It is one module, one model and five runs per condition; a module where bugs look less like bugs, or a different agent, may give other rates.

We did not count how many defects the derived documents in a real bundle exposed, how long people took to answer the questions, or how many questions led to a fix. In one bundle of about 370 documents, about 270 carry the derived mark and about 100 the authored mark, and a person has reviewed 8. We did not check whether any decision in that bundle returned a document to the state of the code. Your numbers will differ.
