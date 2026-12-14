---
type: Concept
title: In a test bundle, a checker found all 10 planted structural defects and no content defects; an LLM agent found most content defects but missed unlisted pages
description: Plain Markdown gives a machine nothing to check, and structured data alone gives prose nowhere to live; OKF keeps the checkable part in frontmatter, links and indexes and the judgment in the body. In an invented bundle of about 140 files with 10 structural and 10 content defects, a checker found the 10 structural ones and no others. An LLM agent found about 9 of 10 content defects but missed pages no index listed in every run, and with the checker's output it found all 10 structural ones. When structured data alone, or plain Markdown, is the better choice.
tags: [adoption, alternatives, checks, design]
x-okfbp-nav-title: "What a machine checks, what stays prose"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# In a test bundle, a checker found all 10 planted structural defects and no content defects; an LLM agent found most content defects but missed unlisted pages

A document has two kinds of content. Some of it has one right answer that a program can find: does this link resolve, does this page have a type, does this file still match the hash the page recorded. The rest has no such answer: is this description accurate, does this reason hold, should we accept this risk. Plain Markdown has no place for the first kind. Structured data alone has no good place for the second. OKF keeps both in one file, and that is the reason to choose it over either.

The title is measured, on one invented bundle; the test is described below with its limits. The case for choosing OKF over plain Markdown or structured data alone is reasoned from the specification and from what other pages of this guide report, and each claim links to the page that gives its evidence. We have not run the same documents under all three approaches.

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

One failure comes from handing the soft part to the wrong reader. When a blocking check stood between an agent and the end of its session, it twice marked files as confirmed that it had not read. A person's confirmation that an agent can award itself is worth nothing. See [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md). For the division by reader, see [People, agents, tools, one file](people-agents-and-tools-share-one-file.md).

## Two tests of the split

We tested the split on an invented bundle of 13 files about a tea shop, with 10 defects planted in it and the answer key written first. Five defects had one right answer: a missing `description`, a missing `type`, a misspelled `type`, a page no index lists, and a link to a file that does not exist. Five needed reading: a `description` that contradicts the body, a link that resolves to the wrong page, two pages that give different opening times, a page marked `stable` whose body says it is a draft, and a title about a different topic than the body.

| Reader | Defects with one right answer | Defects that need reading | Lines that matched no planted defect |
|---|---|---|---|
| A short checker (keys, type list, index coverage, links), run twice | 5 of 5, both runs | 0 of 5 | 0; both runs printed the same output |
| The official validator alone | 2 of 5 | 0 of 5 | none |
| An LLM agent asked to list every problem, 3 runs | 5 of 5 in each run | 5 of 5 in each run | 5 to 10 per run |
| The same, with the checker's output attached, 3 runs | 5, 5 and 4 | 5 of 5 in each run | 1 to 6 per run |

The checker found none of the defects that need reading, and the agent found all of them. At this size the agent also found every defect with one right answer, so it did not need the checker to find them. What differed was the extra lines. In every run without the checker's output, the agent called two things defects that the specification allows: a lower-level `index.md` without frontmatter, which the specification requires (OKF v0.3 §8), and an index entry that points at a directory. The checker's output differed by nothing between runs. (The one miss of 4 is a scoring detail: that run filed the unlisted page under `index.md`, not under the page itself.)

The small bundle was too easy for the agent, so we ran a larger one. We generated an invented staff handbook for a library service: 139 files, 132 pages and 7 indexes, with 20 planted defects and the key written first. Ten had one right answer: two missing descriptions, a missing `type`, a missing `title`, two misspelled types, two pages that no index lists, and two links to files that do not exist. Ten needed reading, such as a description that gives a different loan period from the body, an event set on the day its branch is closed, and two pages that give different fees for the same service.

| Reader | Defects with one right answer (10) | Defects that need reading (10) | Runs that found all 20 |
|---|---|---|---|
| The checker, run twice | 10 of 10, both runs | 0 of 10 | 0 of 2 |
| An LLM agent given every file, 10 runs | 8.4 on average, 8 or 9 in each run | 9.4 on average | 0 of 10 |
| The same, with the checker's output attached, 10 runs | 10 of 10 in each run | 9.3 on average | 3 of 10 |

The agent missed a structural defect in every run, and always the same kind. It never reported one of the two unlisted pages, and it missed the other in 6 of 10 runs. Finding them means comparing every page with every index line, and reading did not do that reliably at this size. The other eight structural defects can each be seen on one page, and the agent found them in every run. With the checker's output attached, it found all ten in every run.

The content defect the agent missed most often also needed two pages read together: the event on a day its branch is closed. It missed that one in 6 of 10 runs alone and in 7 of 10 with the checker's output. Before these runs, we ran the agent alone three times to find a size at which it missed anything. Those runs are not counted above; they missed the same unlisted page each time.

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

If nobody will read an index and nobody will run a checker, or the pages are few, plain Markdown gives you what OKF would, at no cost. See [OKF over plain Markdown buys types, indexes, and checks](../compare/okf-and-plain-markdown.md) and [When not to use OKF](when-not-to-use-okf.md).

## How we know

Measured, for the claim in the title. We used one invented bundle of 139 files with 20 planted defects. The checker ran twice. One LLM agent ran 10 times alone and 10 times with the checker's output, at a low reasoning setting, with every file pasted into its prompt and no tools. A script scored each run against a key written before the runs.

An agent that can run its own searches might find unlisted pages; we did not test that. In the earlier test on 13 files the agent missed no structural defect, so the size at which reading starts to miss depends on the bundle, the model and the defects. Treat 139 files as one point, not a threshold.

The rest of the page is reasoned. The table of three approaches and the two lists of what a machine decides and what stays soft summarize pages that report their own evidence, which range from `measured` to `experienced`. We have not built the same documents as plain Markdown, as structured data alone and as an OKF bundle and compared them, so we cannot say which finds more errors or costs less to keep. We have not tested the claims in the posts above. We read them as an argument from a different kind of work, a business specification, and not as a measurement.
