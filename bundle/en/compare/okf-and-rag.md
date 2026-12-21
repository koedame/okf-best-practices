---
type: Comparison
title: "OKF vs RAG: retrieval found single facts, and only reading the index answered list questions"
description: "How OKF differs from RAG. RAG finds passages that match a question; OKF records what exists in a fixed, checkable shape, and a bundle can be the input to RAG. On one bundle of about 110 pages, keyword and embedding retrieval both found single facts. Only an agent that read the index and opened pages gave exact answers to list questions; embedding retrieval often returned the section index, and its answers were still not exact."
tags: [rag, retrieval, agents, comparison]
x-okfbp-nav-title: "OKF and RAG"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs RAG: retrieval found single facts, and only reading the index answered list questions

Retrieval-augmented generation (RAG) is a way to find text. OKF is a way to keep text in a known shape. You can use either one alone, and you can feed an OKF bundle to a RAG pipeline.

**What we measured is narrow:** reading an index against two keyword retrievers and two small embedding models, on one bundle of about 110 pages, with 15 questions. Those measurements are described below with their limits. The statement that the two work at different layers is about design; it is reasoned from the specification and from what RAG is widely known to do, not measured.

## What RAG is good at

RAG splits documents into chunks, turns each chunk into an embedding, and at question time retrieves the chunks closest to the question and hands them to the model. That design has real strengths:

- **No change to your documents.** RAG works on the pages you already have, in whatever shape they are in. Nobody has to add frontmatter or maintain an index.
- **Questions in the reader's words.** Embedding search can match a question to a passage that uses different words. Keyword search cannot. In our test, both embedding models found one reworded fact in their top 5 that both keyword retrievers missed there.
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

## An earlier measurement with file search

We measured something narrower: 24 questions about our own configuration and scripts, answered by the same LLM over our documents in three shapes, one of them OKF-shaped. Answers were the same: 23 of 24 in every condition. Structure did not help, and the OKF shape used slightly more tokens. The questions were single facts that a keyword search reaches, so there was little for structure to do. Details are on [OKF and search](okf-and-search.md).

That result says OKF structure does not improve answers to questions that keyword search already reaches. It says nothing about retrieval that returns a few passages, and nothing about questions that need a list or an inventory. The measurements below add both.

## How to choose

- **Use RAG alone** when your documents will not be restructured, when the questions are open-ended, or when nobody will maintain an index.
- **Use OKF alone** when the collection is small enough that an agent can read the index and open the right pages, and when you care about review, ownership, and knowing what exists more than about fuzzy matching.
- **Use both** when the collection is large and you also need to filter by status, type or trust. Build the RAG index from the bundle, and make corrections in the bundle, where people review them, not in the index.
- **Use neither** when keyword search over plain files already finds what people need. See [when not to use OKF](../start/when-not-to-use-okf.md).

## What we measured: an index against keyword retrieval

We gave the same 15 questions about this guide to the same LLM in two ways. In one, the agent started at the root `index.md` and followed links, opening any page it wanted, with no search tool. In the other, a keyword search engine (BM25, no embeddings) ran once per question over the guide split at its `##` headings, and the agent saw only the top 5 or top 10 passages. The questions were of four kinds: a single fact in the guide's own words, a single fact asked in other words, a list ("every page in this section whose evidence level is `measured`"), and a topic the guide does not cover. A script scored the answers against the source: a pattern for facts, the exact set of pages for lists, and an exact "not covered" for missing topics.

| Question kind | Reading the index | Top 5 passages | Top 10 passages |
|---|---|---|---|
| Single fact, the guide's words (6 questions) | 30 of 30 | 30 of 30 | 30 of 30 |
| Single fact, other words (3) | 15 of 15 | 15 of 15 | 15 of 15 |
| List of pages (3) | 15 of 15 | 0 of 3 | 0 of 3 |
| Topic not covered (3) | 15 of 15 | 15 of 15 | 15 of 15 |

Five runs per condition, each answering all 15 questions. The list row for retrieval comes from separate runs that saw only the passages retrieved for that one question, one run per question at each depth; the third point below explains why.

- **Single facts did not separate the two.** Every condition answered every fact question. These questions were too easy to tell the conditions apart; they show only that retrieval lost nothing on single facts.
- **Lists did.** For the list questions, the passages the search returned held almost none of the pages in the answer: none of the 11 expected pages at top 5, and one at top 10. Given only those passages, the agent gave an exact list in none of the 6 runs. In 2 runs it answered that the guide does not cover the topic, although two pages do. In the other 4 it listed one page and said the list might be incomplete. The failure we saw was not a confident wrong list. It was the reader concluding "nothing exists" or "I cannot tell" from a short result.
- **We caught a design error.** In the first runs we gave the agent the passages for all 15 questions in one file. It then answered the list questions correctly, using a section `index.md` that the search had returned for a different question. Real retrieval does not hand you passages from other questions, so we reran the list questions one at a time. An index page is a good result for a list question, when the search happens to return it.
- **Frontmatter on passages made the agent cautious, not complete.** When each passage also showed its page's `type` and evidence level (with all questions' passages in one file), the agent stopped listing pages whose type it could not see. List answers fell from 15 of 15 to 11 of 15, and every page it did list was correct.
- **Missing topics were handled well everywhere.** Given passages that were close but not on topic, the agent still answered "not covered" for all three missing topics in every run.

