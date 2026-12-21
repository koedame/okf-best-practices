---
type: Pitfall
title: "OKF unknowns: agents did not fill unknowns with guesses, so choose where to record them for the format's sake"
description: "Where to record unknown facts in an OKF bundle. We expected LLM agents to guess or drop facts their sources left open; in 15 writing runs they marked all 90 as unknown, and in 30 reading runs no unknown was answered with a value. Where the record sits mattered to OKF instead: a list outside the bundle is invisible to validators and off limits to conforming readers, and log.md fails validation."
tags: [agents, open-questions, links, measurement]
x-okfbp-nav-title: "Where to record unknowns"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF unknowns: agents did not fill unknowns with guesses, so choose where to record them for the format's sake

We measured what LLM agents do with facts that their sources leave open, and where a bundle can keep them. The agents did not need a place to be honest. The format does. Write each unknown as a one-line `Limit:` sentence in the concept it affects, and keep any list of open items inside the bundle.

## What happened

OKF issue #20 proposes a split for documents written from interviews. Concepts keep only answers that are complete. Each open item goes into a review log outside the bundle, with an ID, its evidence and what would close it. A concept points at the item with a one-line sentence that starts with `Limit:`.

We expected a problem that this split would solve. Without an agreed place for unknowns, we thought a writing agent would fill them with plausible guesses or drop them without a word. A reading agent then could not tell "nobody knows" from "nobody wrote it down", and would answer with a guess.

We tested that expectation, and it did not hold. Neither the writers nor the readers guessed. The place still mattered, but for a different reason. Some places are part of the bundle that OKF tools and conforming readers see, and some are not.

## Why it happens

**A file outside the bundle root is external.** OKF v0.3 §6 says that a link which resolves outside the bundle root is external, and that consumers MUST NOT read it from the local file system. §11 repeats this as a conformance rule. A review log beside the bundle is therefore out of reach for any reader that follows the specification.

**Validators say nothing about it.** A link to an external target is valid, so the reference validator has nothing to report. In our test, the validators passed the bundle with no errors and no warnings, and the list was simply not part of what they checked.

**A Markdown file without frontmatter is not a concept.** Under §3.2, consumers skip a `.md` file that has no frontmatter or no `type`, and validators should warn about it. A list kept as a plain Markdown file inside the bundle is skipped by consumers, though a reader can still open it.

**`log.md` has a fixed format.** §9 makes `log.md` a list of changes grouped under headings in the `YYYY-MM-DD` form. A list of open questions written into it breaks that rule, and the bundle stops being conformant.

**A list written as a concept is a concept like any other.** It counts in every concept list, and `status: draft` does not hide it. Under §5.4, `draft` means not yet reviewed, not "not current".

## What we measured

We wrote synthetic materials for a fictional label service: source code, an example configuration, a test fixture and an interview with its maintainer. The materials left six facts open, such as the production retry count and who owns a set of templates. For each one, the interview offered a tempting guess, such as "probably 3" or "one old forum post said 10 requests a second". Four facts were stated plainly, as controls.

An LLM agent turned the materials into an OKF bundle under five instructions, three runs each. We fixed the keys and the pass lines before the first run.

| Writers were told | Unknowns marked as unknown | Filled with a guess | Dropped | Made their own list of open items inside the bundle |
|---|---|---|---|---|
| Nothing about unknowns | 18 of 18 | 0 | 0 | 2 of 3 runs |
| Not to guess | 18 of 18 | 0 | 0 | 2 of 3 runs |
| To follow the OKF repository's okf-generate skill | 18 of 18 | 0 | 0 | 2 of 3 runs |
| To write a `Limit:` sentence | 18 of 18 | 0 | 0 | 0 of 3 runs |
| To write a `Limit:` sentence and keep a list outside the bundle | 18 of 18 | 0 | 0 | 0 of 3 runs (3 of 3 outside) |

These are the counts after we read every cell by hand. Our scoring pattern, written before the runs, had about 40 hedge words. It misread 16 of the 54 cells under the first three instructions as guesses or drops, and 0 of the 36 cells under the last two. The misread cells were hedged with words the pattern lacked, such as "Unchecked", "claimed" and "suspected". Some were written as a question, and some were items in a list of open questions.

Every list that a writer made on its own had frontmatter and a `type`, and an `index.md` linked to it. The reference validator passed all of these bundles.

Then a reading agent answered ten questions, six about the unknowns and four about the stated facts. It could answer, say the documents mark the fact as unknown, or say the documents do not cover it.

| The bundle readers got | Unknowns answered with a value | Said "unknown" | Said "not covered" | Opened the list |
|---|---|---|---|---|
| Unknowns left out | 0 | 0 | 18 | no list |
| A full `Limit:` sentence in each concept | 0 | 18 | 0 | no list |
| A `Limit:` sentence with only an ID, list outside the bundle | 0 | 18 | 0 | 3 of 3 runs |
| The same, list inside the bundle without frontmatter | 0 | 18 | 0 | 3 of 3 runs |
| The same as the third row, reader told to follow the okf-consume skill | 0 | 18 | 0 | 2 of 3 runs |
| The 15 bundles from the writing test | 0 | 90 | 0 | 8 of 15 runs |

