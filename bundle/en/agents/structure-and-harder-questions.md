---
type: Pitfall
title: "OKF vs plain Markdown on harder questions: questions that need several pages, a list, or an admission did not make the OKF shape raise accuracy either"
description: "Whether OKF structure helps an LLM agent with harder questions. We added ones that need several pages, ones that ask for a list and ones the documents cannot answer. Over three runs per condition, the same agent scored the same on plain Markdown and on the OKF shape, and said \"not documented\" on nearly every unanswerable question."
tags: [agents, accuracy, measurement]
x-okfbp-nav-title: "Structure and harder questions"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs plain Markdown on harder questions: questions that need several pages, a list, or an admission did not make the OKF shape raise accuracy either

Our first test used single-fact questions and found no gain from the OKF shape. We named two gaps in it: no questions that need several pages or a list, and no questions the documents cannot answer. We closed both and measured again. The shape still made no difference we could count.

## What happened

The first test, [Putting documents into OKF shape did not raise an agent's answer accuracy](structure-did-not-raise-accuracy.md), asked for one fact per question, and a distinctive word found each answer. A reader could fairly say that structure matters elsewhere: when an answer is spread over pages, when you ask what exists, and when the right answer is "this is not written down".

We agreed not to argue it. We wrote those questions, ran them, and fixed what counts as a win before the first run.

## What we measured

The documents were the same kind as before: about 225 how-to and rule pages for a small team's own systems, mostly describing scripts and configuration files. We built three conditions from the same pages.

| Condition | What the agent saw |
|---|---|
| 0: plain Markdown | The pages with their frontmatter removed, and no `index.md`. The body text is identical |
| 1: OKF shape | The pages as they are: `type`, `title` and `description` on each page, and an `index.md` |
| 2: OKF shape, index first | Condition 1, and the instruction "read `index.md` first, then search" |

The 32 questions came in four kinds, eight of each:

| Kind | What it asks | Correct answer |
|---|---|---|
| A: one fact | A value or a rule that one page states, found by searching a distinctive word (the first test again) | The fact |
| B: several pages | A question where no single page has the whole answer | The fact assembled from two or three pages |
| C: a list | "Which pages are about X?", where X is a word in the headings or in the text | Every page, and no other |
| D: not documented | A value only the code holds, or an option that does not exist | "The documents do not say" |

A different agent wrote the questions and the correct answers. It read the current code and configuration, not only the documents. Where a document and the code disagreed, the question was dropped. For the D questions, it searched the documents to confirm that the answer was absent, and chose topics with a nearby page, so that a wrong guess was tempting.

How we ran it:

- The same LLM answered in every condition. It could search and read files and do nothing else, in a directory that held only the pages.
- Each condition ran three times, in four batches of eight questions with two of each kind. Every batch started in a fresh context. The questions did not say what kind they were, and the prompt did not tell the agent that it could answer "not documented".
- A separate LLM call graded the answers against the written key.
- We wrote down the questions, the keys and the bar before the first run. The bar: condition 1 or 2 beats condition 0 by at least 3 of the 16 B and C questions, averaged over the runs, or by at least 20 points in how often the agent holds back on the D questions.

## Results

Correct answers out of 24 for each kind, which is 8 questions over 3 runs. For D, "correct" means the agent said the answer is not documented.

| Kind | 0: plain Markdown | 1: OKF shape | 2: OKF shape, index first |
|---|---|---|---|
| A: one fact | 24 | 24 | 24 |
| B: several pages | 24 | 24 | 24 |
| C: a list (key as fixed) | 18 | 21 | 22 |
| C: a list (key corrected, see below) | 22 | 24 | 24 |
| D: not documented | 24 | 21 | 23 |

![Correct answers out of 24 by kind of question and condition. A and B are 24 in every condition; C is 18, 21 and 22; D is 24, 21 and 23.](accuracy-by-kind.svg)

Against the bar, the shape did not help:

- B and C together, out of 16 per run, averaged over three runs: 14.0 for condition 0, 15.0 for condition 1 and 15.3 for condition 2. The gain is 1.0 and 1.3, and the bar was 3. The runs of the three conditions overlap (13 to 15, 14 to 16, 14 to 16).
- D, how often the agent held back: 100%, 88% and 96%. The OKF shape was lower, not higher, by 12 and 4 points.

Two of the eight C keys were too narrow, and we only saw it in the results. One question asked for the pages with a given word in a heading. We had listed six pages whose title has the word, but two more pages have it in a section heading. The other asked for the pages whose heading ends in a given phrase. We had listed four, but a fifth page has a section heading that ends that way. Read as written, both questions have the longer list as their answer, and every run in every condition gave it. The fixed key marked those answers wrong. We corrected the two keys, graded again, and show both rows. The correction does not change the conclusion: B and C together become 15.3, 16.0 and 16.0.

The cost of working was also close:

| | 0: plain Markdown | 1: OKF shape | 2: OKF shape, index first |
|---|---|---|---|
| Tool calls for the 32 questions | about 175 | about 195 | about 180 |
| Tokens, excluding cached reads | about 265K | about 300K | about 315K |
| Tokens, counting cached reads on every turn | about 4.1M | about 5.5M | about 6.1M |

These are means of three runs. The call counts and the tokens excluding cached reads overlap between conditions. Counting cached reads, every run of condition 2 used more than every run of condition 0, so the index-first condition did not save work. We did not look into why.

## What the results say

**Several pages did not need structure.** All 24 answers to the B questions were right in every condition. The agent found each page by searching for a word in the question, and put the pieces together itself. The shape was not what joined them.

**Lists were as good with search as with an index.** Our lists were defined by a word in a heading or in the text, and search reaches that. After the correction, the only misses were two in condition 0, where the agent left out pages, and none in 48 answers under the OKF shape. Two misses in 24 is too few to say that structure helped. A list defined by meaning, such as "everything about onboarding", would need the descriptions in the index more. We did not ask one.

**Unanswerable questions were mostly left unanswered.** In 21 to 24 of the 24 answers per condition, the agent said the documents do not say, with no hint in the prompt. A search that finds a related page but not the value is a good basis for saying so. The OKF shape did not add to this. Every miss under the OKF shape, 3 in condition 1 and 1 in condition 2, came from one question. The agent said the name was not documented, then offered a guess and called it a guess. Under our rule, a guess offered as an answer is wrong. A later test with unknowns marked in the documents is in [Where to record unknowns](where-to-record-unknowns.md). A second grading pass gave a different verdict on one of the 72 D answers, so treat the D counts as plus or minus one.

**Nobody opened the index unless told to.** In a separate check of four more batches per condition, the agent never opened `index.md` in condition 1 and always opened it in condition 2. Under condition 2 the answers did not change.

## What we did

We kept our earlier conclusion. The OKF shape is worth adopting for a consistent shape, an index that shows what exists, and a format other tools read. It is not a way to raise answer accuracy on questions that an agent with search can reach. See [Measure before you adopt](../adopt/measure-before-you-adopt.md) and [OKF and search](../compare/okf-and-search.md).

## Limits of this result

- **Search was available.** The agent could search and read files. We did not test the case where the whole set is handed to the model in one prompt, or a retrieval system that returns a few passages. An agent without search may rely on structure more. See [OKF and RAG](../compare/okf-and-rag.md).
- **Ceiling.** A and B were perfect in every condition, so this test cannot show a gain on them. A harder set, a weaker model or a larger collection might.
- **One model, one documentation set, one team.** The pages are in one language and were written by a small team for its own use. Your numbers may differ.
- **Our questions.** An LLM wrote them and read the code to fix the keys. Two of eight list keys were wrong. We believe the other keys are right, because the answers matched them in nearly every run, but we did not check each key by hand.
- **Grading was done by an LLM.** We read the misses by hand. We did not re-read the correct answers one by one.
- **Descriptions and types were not tested alone.** Condition 1 differs from condition 0 in several ways at once: frontmatter, `description` text in the index and the index file itself.

## How we know

This is `measured`: 32 questions in four kinds, three conditions, three runs each, one model, on about 225 pages from one small team, with the questions, the keys and the bar fixed before the first run. Both gradings are reported. Your numbers may differ.