## A second keyword retriever, scored without an LLM

Later we ran the same 15 questions through a second keyword method, TF-IDF with cosine similarity, over the same passages. Both retrievers were scored by script, with no LLM: did the passages hold the answer, and how many of the expected pages did they include?

| | BM25 | TF-IDF |
|---|---|---|
| Fact questions with the answer in the top 5 (9 questions) | 8 | 8 |
| Fact questions with the answer in the top 20 | 9 | 9 |
| Expected pages for the list questions in the top 10 (11 pages) | 1 | 0 |
| Expected pages for the list questions in the top 20 | 3 | 2 |

- **Lists failed the same way with both.** Neither retriever returned a passage that held a whole list, such as the section's `index.md`, within its top 20.
- **Both always returned something.** For the three topics the guide does not cover, each returned a full set of passages.
- **A score cutoff worked for one retriever and not the other.** With BM25, the best score for each missing topic was lower than the best score for every answerable question, so a cutoff would have flagged all three. With TF-IDF the scores overlapped, and no cutoff separated them. Three missing topics are too few to rely on either result.

## Embedding retrieval on the same questions

Later still we ran the same 15 questions and the same 548 passages through two small English embedding models, `bge-small-en-v1.5` and `all-MiniLM-L6-v2`, with cosine similarity. They ran locally through the fastembed library. A second run gave the same ranking for every question.

| | bge-small | MiniLM | BM25 | TF-IDF |
|---|---|---|---|---|
| Fact questions with the answer in the top 5 (9 questions) | 9 | 9 | 8 | 8 |
| Expected pages for the list questions in the top 10 (11 pages) | 3 | 5 | 1 | 0 |
| Expected pages for the list questions in the top 20 | 6 | 8 | 3 | 2 |
| List questions with the section `index.md` in the top 5 (3 questions) | 2 | 2 | 0 | 0 |

- **Embedding retrieval found the reworded fact.** Both models had the answer to all nine fact questions in their top 5, including the one that both keyword retrievers missed there.
- **It often returned the section index.** For two of the three list questions, both models put the section's `index.md` passage in the top 5. Neither keyword retriever returned such a passage in its top 20. For the third list question, neither model returned it within the top 20.
- **It still always returned something, and a score cutoff did not help.** For the three topics the guide does not cover, each model returned a full set of passages. With each model, the best score for at least one missing topic was higher than the best score for some answerable question, so no cutoff separated them.

We then gave the LLM only the passages one model returned for one list question, as in the isolated runs above: two models, top 5 and top 10, three questions, 12 runs.

| List question | Expected | What the four runs answered | Exact |
|---|---|---|---|
| Every page in one section | 4 pages | The same 3 pages each time, and no wrong page. The index was not among the passages; one page's body linked to two siblings. | 0 of 4 |
| Pages in one section whose evidence level is `measured` | 2 pages | Both expected pages and one extra page, each time | 0 of 4 |
| Pages in one section whose type is `Pitfall` | 5 pages | One page each time | 0 of 4 |

- **No run gave an exact list, including the eight runs that had the section index.** An index line names a page and describes it. It does not carry the page's `type` or its evidence level, and the two questions that reached an index asked about those.
- **With the index but not the field, the agent guessed or held back.** For evidence level it said the field was not shown, then picked the pages whose index descriptions contained numbers; that added a page that is not `measured`. For type it listed only the one page whose type appeared in a passage, and said it could not see the others.
- **Nothing was reported as missing.** No run answered "not covered". With keyword retrieval, 2 of 6 isolated runs did.
- **The agent that read the index did one more thing: it opened the pages.** It followed the index to each page and read the frontmatter, which a fixed set of passages does not let a reader do. We did not run retrieval followed by opening pages, so we cannot say how that combination would score.

## What we still have not measured

- Retrieval followed by opening the pages it points to, and an index combined with search, on the same questions.
- Larger embedding models, reranking, and hybrid search. The two models we ran are small, and one of them cut off 162 of the 548 passages at its input limit (the other cut off 34).
- A larger bundle. At about 110 pages an agent can read the index cheaply; we do not know where that stops being true.
- Questions written by someone other than the person who built the test, and questions from real users.
- Cost. We recorded tokens and time, but each run includes a large fixed overhead, so we do not compare them here.

A fair next experiment would keep list and absence questions, and let the agent open pages after retrieval, so that retrieval and the index are compared on the same footing.

## How we know

Measured, for the claim in the title. The statement that OKF and RAG work at different layers is about design, and we did not measure it. What we measured: one bundle of about 110 pages, 15 questions written by one person, one LLM, five runs per condition plus six runs of the list questions alone, scored by a script. One scoring pattern for an "other words" question was too narrow at first; we widened it after reading the answers, and every answer it had missed was correct. Six isolated runs are too few for a rate, so we describe what happened instead of giving a percentage. The TF-IDF comparison used the same questions and passages and no LLM. The embedding comparison used two small English models run locally on the same passages, scored by the same script, plus 12 isolated runs of the list questions, one per condition. The four runs for each list question gave the same pages, so the result is consistent, but it is three questions on one bundle. Your numbers may differ with another bundle, another LLM, or a larger embedding model.
