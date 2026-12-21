---
type: Comparison
title: "OKF vs LLM Wiki pattern: an LLM Wiki starts from one prompt, and OKF fixes its shape so other tools can rely on it"
description: "How OKF relates to the LLM Wiki pattern, in which an LLM writes and maintains a Markdown wiki from sources you collect and which needs no rules to start. OKF formalizes it into a format with a required type, fixed index and log shapes and optional provenance fields, which pays when tools, other people or other bundles must read the same files."
tags: [llm-wiki, agents, index, log, comparison]
x-okfbp-nav-title: "OKF and the LLM Wiki pattern"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs LLM Wiki pattern: an LLM Wiki starts from one prompt, and OKF fixes its shape so other tools can rely on it

The LLM Wiki is a way of working: you collect sources, and an LLM writes and keeps up a wiki of Markdown pages about them. OKF is a file format for the same kind of collection. The [post that announced OKF](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing) describes it as "an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format."

**This page is `measured` for its title, on a small scale.** We gave an LLM agent four short source documents and the pattern's text, eight times, half of them with the OKF specification added, and checked the results with a tool written before the runs. The rest of the page compares what the pattern says with what happened in our own OKF bundles, where people and LLM agents both write; those numbers come from other pages of this guide, each linked.

## What the LLM Wiki pattern is

The pattern was published by Andrej Karpathy in April 2026 as a [gist titled "LLM Wiki"](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f), subtitled "A pattern for building personal knowledge bases using LLMs." It is a text you hand to an agent, not a program. In its own words, "It describes the idea, not a specific implementation."

It has three layers:

- **Raw sources.** The documents you collect. The LLM reads them and never changes them; the gist calls them "immutable".
- **The wiki.** Markdown pages the LLM writes and keeps up. "The LLM owns this layer entirely."
- **The schema.** A document such as `CLAUDE.md` or `AGENTS.md` that tells the LLM how the wiki is structured.

And three operations:

- **Ingest.** You add a source, and the LLM updates the wiki. One source may touch 10 to 15 pages.
- **Query.** You ask questions, and the LLM answers from the wiki.
- **Lint.** Now and then, the LLM checks the wiki for contradictions, stale claims, orphan pages and missing cross-references.

Two files hold it together. "index.md is content-oriented. It's a catalog of everything in the wiki", and "The LLM updates it on every ingest." "log.md is chronological. It's an append-only record of what happened and when." The gist says reading the index first "works surprisingly well at moderate scale (~100 sources, ~hundreds of pages)", and suggests adding a search tool beyond that. YAML frontmatter appears only as an optional extra; no key and no type is required.

## Where the LLM Wiki pattern is better

- **Nothing to agree on first.** There is no type vocabulary, no required key and no checker. The schema document is whatever you write in it.
- **One person can start today.** One prompt and a folder of sources are enough. The gist is written for a personal knowledge base, and that is where its lack of rules costs least.
- **The agent can reorganize freely.** With no format to keep in step, pages and links can change as the subject becomes clearer.
- **An index is enough at its size.** The gist reports that reading the index works at about a hundred sources and a few hundred pages, and our one test at about 110 pages agrees (see below).

Structure is not free either. In our test of 24 single-fact questions, the same LLM scored 23 of 24 on plain pages and on OKF-shaped pages, and the OKF shape used the most tokens. See [OKF and search](okf-and-search.md). If one person keeps the wiki and no other tool reads it, the pattern as written may be all you need.

## What OKF adds to the same shape

