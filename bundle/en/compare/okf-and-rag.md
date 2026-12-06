---
type: Comparison
title: OKF and RAG work at different layers
description: RAG finds passages that match a question; OKF records what exists, in a fixed and checkable shape. They are not competitors, and an OKF bundle can be the input to RAG. We have not measured the two against each other.
tags: [rag, retrieval, agents, comparison]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# OKF and RAG work at different layers

Retrieval-augmented generation (RAG) is a way to find text. OKF is a way to keep text in a known shape. You can use either one alone, and you can feed an OKF bundle to a RAG pipeline.

**We have not measured OKF against RAG.** Everything on this page is reasoned from the specification and from what RAG is widely known to do. The one related measurement we have is narrower, and it is described below with its limits.

## What RAG is good at

RAG splits documents into chunks, turns each chunk into an embedding, and at question time retrieves the chunks closest to the question and hands them to the model. That design has real strengths:

- **No change to your documents.** RAG works on the pages you already have, in whatever shape they are in. Nobody has to add frontmatter or maintain an index.
- **Questions in the reader's words.** Embedding search can match a question to a passage that uses different words. Keyword search cannot.
- **Large and mixed collections.** It works the same on a hundred pages or on a pile of exports, tickets and PDFs that nobody will ever restructure.
- **Sources you do not control.** You can index material owned by other teams without asking them to change how they write.

If your problem is "people cannot find the paragraph that answers their question", RAG addresses it directly, and OKF does not.

## What OKF has that RAG does not

OKF is a file format, not a retrieval method. What it adds is a fixed shape for knowledge that people and tools can rely on:

- **A record of what exists.** Each directory can have an `index.md` that lists its concepts with one line each, and each line should carry the concept's `description` (OKF v0.3 §8). Reading an index answers "what do we have about this?", including "nothing". A top-k retriever returns its closest matches whether or not a good answer exists, so a short result list does not tell you that nothing else exists.
- **A type on every concept.** Every concept declares a `type` (OKF v0.3 §4.1), so a tool can treat a decision record differently from a how-to page.
- **Review through diffs.** A bundle is files, and a git repository is the recommended way to distribute it (OKF v0.3 §3). A change to knowledge is a diff that someone can review before it lands.
- **A record of who checked what, and when.** `generated` and `verified` give a trust tier: unverified, machine-confirmed, or human-reviewed, computed only from verifications made after the last meaningful change (OKF v0.3 §5.2, §5.3). `status` and `stale_after` say whether a concept is current (OKF v0.3 §5.4, §5.5).
- **Things a checker can enforce.** Because the shape is fixed, you can fail a build when a page is unreachable from an index or has no type. See [OKF and plain Markdown](okf-and-plain-markdown.md).

## They sit at different layers

![An OKF bundle is a source that a RAG index can be built from; its frontmatter becomes the filter metadata.](okf-and-rag-layers.svg)

An OKF bundle can be the input to RAG. Chunk the body of each concept, and attach its frontmatter to every chunk as metadata. That frontmatter is useful for filtering before or after the similarity search:

- `status` lets you drop deprecated concepts, and a status value a consumer does not know is not treated as stable (OKF v0.3 §5.4).
- The trust tier lets you prefer human-reviewed concepts. The specification calls tiers advisory signals, not access control (OKF v0.3 §5.3).
- `type` and `tags` narrow the search to the kind of page the question is about (OKF v0.3 §4.1).
- The `description` in the bundle-root `index.md` lets an agent with many bundles choose one before it searches (OKF v0.3 §8.1).

None of this needs the specification to know about RAG, and RAG does not need the bundle to be OKF. The format gives the retriever cleaner input; the retriever gives the bundle a way to answer questions in the reader's words.

## What we measured, and what it does not show

We measured something narrower: 24 questions about our own configuration and scripts, answered by the same LLM over our documents in three shapes, one of them OKF-shaped. Answers were the same: 23 of 24 in every condition. Structure did not help, and the OKF shape used slightly more tokens. The questions were single facts that a keyword search reaches, so there was little for structure to do. Details are on [OKF and search](okf-and-search.md).

That result says OKF structure does not improve answers to questions that keyword search already reaches. It says nothing about embedding search, and nothing about questions that need a list or an inventory.

## How to choose

- **Use RAG alone** when your documents will not be restructured, when the questions are open-ended, or when nobody will maintain an index.
- **Use OKF alone** when the collection is small enough that an agent can read the index and open the right pages, and when you care about review, ownership, and knowing what exists more than about fuzzy matching.
- **Use both** when the collection is large and you also need to filter by status, type or trust. Build the RAG index from the bundle, and keep the bundle as the copy people review and correct.
- **Use neither** when keyword search over plain files already finds what people need. See [when not to use OKF](../start/when-not-to-use-okf.md).

## What we have not measured yet

We have not compared reading an index, embedding search, and the two together on the same questions. A fair experiment would have this shape: one question set, three conditions (an agent that reads `index.md` and opens concepts; embedding search over the same bundle; both), with answers scored against facts checked in the source. Until someone runs it, treat every comparison on this page as reasoning, not evidence. A fair version would also include questions that keyword search cannot reach, such as "which pages cover this topic?", because our earlier question set had none.
