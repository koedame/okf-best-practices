---
type: Practice
title: "OKF index.md lookup: write descriptions so the index works as a lookup table"
description: "How to write OKF descriptions so index.md works as a lookup: put the words a reader would look for into each description, so that a reader who does not know a page's name can pick it from the index without opening pages. In our library of about 1,000 reference cards, each description names what the card is used for."
tags: [index, description]
x-okfbp-nav-title: "Descriptions make the index a lookup"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF index.md lookup: write descriptions so the index works as a lookup table

An index is only a lookup table if its lines contain the words people look up. We write each `description` so that a reader scanning the index can tell, from that line alone, whether the page answers their question. This is a rule we set, and we measured it with an LLM reader. When the titles were names the reader did not know, descriptions raised its right picks from 65% to 89%. When the reader already knew the names, they made no difference.

## The situation

Our largest bundle section is a library of about 1,000 reference cards, each describing one reusable idea. Its index has about 1,000 lines, one per card. A title names the idea, and the reader often arrives with a problem instead. A reader who does not know the idea's name cannot find it from titles alone.

## What we did

Each card's description says what the idea is and where it applies, using the words of the situations it is useful in. The index line repeats the description, as the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) recommends for index items (OKF v0.3 §8).

A description that names the idea:

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

A description that answers a lookup:

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

A reader looking for "scheduled jobs" or "worker threads" now finds a line by reading or by searching the index file, without opening any card.

In our card index, all of the roughly 1,000 lines repeat the card's title and description exactly, and every description names where the card applies. The descriptions are about six times as long as the titles (median 105 characters against 17).

Our writing rules say:

- One or two sentences. The first says what the page claims or contains. The second, if needed, names where it applies.
- The index line uses the same text as the frontmatter `description`. One sentence, two places, no drift.

The specification describes `description` as one sentence (OKF v0.3 §4.1). We allow a second when one sentence cannot carry both what the page is and where it applies. If you want to stay strictly within one sentence, a semicolon does the same work, as in the examples above.

## Where this helps and where it does not

We tested the lookup with an LLM agent as the reader. We took every tenth line of the card index (about 100 lines) and wrote 15 questions, each describing a problem one card solves without naming the idea. The agent got the index and had to name one card per question. In one condition the index had titles and descriptions; in the other, titles only. We ran each condition 3 times.

| Index given to the agent | Correct answers |
|---|---|
| Titles and descriptions | 45 of 45 |
| Titles only | 45 of 45 |

The descriptions made no difference here. The agent knew the names of the ideas in this field and went from the problem to the name without help. We wrote the questions knowing the answers, which may have made them easier. The test hit its ceiling, so it neither supports nor rules out a benefit for readers who do not know the names, or for a 1,000-line index.

So we ran a second test on an index whose names a reader cannot know: the root index of 17 project bundles, whose titles are project code names. The descriptions were the ones written after reading each bundle. Another writer, who saw neither the index nor the descriptions, read two documents from each bundle and wrote a question for each. Questions from 4 bundles left out of the index had no right answer. The agent named one bundle per question, or said there was none, three times per condition.

| Index given to the agent | Right bundle (72 answers) | Sent to another bundle | Said "none" when the bundle was left out (24 answers) |
|---|---|---|---|
| Titles and descriptions | 64 (89%) | 8 (11%) | 7 |
| Titles only | 47 (65%) | 25 (35%) | 0 |

Here the descriptions made the difference (p = 0.001, Fisher's exact test). Question by question, they helped on 7 questions and hurt on none. They helped less with saying that no page exists. Even with descriptions, most questions about a missing bundle went to a bundle on a nearby subject.

This is about seeing what exists. It does not make an agent answer questions better. In our test, questions whose answer could be found by searching for a distinctive word got the same results with or without the OKF structure; see [structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md) and [OKF and search](../compare/okf-and-search.md). The value of an index you can read as a lookup table is that a person or an agent can see the whole set at once and notice what is there, including things they did not know to search for.

## What it costs, and when not to do it

Descriptions get longer, and so does the index. A 1,000-line index is long even when every line is useful; see [indexes grow](indexes-grow.md) and [indexes in always-loaded context](indexes-in-always-loaded-context.md). Writing a description that anticipates the reader's words takes reading the page, which is the same cost as [writing descriptions by reading](../frontmatter/write-descriptions-by-reading.md).

If your readers always arrive with a unique name, such as an error code or a function name, plain search finds the page and the description only needs to confirm the match. The same holds for readers, people or agents, who already know the names used in the field, as our test shows.

## How we know

This is measured, for readers who do not know the names in an index. We set the rule while moving the cards into OKF, because a browsable index was one of the reasons we adopted the format.

We measured three parts. First, the cards follow the rule: a script compared each of the roughly 1,000 index lines with its card's frontmatter (all matched) and searched each description for words that name where it applies (99% had them; we read the rest, and they did too). Second, the card lookup test above: one LLM model, about 100 index lines, 15 questions, 3 runs per condition. It showed no difference, because the reader knew the names.

Third, the bundle lookup test, which is where the central claim was tested. It used one LLM model, an index of 17 lines, 32 questions and 3 runs per condition. The questions came from a writer who had not seen the index, and a script checked them for project names. All answers in both tests were scored by exact match. Before the runs we wrote down what would count against the claim: a gain under 10 points, or p of 0.05 or more. The gain was 24 points, with p = 0.001.

We did not test the 1,000-line card index with readers who do not know the field, or human readers. Your numbers may differ. If you test your own index, measure lookups that fail: questions where the right page existed and the reader did not find it from the index.