OKF keeps the parts the pattern already has: Markdown pages, a root `index.md`, a `log.md`. Its own motivation section starts from the same situation, a corpus that agents "write and maintain" continuously ([OKF v0.3 §1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). What it adds is the part that lets a second tool, a second person or a second bundle read the files without being told the conventions. The announcement post puts the gap this way: each instance of the pattern "is bespoke", and similar wikis are not "intentionally designed to cooperate."

- **A non-empty `type` on every concept,** the only key always required (OKF v0.3 §3.2, §4.1). You still choose the values.
- **Shared frontmatter keys.** `title`, `description`, `resource` and `tags` mean the same in every bundle; your own keys go under `x-` (OKF v0.3 §4.1).
- **Optional provenance and lifecycle fields.** `sources` (what a page came from), `generated` and `verified` (who produced and who checked it; a review older than the last meaningful change stops counting), `status` and `superseded_by` (whether it is current, and what replaced it), and `stale_after` (when to look again) (OKF v0.3 §5).
- **A declared version.** The root index can carry `okf_version`, and producers should include it (OKF v0.3 §8.1).
- **Fixed index and log shapes.** Index lines are `* [Title](url) - description` under headings, and each entry should carry the page's `description` (OKF v0.3 §8). Log headings must be ISO `YYYY-MM-DD` dates, newest first, with prose entries and no frontmatter (OKF v0.3 §9).
- **A conformance rule.** A bundle conforms when its frontmatter parses as YAML mappings and its `index.md` and `log.md` follow their sections (OKF v0.3 §11). Consumers must not reject a bundle for missing optional fields, unknown types or broken links.

## Part by part

| LLM Wiki part | In OKF |
|---|---|
| Raw sources | Not defined. A page can point to its inputs with `sources` (§5.1), and `references/` is a conventional, not required, place for copies of outside material (§6.3). Nothing in the specification says sources must stay unchanged. |
| The wiki | The bundle. Each page that declares a `type` is a concept (§3.2). |
| The schema document | Not defined. A file such as `AGENTS.md` can sit in a bundle without frontmatter; it is not a concept and does not affect conformance (§3.2). What it says is up to you. |
| `index.md`, a catalog of pages | `index.md` in a fixed shape, at any level; frontmatter only at the root (§8, §8.1). |
| `log.md`, append-only | `log.md` with `YYYY-MM-DD` headings, newest first (§9). The gist's example heading puts the operation and the source title after the date, which is not in that form. |
| Optional YAML frontmatter | Required on every concept, with `type` (§4, §4.1). |
| Ingest, query, lint | Not defined. The specification describes files, not operations, and does not prescribe storage, serving or query infrastructure (§1). |
| "The LLM owns this layer entirely" | Recordable. `generated.by` names the agent, and a person's check is recorded as a `verified` event with a `human:` actor (§5.2, §7). |

## What we measured: the same sources, with and without OKF

We wrote four short source documents about a fictional community garden: two meeting notes, a measurement and a page with two supplier quotes, about 500 words in all, where a later decision replaces an earlier plan. An LLM agent got the pattern's text and the four sources, and built the wiki in an empty folder, four times. Four more times it also got the OKF v0.3 specification and was told to produce an OKF bundle. Before the runs we wrote a small reader tool that knows only the OKF rules: it follows index lines of the form `* [Title](url) - description`, reads `## YYYY-MM-DD` log headings and looks for a `type` on every page. We also ran the official validator.

| | Pattern only (4 runs) | Pattern and OKF (4 runs) |
|---|---|---|
| Built a wiki of 15 to 21 pages, with an index and a log | 4 | 4 |
| Every page reached through OKF index lines | 0 | 4 |
| Every page reached through any link in an index | 4 | 4 |
| Every log heading a plain `YYYY-MM-DD` date | 0 | 4 |
| A non-empty `type` on every page | 3 | 3 |
| No errors from the official validator | 0 | 3 |

- **One prompt was enough to start.** Every run without OKF produced a working wiki, with a schema file, an index, a log and links between pages.
- **The pattern-only runs agreed with each other, but not with a written rule.** All four wrote index lines as `- [Title](url): description` and log headings as `## [YYYY-MM-DD] ingest | title`, both copied from the pattern's examples. Their folder layouts differed in every run. A tool written for OKF could not follow their indexes or read their log dates.
- **The OKF runs matched the specification's shapes in all four runs.** Three passed the validator with no errors. In the fourth, one page's frontmatter did not parse, because a value contained a colon followed by a space. A checker is still needed.
- **The agent added `type` without being asked.** In the pattern-only runs, 76 of 77 pages had a `type` key, although the pattern only mentions frontmatter as an option.

This was a small test: four short sources, one model, four runs per condition, and a reader tool that assumes the OKF shapes. A tool written for the pattern's own examples would have read the pattern-only runs too. What the test shows is that the specification, once given, fixed the shapes that a tool written in advance relies on.

## What our OKF experience says about the pattern's claims

The test above was short and run once per wiki, with no later ingests. What follows is what happened when we kept the same parts, an index, a log, LLM writers and checks, in OKF bundles.

**An index that is updated on every change: it held when a check enforced it, and fell behind in bulk writes.** The gist asks the LLM to update the index on every ingest. With a check that prints the missing index line, 95 of 97 pages added by hand (98%) were linked from an index in the same commit. See [every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md). Bulk writes were different. In one new bundle, 84 documents went in within 13 minutes without the indexes being rebuilt; a check on the main branch failed, and the rebuild touched 83 documents. In another bundle the indexes fell behind twice and were caught up in commits of 10 and 42 documents. See [start a bundle from nothing](../start/starting-from-nothing.md) and [bulk creation](../scale/bulk-creation.md). An ingest that touches 10 to 15 pages is a small bulk write, so we would rebuild the index with a tool after each one rather than rely on the instruction alone. That last point is our inference.

**An append-only log: writers did append, and the dates drifted.** Our one log reached about 280 entries in about 18 days. 60% of new entries were appended at the end of the file under the oldest date heading, and only 29% landed under the heading for their own day. About a quarter of the entries recorded a re-check that changed no content. See [write the log in the same change](../index-and-log/write-the-log-in-the-same-change.md) and [log noise](../index-and-log/log-noise.md). The gist's log also records queries and lint passes; we have not kept such a log, but our count suggests deciding early which events deserve a line. About 20 other project bundles kept no log at all and relied on version-control history.

**Reading the index first at a few hundred pages: our one test agrees, and we do not know where it stops.** On a bundle of about 110 pages, an agent that read the index gave the exact list for every list question in every run (15 of 15). Given only the top 5 or top 10 passages from retrieval, it gave an exact list in none: 0 of 6 runs with keyword retrieval and 0 of 12 with embedding retrieval. See [OKF and RAG](okf-and-rag.md). We did not test a larger bundle. Our largest index lists about 1,000 reference cards on about 1,000 lines, and we split large groups into their own index; see [indexes grow](../index-and-log/indexes-grow.md).

**An LLM that owns the wiki: human checks did fall away.** Where agents rewrite pages, each rewrite retires the earlier human review under OKF v0.3. In one bundle, reviews fell to history 40 times on 27 documents over about two weeks. In the bundles of about 20 other projects, no document carried a recorded human review, the largest being 0 of about 1,400. See [AI edits demote human review](../trust/ai-edits-demote-human-review.md). That matches the pattern's division of work, where the person curates and asks. OKF lets you see this, because `verified` shows that no person checked a page. The fields do not make anyone review, and an agent blocked by a check twice marked files it had not read as confirmed; see [never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md).

**Lint by the LLM: we split it between a tool and the LLM.** Orphan pages and broken links have one right answer, so a checker finds them on every run; ours ran about 660 times in about 1,100 agent work sessions. See [make the checker fast](../checks/make-the-checker-fast.md). Stale claims did not: of 40 sampled warnings from a mechanical staleness detector, 4 pointed at text that needed a fix. See [trust fields where they pay](../trust/trust-fields-where-they-pay.md). That supports leaving stale claims to a reader, as the gist does, and moving orphan checks to a tool. We have no measurement of how well an LLM finds contradictions.

## How to choose

- **Stay with the LLM Wiki pattern** when one person keeps the wiki, one agent reads it, and the collection stays within a few hundred pages.
- **Use OKF** when another tool, another team or another bundle must read the pages without being told the conventions, when you need to show which pages a person checked, or when you want a checker to enforce reachability and shape.
- **Start with the pattern and move later** if you are unsure. A file without frontmatter is skipped, not rejected, so converted and unconverted pages can share a bundle; see [mixed bundles are valid](../adopt/mixed-bundles-are-valid.md).

## Moving an LLM Wiki to OKF

These steps follow from the specification and from our own migrations. We have not moved an LLM Wiki, so treat the order as a suggestion.

1. Add a root `index.md` with `okf_version: "0.3"`, a `title` and a `description` (OKF v0.3 §8.1).
2. Give every wiki page a `type` from a short list you fix, and a `description` written after reading the page. See [fix the type vocabulary](../frontmatter/fix-the-type-vocabulary.md) and [write descriptions by reading](../frontmatter/write-descriptions-by-reading.md).
3. Rewrite index entries as `* [Title](url) - description` lines under headings (OKF v0.3 §8), and have a tool rebuild them after each ingest.
4. Rewrite `log.md` under `## YYYY-MM-DD` headings, newest first (OKF v0.3 §9). If pages link with `[[wikilinks]]`, change them to Markdown links; a wikilink is not a link in OKF (§6.1).
5. Where it matters, point pages at their raw files with `sources`, and record the agent in `generated.by` (OKF v0.3 §5.1, §5.2). Record `human:` only when a person checked that page (§7).
6. Keep the schema document as it is. Run the official validator, then add the checks for your own rules; see [passing the official validator is the starting point](../checks/the-official-validator-is-a-floor.md).

## How we know

Measured for the title, on a small scale. We ran the pattern on four sources we wrote, four times with only its text and four times with the OKF specification added, and scored the results with a tool and the official validator, with the pass lines set before the runs. That test is described above with its limits. The LLM Wiki is described from the gist, OKF from the specification (OKF v0.3), and the link between them from the post that announced OKF; the specification itself does not mention the LLM Wiki. The experience section reuses counts from the linked pages, taken in bundles where people and agents both write. We have not kept an LLM-only wiki over many ingests, and your results with one may differ.
