---
type: Comparison
title: Take the tools away and an OKF bundle still reads; structured data needs its renderer for people, not for agents
description: Remove the checker, the generator, the viewer and git one after another, and an OKF bundle stays a folder of readable Markdown, while a wiki and a structured-data source lose more at each step for a person. In a small test an LLM agent read raw YAML records as well as the bundle. The same tools keep the bundle consistent, so without them its checks stop and its pages go stale unnoticed.
tags: [tooling, durability, structured-data, wiki, comparison]
x-okfbp-nav-title: "When the tools stop"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Take the tools away and an OKF bundle still reads; structured data needs its renderer for people, not for agents

Every documentation method depends on tools: a checker, a generator, a viewer, a place to host the files. Tools get abandoned, break after an upgrade or lose their maintainer. For notes that last a year this hardly matters. For the evidence behind a paper, or the specification of a system that will run for ten years, it is a reason to choose.

This page removes the tools one at a time and asks what is left of three ways to keep documents: an OKF bundle, structured data alone, and a wiki. It also says what disappears with the tools, because the same tools are what keep a bundle consistent.

**This page is `reasoned`.** We have not run documents as structured data alone, and we have not exported a wiki from every product. The argument comes from what the [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines and from how our own bundles are built. One small test with an agent reader, and one check on this guide's own files, are near the end. The test changed the title: without a renderer, structured data was no harder for an agent to read.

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

That is a real advantage, and an OKF bundle gives up part of it. A check on structured data can say that every requirement has at least one test, that a field holds one of four allowed values, or that a reference points to a record that exists. In prose, a checker can only see the frontmatter, the links and the index. It cannot see what a paragraph claims. See [what the Markdown body alone could not do](../limits/what-markdown-alone-cannot-do.md). A second advantage is that one source can produce many views, such as a summary for managers and a table for testers.

The usual reply to the durability problem is to store the rendered output, a PDF or an HTML page, next to the data. It helps, and it has limits:

- **It saves reading.** Whoever opens the folder in ten years reads the PDF, not the data.
- **It is a snapshot.** Editing means changing the data and running the renderer, and the renderer is the tool that may be gone. Editing the PDF by hand cuts it off from its source.
- **It can drift.** Nothing ties a stored output to the data version it came from unless a tool compares them, so the check needs a tool again.
- **It is a worse input for the next reader.** An agent or a script reading a PDF gets the text without the references between records, which is what the structure was for.

An OKF bundle takes the opposite order. The readable form is the file itself, and the structured parts, such as typed relationships and hashes, are extension keys or generated blocks. In our bundles the tool writes relationships into the body as ordinary links between two markers, so a reader with no tool still sees them. That keeps reading independent of the tools and gives up the deterministic checks of content that data-first storage allows.

The two are not exclusive. A bundle can sit beside a data store, and a data store can render into a bundle. If you keep both, decide which is the source and generate the other, as for [a wiki](okf-and-a-wiki.md).

## What we measured: an agent reading without a renderer

We wrote one small specification, for a fictional tool-lending booking system: 8 requirements, 10 tests and 4 decisions, with references between them. A script wrote it in two forms from the same content. One was an OKF bundle with a page per item and links between pages. The other was three YAML files of records with ID references, and no renderer and no rendered output.

An LLM agent answered 9 questions about it, four runs on each form, with a file reader and `grep` only. The questions included a lookup, the tests for a requirement, requirements with no test, which decision replaced another, failing tests, a two-step question (failing tests for requirements that a decision affects) and one topic the specification does not cover. A script scored each answer as an exact set of IDs.

| Form | Correct answers | Tool calls per run |
|---|---|---|
| OKF bundle | 36 of 36 | 4.0 |
| YAML records | 36 of 36 | 4.0 |

Both forms scored the same, at the same cost. For an agent, the renderer was not needed to read the records, follow their references or find what was missing. Before the runs we wrote down that an equal score would mean the claim does not hold for agents, so this page now limits that half of the title to people. We did not test human readers, and the specification was small, about 550 words as YAML. With thousands of records or deeper chains of references the result may differ. For long Markdown bodies stored as one field of JSON or YAML, see [a Markdown body in JSON or YAML](markdown-body-in-json-or-yaml.md).

## When to pick which

- **Pick a bundle** when documents must stay readable for years without anyone maintaining a toolchain, when the evidence behind a paper must stay open to a reader who has only the files, or when the content is mostly prose and decisions. See [use OKF for a paper or a survey](../start/use-okf-for-a-paper-or-a-survey.md).
- **Pick structured data** when the main risk is content that is wrong in ways only a deterministic check can find, such as a requirement with no test, and a team keeps the renderer working. Store the rendered output with it, and say which version of the data each output came from.
- **Pick a wiki** when most writers will not use git and the content is expected to last about as long as the wiki does. Take a regular export.
- **Keep the tools in any case.** Even a bundle should keep its checker, and a copy of the checker's rules, in the repository, so that it can be rebuilt.

## How we know

Reasoned. The comparison follows from what the specification defines (a bundle is a directory of Markdown; consumers must accept broken links) and from how our own bundles are built. We have not stored documents as structured data alone, so what we say about it for people is an argument, and so is the claim about the rendered-output reply. For agents we ran one test, described above: one small specification written by us, one model, four runs per form, scored by script. It showed no difference, which is why the title no longer says that structured data needs its renderer for every reader. The post is cited as a position, summarized in our words.

One small check supports the first row. In this guide's own English bundle, with only `grep` and a pager, no tool of ours is needed to list the comparison pages:

```sh
grep -l '^type: Comparison' compare/*.md
```

Each page is also listed in its directory's `index.md`. That says the files read without our tools. It says nothing about how long a bundle survives untended, which we have not measured.
