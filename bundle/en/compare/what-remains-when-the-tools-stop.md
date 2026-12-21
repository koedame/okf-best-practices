---
type: Comparison
title: "OKF without tools: take the renderer away, and in one test an LLM agent answered 60 of 60 questions from raw YAML records and 60 of 60 from an OKF bundle"
description: "What an OKF bundle gives you when the renderer and other tools are gone. On one made-up specification of 360 requirements, an LLM agent with no renderer answered 60 of 60 questions from raw YAML records, the same as from a bundle, with about 1.3 times the tool calls. Without the checker, generator, viewer and git, a bundle stays readable Markdown, but checks stop and pages go stale unnoticed. That a person needs the renderer is argued, not counted."
tags: [tooling, durability, structured-data, wiki, comparison]
x-okfbp-nav-title: "When the tools stop"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF without tools: take the renderer away, and in one test an LLM agent answered 60 of 60 questions from raw YAML records and 60 of 60 from an OKF bundle

Every documentation method depends on tools: a checker, a generator, a viewer, a place to host the files. Tools get abandoned, break after an upgrade or lose their maintainer. For notes that last a year this hardly matters. For the evidence behind a paper, or the specification of a system that will run for ten years, it is a reason to choose.

This page removes the tools one at a time and asks what is left of three ways to keep documents: an OKF bundle, structured data alone, and a wiki. It also says what disappears with the tools, because the same tools are what keep a bundle consistent.