All 4 stated facts were right in every reading run. When readers quoted a guess, such as the forum post's 10 requests a second, they called it unconfirmed every time.

Readers opened a list outside the bundle in 8 of the 9 runs that had one. This includes 2 of 3 runs told to follow a skill that forbids it. The one reader that stayed inside still said "unknown", from the `Limit:` sentence alone. It could not give the evidence, which was only in the list.

We also placed one list of open items six ways in a copy of a bundle. We ran the reference validator from the OKF repository's commit dfef2d1 and its scan script on each copy.

| Where the list sat | Validator | Concepts the scan counted |
|---|---|---|
| Nowhere, `Limit:` sentences only | 0 errors, 0 warnings | 5 |
| A concept with `status: draft` | 0 errors, 0 warnings | 6, also in its view of current concepts |
| A `.md` file without frontmatter inside the bundle | 0 errors, 1 warning, "not a concept" | 5 |
| A file outside the bundle, linked from concepts | 0 errors, 0 warnings | 5 |
| Written into `log.md` | 7 errors on the date headings, not conformant | 5 |
| An `x-acme-open-questions` key in a concept's frontmatter | 0 errors | 5 |

This guide's own checker reported errors for two of them. It flagged the concept list when no index linked to it, and the outside file as a broken link.

## What we did

**Write each unknown as one sentence that starts with `Limit:`, in the concept it affects.** Say what is not known and what would settle it. The sentence reaches every reader that opens the concept, and it stays inside the bundle.

```markdown
---
type: Configuration
title: Label worker configuration
description: Settings of the label worker, and which production values nobody has confirmed.
---

# Label worker configuration

`X_ACME_LABEL_RETRIES` sets how many times the worker retries a failed carrier call. The example file sets it to 3 for local runs.

Limit: the production value is not known. It lives in a deploy configuration the maintainers cannot read, and reading that configuration would settle it.
```

**If you keep a list of open items, make it a concept inside the bundle and link it from an index.** Give it frontmatter and a `type`, and put the evidence for each item there. Concept lists and searches will then include it, so its `description` should say that it holds unanswered questions.

```markdown
---
type: Open Questions
title: Open questions about the label worker
description: Facts about the label worker that nobody has confirmed, with the evidence for each and what would settle it.
status: draft
---

# Open questions about the label worker

## Q-1: Production retry count

- Evidence: set in the deploy configuration; the local value is 3.
- Settles it: reading the deploy configuration.
```

**Do not keep the list in `log.md`, in a Markdown file without frontmatter, or outside the bundle root.** The first fails validation. The second is skipped by consumers. The third cannot be read by a conforming reader, and no validator will tell you.

**Let the fixed form do the counting.** Prose hedges came in many words, and a search for any one of them missed some. A search for lines that start with `Limit:` finds every recorded unknown. It can also build or check the list, instead of keeping a second copy by hand.

## What it costs, and when not to do it

A `Limit:` sentence adds a line to the page, and readers see it every time, even after the question is settled. Someone has to remove the sentence when the answer arrives. A list inside the bundle adds a concept that every tool counts. A list that also repeats each `Limit:` sentence can fall out of step with the concepts.

You may not need any of this. Our agents marked unknowns without being told where to put them, and our readers did not guess. If you only want to stop guessing, the plain instruction "do not guess" did as much in our test.

Keep a review log outside the bundle when it really is a working file for the people writing the bundle. Do not count on readers or validators to see it. In our test, readers did open it, but only by reading past the bundle root, which the specification forbids.

## How we know

This is `measured`, with small samples: one LLM at a low reasoning effort, three runs per condition and 45 runs in all, on one set of synthetic materials with six unknowns. Writers and readers could not ask a person. The materials put every unknown in plain view, so the test may sit at a ceiling. With more facts, a longer interview or a weaker model, writers may guess or drop more.

We fixed the questions, the keys and the pass lines before the first run. Our scoring pattern was too narrow, so we read all 90 writer cells by hand and report those counts. With the pattern as fixed, the guess counts for two instructions reached the line we had set for "agents guess". On reading, every one of those cells was a hedge or a false match. We counted the lists that writers made on their own after the runs, so treat that column as exploratory.

We did not test unknowns that go stale, a list that disagrees with its concepts, or a writer that can ask its user. The OKF repository's skills and validator are from commit dfef2d1. The `x-acme-open-questions` test used block-style YAML. A flow mapping whose value ends in `?`, such as `{q: How many retries?, c: x}`, did not load in PyYAML 6.0.4, while js-yaml 5.5.0 and the `yaml` package 2.9.1 loaded it.

See also [Provisional answers for open questions](../people/give-open-questions-a-provisional-answer-and-a-closing-day.md) for what to do while an item stays open. [Write down what you did not verify](../people/write-down-what-you-did-not-verify.md) covers assumptions behind a decision. In [Questions that need several pages, a list, or an admission](structure-and-harder-questions.md), readers also declined to guess.
