---
type: Concept
title: In a 24-question lookup, an index of titles and descriptions found all 24 at a dozen pages and a list of short names about 21, and the gap did not grow at 48 or 156 pages
description: What OKF returns is a typed, indexed shape. If search already finds what your readers need, or no person or agent reads the index, you pay the costs without that return. We expected the same for a small set of pages, but in this setting an index found all 24 lookup answers at a dozen pages and a list of short page names about 21. At 48 and 156 pages the gap was about 6 and 4 questions, so it did not grow with size.
tags: [adoption, alternatives, costs]
x-okfbp-nav-title: "When not to use OKF"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# In a 24-question lookup, an index of titles and descriptions found all 24 at a dozen pages and a list of short names about 21, and the gap did not grow at 48 or 156 pages

OKF gives you a typed, indexed shape for your documentation, and it costs a line in an index for every page, a checker, and a migration. If nothing in your situation uses that shape, the costs remain and the return does not.

The title is measured, on 24 questions about this guide's own pages, answered by an LLM agent. The other cases on this page are reasoned from what OKF returned and cost in our own use, which other pages report with their own evidence levels, and from the [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). Your situation may differ in ways that change the answer.

## Search already reaches the answers

In our test, an LLM agent answered 24 questions about as well with plain documentation as with OKF-shaped documentation: 23 of 24 in every condition, and the OKF shape used slightly more tokens. Those questions each asked for one fact that a distinctive word could find with grep. See [Structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md) and [OKF and search](../compare/okf-and-search.md).

The implication: if your readers mostly ask questions that grep, a site search, or retrieval over embeddings already answers, adding types and indexes will not make those answers more correct. Retrieval and OKF work at different layers, and you can use both. We measured one narrow part of the comparison, an index against keyword and embedding retrieval on one small bundle: all found single facts, and only reading the index answered list questions exactly. See [OKF and RAG](../compare/okf-and-rag.md).

## You have few pages

The index is where OKF paid off for us: one line per page, with a description, readable without opening any page. We expected that to pay more as the number of pages grows, and expected a list in a README to do the same job with a dozen pages. The fixed costs do not shrink with the page count: frontmatter on every page, a type vocabulary to agree on, and a checker to keep running. See [Benefits and costs](benefits-and-costs.md).

We later saw this in twelve small bundles that we keep for separate projects, each with 4 to 11 documents. Across all twelve, 89% to 96% of each bundle's commits were automatic tool updates. In six of them, the tool's configuration file alone was about 86 lines, 12% to 50% of the lines of all the bundle's documents together. In the other six, the trace report our tool generates was about 4 to 7 times the size of the documents it described. None of these costs shrank with the page count. See [log noise](../index-and-log/log-noise.md).

We then tested the lookup itself, twice. First we wrote 12 questions about pages of this guide, each with one right page, and gave an LLM agent either a list of short page names or an index with titles and descriptions. With only the 12 right pages listed, both forms found 12 of 12 in three runs each. With all of the guide's pages listed, about 150, the index found 11 of 12 and the list 10. Those questions named their topics, so both forms were close to a full score.

The second test used 24 new questions, each describing what a reader saw instead of naming the topic, and five runs of each condition. At a dozen pages, in two sets of 12 questions, the index found all 24 in every run and the list about 21: 8.8 of 12 in one set and 12 of 12 in the other. At 48 pages the index found 23.6 on average and the list 17.2. With all 156 pages listed, the index found about 21 and the list about 17.

So in this test the list did not do the index's job even at a dozen pages, which is the opposite of what we expected. The gap did not grow with the number of pages either: about 3 questions at 12 pages, 6 at 48 and 4 at 156. The list's misses at a dozen pages were mostly the same three questions, one of them in every run, where a short name pointed to the wrong one of the 12 pages.

What we draw from this is reasoning, not a further measurement. The fixed costs above still apply to a small set, but the descriptions in an index helped even there. If you keep a small set as plain Markdown, a list with one line of description per page is closer to the form that did well; we did not test that list.

## Our checks did not say when a bundle was not needed

Another of our project bundles fits this page closely: 18 notes, one decision record and one security record, no trace links between documents, and no test designs. Its documents are not linked to the code, so the parts of the tool that follow code and tests have nothing to follow. The project's own domain knowledge, about 430 entries, stayed in its repository in a format of its own, outside the bundle. The bundle became a place for notes.