The title is the part we counted. An LLM agent read a specification of 360 requirements as raw YAML records, with no renderer, and as an OKF bundle. It answered every question correctly from both, and it needed about 1.3 times the tool calls on the YAML. The rest of this page, what a person can still do as each tool goes, is an argument from what the [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines and from how our own bundles are built. We have not run documents as structured data alone, and we have not exported a wiki from every product.

## The three ways, as we use the words

- **An OKF bundle.** A directory tree of Markdown files, each with a few lines of frontmatter, an `index.md` in each directory and ordinary links between pages (OKF v0.3 §3, §8). Git is the recommended way to distribute it, and an archive or a subdirectory also works.
- **Structured data alone.** The document is stored as data: records in YAML, JSON or a database, with fields and references between them. Readable forms (a specification, a table, a page) are produced from the data by a renderer, one per purpose. The data is the only source.
- **A wiki.** The pages live in a wiki product that stores, edits, searches and displays them.

## What is left as the tools go

Each row removes one more layer. The cells say what a person with a text editor and no other software can still do.

| Tools removed | OKF bundle | Structured data alone | Wiki |
|---|---|---|---|
| Nothing removed | Pages are read as files or through a site. Checks run in CI. | Views are rendered for each reader. Checks run on the data. | Pages are read and edited in the browser. |
| The checker and the generators (a traceability tool, a link-block writer) | Every page still reads. Generated blocks stay as last written and stop being refreshed. No check reports a missing type or an unreachable page. | The data still reads, as data. The views produced earlier remain, but nothing produces new ones, so they age. | Few wikis check page structure, so little changes. Search, permissions and notifications belong to the software. |
| The viewer or site generator | Nothing changes for a reader: a page is a Markdown file, and the `index.md` files are the table of contents. | The records can be read by an engineer. A person who reads documents reads rows of fields, and a reference such as an ID has to be looked up by hand. | The wiki is the viewer, so this row and the next are the same event. |
| Git and the hosting service, or the wiki software and its server | The files remain, and so do the links and the `index.md` files. Review, history and access control are gone, unless a copy of the history was kept. | The files remain. Review, history and access control are gone in the same way. | Reading, editing and history are gone with the software. What remains is what was exported. Whether links, attachments, history and page structure came out depends on the product and on whether anyone ran the export. We did not test exports from every product. |
| Everything but the files | A folder of Markdown that opens in any editor. Frontmatter is a few lines at the top. Links are relative paths. | Data files that an engineer can read and a script can parse. Whatever form a person would read was produced by a tool that is gone. | An export, if there is one. |

The pattern is that an OKF bundle keeps the human-readable form in the file itself. The tools add checks and views on top of it. In structured data alone, the readable form is made from the source by a tool, so the tool is part of reading the document. In a wiki the software is part of the storage.

## What disappears with the tools

Reading survives. Keeping the files consistent does not. Without the checker, these come back:

- **Structure drifts.** A new page with no `type`, a page that no index lists and a link to a file that does not exist all pass silently. Consumers must accept broken links (OKF v0.3 §6.1), so nothing fails when a reader opens such a page. See [OKF over plain Markdown buys types, indexes, and checks](okf-and-plain-markdown.md).
- **Staleness goes unnoticed.** Fingerprints and review dates only mean something while a tool compares them. After the tool stops, a page that was verified last year looks the same as one that was verified yesterday. See the pages on [staleness](../staleness/index.md).
- **Generated copies age.** A block written between two markers by a tool is correct on the day it was written. Nobody updates it afterwards, and nothing says it is out of date.
- **Your extension keys lose their readers.** A key such as an `x-` hash is only text unless a tool reads it. See [generic tools ignore your extension keys](../limits/generic-tools-ignore-your-extensions.md).

The tools make a durable format keep its shape. They do not make the shape durable. The two properties are separate, and a bundle that has lost its tools has the second without the first.

## Structured data alone, stated fairly

The user nuits_jp argued on December 9, 2026 in [a post](https://x.com/nuits_jp/status/2130393630112448764) that people writing specifications for business systems should stop writing them in Markdown. As we read it, the point is that a Markdown specification can only be verified by a model that reads it, which is not deterministic. The remedy is to store the document as structured data, so that more of the checking can be done by deterministic processing, and to render the data for each use.

That is a real advantage, and an OKF bundle gives up part of it. A check on structured data can say that every requirement has at least one test, that a field holds one of four allowed values, or that a reference points to a record that exists. In prose, a checker can only see the frontmatter, the links and the index. It cannot see what a paragraph claims. See [what Markdown alone cannot do](../limits/what-markdown-alone-cannot-do.md). A second advantage is that one source can produce many views, such as a summary for managers and a table for testers.

The usual reply to the durability problem is to store the rendered output, a PDF or an HTML page, next to the data. It helps, and it has limits:

- **It saves reading.** Whoever opens the folder in ten years reads the PDF, not the data.
- **It is a snapshot.** Editing means changing the data and running the renderer, and the renderer is the tool that may be gone. Editing the PDF by hand cuts it off from its source.
- **It can drift.** Nothing ties a stored output to the data version it came from unless a tool compares them, so the check needs a tool again.
- **It is a worse input for the next reader.** An agent or a script reading a PDF gets the text without the references between records, which is what the structure was for.

An OKF bundle takes the opposite order. The readable form is the file itself, and the structured parts, such as typed relationships and hashes, are extension keys or generated blocks. In our bundles the tool writes relationships into the body as ordinary links between two markers, so a reader with no tool still sees them. That keeps reading independent of the tools and gives up the deterministic checks of content that data-first storage allows.

The two are not exclusive. A bundle can sit beside a data store, and a data store can render into a bundle. If you keep both, decide which is the source and generate the other, as for [a wiki](okf-and-a-wiki.md).

## What we measured: an agent reading without a renderer

We wrote one specification for a fictional library lending system: requirements, tests and decisions, with references between them, decisions that replace earlier ones, and failing test results. A script wrote it in three forms from the same content. One was an OKF bundle with a page per item, an `index.md` in each directory and links between pages. One was three YAML files of records with ID references, and no renderer and no rendered output. The third, a wiki behind an API, is reported on [OKF and a wiki](okf-and-a-wiki.md).

The first version, 40 requirements, was too easy: in trial runs the agent read all the YAML at once and answered everything. So we added eight unrelated areas that no question touches, for 360 requirements, about 470 tests and about 80 decisions. As YAML that is about 22,000 words, too much to show in one read.

An LLM agent answered 12 questions, five runs on each form. The questions included a lookup, the tests for a requirement, requirements in force with no test, failing tests linked to decisions still in force, tests that still verify a withdrawn requirement, and one topic the specification does not cover. Most answers were sets of 8 to 34 IDs. A script scored each answer as an exact set.

| Form | Correct answers | Tool calls per run | Tokens per run |
|---|---|---|---|
| OKF bundle | 60 of 60 | 6.4 | about 80,000 |
| YAML records, no renderer | 60 of 60 | 8.2 | about 73,000 |

Before the runs we wrote down that the claim "not for agents" fails if the YAML scored 6 or more answers lower than the bundle, or needed 1.5 times the tool calls. Neither happened: the scores were equal and the ratio was about 1.3. Earlier, with 8 requirements and 9 questions, both forms had also scored 36 of 36.

How the agent read matters. We asked it to use only file listing, reading and search. In 14 of 15 runs across all three forms it wrote a short script that loaded the files and computed the answer. The one run on the YAML that did not also scored 12 of 12. So "an agent reads raw records" here means an agent that can parse them, not one that reads them line by line.

We did not test human readers. The specification was made up, and one model answered. For long Markdown bodies stored as one field of JSON or YAML, see [a Markdown body in JSON or YAML](markdown-body-in-json-or-yaml.md).

## When to pick which

- **Pick a bundle** when documents must stay readable for years without anyone maintaining a toolchain, when the evidence behind a paper must stay open to a reader who has only the files, or when the content is mostly prose and decisions. See [use OKF for a paper or a survey](../start/use-okf-for-a-paper-or-a-survey.md).
- **Pick structured data** when the main risk is content that is wrong in ways only a deterministic check can find, such as a requirement with no test, and a team keeps the renderer working. Store the rendered output with it, and say which version of the data each output came from.
- **Pick a wiki** when most writers will not use git and the content is expected to last about as long as the wiki does. Take a regular export.
- **Keep the tools in any case.** Even a bundle should keep its checker, and a copy of the checker's rules, in the repository, so that it can be rebuilt.

## How we know

Measured, for the claim in the title. One made-up specification of 360 requirements, one model as the reader, five runs on each form, 12 questions scored by script, with the failure line written before the runs. The table of what remains for a person, what disappears with the tools, and the advice on when to pick which are reasoned. They follow from what the specification defines (a bundle is a directory of Markdown; consumers must accept broken links) and from how our own bundles are built. We have not stored documents as structured data alone, so what we say about it for people is an argument, and so is the claim about the rendered-output reply. The post is cited as a position, summarized in our words.

One small check supports the first row. In this guide's own English bundle, with only `grep` and a pager, no tool of ours is needed to list the comparison pages:

```sh
grep -l '^type: Comparison' compare/*.md
```

Each page is also listed in its directory's `index.md`. That says the files read without our tools. It says nothing about how long a bundle survives untended, which we have not measured.
