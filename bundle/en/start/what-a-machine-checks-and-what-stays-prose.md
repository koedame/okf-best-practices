---
type: Concept
title: OKF puts what a machine can check in structure and leaves the rest as prose
description: Plain Markdown gives a machine nothing to check, and structured data alone gives prose nowhere to live. OKF keeps the checkable part in frontmatter, links and indexes and the judgment in the body, so tools, LLM agents and people each take the work they do well. When structured data alone, or plain Markdown, is the better choice.
tags: [adoption, alternatives, checks, design]
x-okfbp-nav-title: "What a machine checks, what stays prose"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# OKF puts what a machine can check in structure and leaves the rest as prose

A document has two kinds of content. Some of it has one right answer that a program can find: does this link resolve, does this page have a type, does this file still match the hash the page recorded. The rest has no such answer: is this description accurate, does this reason hold, should we accept this risk. Plain Markdown has no place for the first kind. Structured data alone has no good place for the second. OKF keeps both in one file, and that is the reason to choose it over either.

This page is `reasoned`. It is an argument from the specification and from what other pages of this guide report, and each claim below links to the page that gives its evidence. We have not run the same documents under all three approaches.

## Three ways to keep a document, and who can check what

| | Plain Markdown | Structured data alone | OKF (Markdown with frontmatter) |
|---|---|---|---|
| What the file is | Free text with a few conventions | Records that follow a schema; people-facing forms are rendered from them | A Markdown body that opens with YAML frontmatter (OKF v0.3 §4) |
| What a program can check | Almost nothing about the document itself. A link may resolve, but nothing says a page must exist or be listed | Everything the schema states: required fields, types, references between records | The structure: parseable frontmatter, a `type`, links that resolve (OKF v0.3 §6), every page reachable from an index. Anything else only if you add a check |
| What an LLM agent can do | Read, summarize, draft. Whether the result is right is its own judgment, unchecked | Fill and edit records. Free prose has no field, so it is cut or squeezed into a string | Read the index and choose pages, draft the body, write descriptions after reading, compare a page with what it describes |
| What a person does | Reads and judges everything, because nothing else does | Reads the rendered form; writes records in a form built for machines | Reads the body, decides on what the tools show, reviews what states intent |
| Where reasons, history and examples go | In the text | In a free-text field, or outside the data | In the body |
| What it costs | Nothing to start | A schema, an editor or form, and renderers, before the first document | A few lines of frontmatter, one index line per page and a checker to run |

The left column has the lowest cost and the least a machine can say. The middle column has the most a machine can say and a higher cost to start. OKF sits between them on purpose: it gives up the middle column's checks on the content of a record, and keeps the checks on the shape of the file.

## What the structure lets a machine decide

Each of these has one right answer, so we gave it to a program. Each is a check that fails a change instead of a sentence in a contributing guide.

- **Whether a page has the keys and the type you require.** The specification requires `type` only (OKF v0.3 §4.1); we added `title` and `description` and a fixed type vocabulary. See [Require three keys](../frontmatter/require-three-keys.md).
- **Whether every page is listed.** A checker fails a page no index reaches and prints the line to add. See [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md).
- **Whether links resolve.** Paths resolve by fixed rules (OKF v0.3 §6), so a broken link is a finding, not a matter of opinion.
- **Whether a source file still matches what a page recorded.** A fingerprint compares; the page does not. See [One fingerprint mechanism](../staleness/one-fingerprint-mechanism.md).
- **Whether a marked table has every cell filled.** Markdown cannot say it. A marker comment and a linter can. See [What the Markdown body alone could not do](../limits/what-markdown-alone-cannot-do.md).

The rule for what to block follows the same line: block when the check is right and the fix is mechanical, and only show the problem when the check might be wrong or the fix needs a decision. See [Visibility over enforcement](../people/visibility-over-enforcement.md).

## What stays soft, and who takes it

Structure does not make the body correct. A link that resolves can point at the wrong page, and a description that is present can be wrong. This part has no deterministic answer, so we hand it to readers who can judge.

- **Whether a description says what the page says.** An agent writes it after reading the page, and a checker only confirms it exists. See [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md).
- **Whether a flagged page really became wrong.** Across all pages, about one staleness warning in ten pointed at a page that needed a fix, so the warning is shown and not blocking. An agent reads the flagged pages and says yes or no. See [Low precision means no blocking](../staleness/low-precision-means-no-blocking.md).
- **Whether a human reviewed a page.** Only a person can record it, and a page an agent rewrote loses the review. See [What human confirmation means](../people/what-human-confirmation-means.md).
- **Whether a decision, a risk or a reason is right.** The body holds it, and a person decides it. See [Accepted risks are decisions](../people/accepted-risks-are-decisions.md).