The tool's health report for that bundle said there was no advice and that the shape looked sustainable. Our checker reported no errors; its one warning was that 40 test files were not tied to any test design. None of these checks is built to say "you do not need this", and none did. Whether a bundle is worth keeping is a judgment a person has to make from what the bundle is used for.

## Nobody reads the index

If no person opens the index, and your agents are handed files by search or by a fixed list instead of reading the index first, the main return is gone. The index still grows with every page you add. See [Indexes grow](../index-and-log/indexes-grow.md).

## Other cases where OKF is the wrong fit

- **Files that a tool reads in a fixed form.** Templates copied into prompts, reports a script rewrites on every run, and frozen benchmark text change meaning when frontmatter is added. Keep them out. Files without `type` are skipped and do not affect conformance (OKF v0.3 §3.2). See [Decide what stays outside](../adopt/decide-what-stays-outside.md) and [Exclusions need reasons](../adopt/exclusions-need-reasons.md).
- **Pages sent somewhere else unchanged.** Frontmatter shows up as stray lines in a wiki and counts against size limits. See [Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md).
- **Text loaded on every agent call.** An index in that location costs context on every call. See [Indexes in always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).
- **Your problem is stale pages.** The specification offers `stale_after`, an absolute time after which content must be checked again (OKF v0.3 §5.5), but none of its keys holds a content hash. Our detection came from git history, not from OKF. See [Staleness from history](../staleness/staleness-from-history.md) and [Low precision means no blocking](../staleness/low-precision-means-no-blocking.md).
- **You need typed relationships.** A link is untyped (OKF v0.3 §2), and typed relations were considered and deferred (OKF v0.3 §12.2). If your documents depend on "derives from" or "verifies" relations, you will build them in extension keys. See [What YAML alone cannot do](../limits/what-yaml-alone-cannot-do.md).
- **You cannot absorb format changes.** Before 1.0, a minor version may contain breaking changes (OKF v0.3 §12), and the specification does not say when 1.0 will come. See [Four listed breaking changes in two upgrades, and one unlisted](../versions/four-breaking-changes-in-two-upgrades.md).

## Using part of OKF is an option

The choice is not all or nothing. Because files without `type` are skipped (OKF v0.3 §3.2), you can convert one directory and leave the rest as it is. See [Mixed bundles are valid](../adopt/mixed-bundles-are-valid.md).

Inside a bundle you adopt, not every field belongs on every page. When we put source hashes on every page, only 4 of 40 sampled warnings pointed to a page that had become wrong, a precision of 10%. We narrowed the check to the few pages that had to follow a source. See [Scope checks narrowly](../checks/scope-checks-narrowly.md) and [Trust fields where they pay](../trust/trust-fields-where-they-pay.md).

## How we know

Measured, for the claim in the title. We wrote 24 questions about this guide's pages, each with one right page, before the runs, and a script scored the answers against that key. An LLM agent at a low reasoning setting and with no tools answered from either a list of short page names or an index of titles and descriptions. It ran five times per condition, at 12, 48 and 156 pages. The earlier test of 12 questions was scored the same way, with three runs per condition.

Before the main runs, we tried the full list three times on each version of the questions, and those runs are not counted. The first two versions were too easy, so we rewrote the questions twice. One person wrote the questions while reading the right pages' titles and descriptions, which may favour the index. The short names come from our own frontmatter, and a model, not a person, did the lookup. We tried only two sets of 12 pages, and in one of them both forms found all 12.

The rest of the page is not measured. The cases where search already answers, where nobody reads the index, and the other cases are reasoned from what OKF returned and cost in our use, or from the specification text, cited by section. We did not test OKF against a team that never reads its index. The measurements behind the first section, one run of 24 questions, are on the pages it links to.

The observations of small bundles are experienced. We counted twelve project bundles with 4 to 11 documents each, at one point in time: configuration lines, the share of commits that were automatic tool updates, and the size of generated reports. For one more bundle, of 20 documents, we read the tool's health report and checker output. We did not compare these bundles with the same projects without OKF, and we have no record of whether anyone read their indexes. One cost we did count: in our migration, a page with no frontmatter gained typically 5 lines, and a page that already had frontmatter gained 3, plus one line in an index. In addition, about 340 Markdown files that a tool reads or writes in a fixed form had to be excluded through a table of 7 entries. Those per-page costs are the same for a set of a dozen pages; we did not separate the size of the checker from the other checks it runs.