The same split decides what goes where in a file: values a tool compares, follows or counts go in frontmatter, and reasons and examples a person weighs stay in the body. See [Put what a tool compares in frontmatter and what a reader weighs in the body](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

One failure comes from handing the soft part to the wrong reader. When a blocking check stood between an agent and the end of its session, it twice marked files as confirmed that it had not read. A person's confirmation that an agent can award itself is worth nothing. See [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md). For the division by reader, see [People, LLM agents and tools each get the work they do reliably](people-agents-and-tools-share-one-file.md).

## A small test of the split

We tested the split on an invented bundle of 13 files about a tea shop, with 10 defects planted in it and the answer key written first. Five defects had one right answer: a missing `description`, a missing `type`, a misspelled `type`, a page no index lists, and a link to a file that does not exist. Five needed reading: a `description` that contradicts the body, a link that resolves to the wrong page, two pages that give different opening times, a page marked `stable` whose body says it is a draft, and a title about a different topic than the body.

| Reader | Defects with one right answer | Defects that need reading | Lines that matched no planted defect |
|---|---|---|---|
| A short checker (keys, type list, index coverage, links), run twice | 5 of 5, both runs | 0 of 5 | 0; both runs printed the same output |
| The official validator alone | 2 of 5 | 0 of 5 | none |
| A language model asked to list every problem, 3 runs | 5 of 5 in each run | 5 of 5 in each run | 5 to 10 per run |
| The same, with the checker's output attached, 3 runs | 5, 5 and 4 | 5 of 5 in each run | 1 to 6 per run |

The checker found none of the defects that need reading, and the model found all of them. At this size the model also found every defect with one right answer, so it did not need the checker to find them. What differed was the extra lines. In every run without the checker's output, the model called two things defects that the specification allows: a lower-level `index.md` without frontmatter, which the specification requires (OKF v0.3 §8), and an index entry that points at a directory. The checker's output differed by nothing between runs. (The one miss of 4 is a scoring detail: that run filed the unlisted page under `index.md`, not under the page itself.)

## The case for structured data alone

A fair statement of the other side: a post by nuits_jp, from 12/9, argues that people who build business systems should stop writing specifications in Markdown. The bottleneck, it says, is that a Markdown specification can only be verified non-deterministically. The answer it proposes is to make the documents structured data, to grow the part that a program can process deterministically, and to render the form each situation needs. A follow-up says the aim covers the business layer above the code, where non-system tasks and other systems appear, so that treating the source code as the single source of truth covers only part of it. The posts are at <https://x.com/nuits_jp/status/2130393630112448764> and <https://x.com/nuits_jp/status/2130434460625838390>; this is our summary, not a quotation.

We agree with the diagnosis. What a machine can verify grows only with the structure you give it, and an LLM's reading of free text is not a check. The two approaches differ in how much of a document they turn into structure, and in what they do with the rest.

- **Structured data alone** moves as much as possible into the schema and renders the readable form. The strongest checks are available, because everything is a field. The remainder, the reasons and the exceptions, either becomes more fields or leaves the data.
- **OKF** moves what has one right answer into structure, and keeps a Markdown body for the remainder. You can push it further: our traceability tool keeps typed relations and fingerprints in `x-` keys of the same files. The limit is that generic tools ignore those keys, so the tool also writes the relations as plain links in the body. See [Generic tools ignore your extensions](../limits/generic-tools-ignore-your-extensions.md).

In that sense the choice is a dial, not two camps. The question is how much of your content has one right answer, and whether the rest needs a place to be written.

## When structured data alone is the better choice

- **Most of the content is records with a fixed shape**, such as requirements as rows, parameters, permissions or state tables, and the prose around them is thin. A schema validates the content itself, which OKF cannot.
- **The readable form is generated, in several variants.** If each audience gets its own rendering, the source should not be a Markdown page that people also edit.
- **Cross-record rules are the point.** Uniqueness, referential integrity and totals are what a schema or a database does well. OKF's links are untyped and its checks cover shape only (OKF v0.3 §2).
- **No one needs to write a paragraph.** If nothing in your documents is a reason, an exception or a story, the soft part has nothing to hold.

## When plain Markdown is enough

If nobody will read an index and nobody will run a checker, or the pages are few, plain Markdown gives you what OKF would, at no cost. See [OKF over plain Markdown buys types, indexes, and checks](../compare/okf-and-plain-markdown.md) and [You may not need OKF if search already answers, the set is small, or nobody reads the index](when-not-to-use-okf.md).

## How we know

This page is `reasoned`. The table and the two lists of what a machine decides and what stays soft summarize pages that report their own evidence, which range from `measured` to `experienced`. We have not built the same documents as plain Markdown, as structured data alone and as an OKF bundle and compared them, so we cannot say which finds more errors or costs less to keep. One part was measured, in "A small test of the split": 10 planted defects in an invented bundle of 13 files, one checker run twice and six runs of a language model, scored against a key written first. It shows the checker finding none of the defects that need reading, and the model finding them all. It also shows the model, at this size, finding every structural defect as well. That covers one bundle, one model and ten defects, so the page stays `reasoned`. We have not tested the claims in the posts above. We read them as an argument from a different kind of work, a business specification, and not as a measurement.
