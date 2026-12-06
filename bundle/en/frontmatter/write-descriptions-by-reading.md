---
type: Practice
title: Write each description after reading the page
description: Do not fill descriptions in bulk from text nobody read. A description is what an index reader uses to decide whether to open a page, so a wrong one sends them to the wrong place; we wrote about 360 of them one page at a time.
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Write each description after reading the page

A `description` is a promise about what a page contains. We decided not to generate descriptions in bulk, and wrote each one after reading the page it describes. This is a rule we set before migrating, not a result we measured.

## Why a description has to be read before it is written

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) gives `description` two jobs. In a concept, it is a one-sentence summary (OKF v0.3 §4.1). In an index, each line SHOULD include it (OKF v0.3 §8), and at the bundle root it is the sentence "an agent that has access to many bundles can read … to select a bundle" (OKF v0.3 §8.1).

In both jobs the reader uses the description instead of opening the page. If the sentence is wrong, the reader does not find out until they have opened the wrong page, or they never open the right one. A sentence produced from a file name or a first paragraph, without anyone checking it against the page, is wrong often enough to make the index untrustworthy.

## What we did

We had about 360 existing pages to move into OKF. A bulk conversion would have rewritten all of them in one pass and filled each `description` mechanically. We did not do that. We moved one directory at a time and wrote each description while reading the page; see [migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md). The writing rules for the bundle now say it directly: do not generate descriptions in bulk.

The rule is about reading, not about who types. A writer, human or agent, who opens the page and writes the sentence from what it says follows the rule. A script that fills hundreds of descriptions from file names does not.

The difference shows in the index:

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

The first sentence is true of almost any page in the directory. The second tells a reader whether this page answers their question.

For the library of reference cards, we went one step further and put the words a reader would look for into each description, so the index can be scanned like a lookup table. See [descriptions make the index a lookup](../index-and-log/descriptions-make-the-index-a-lookup.md).

## What it costs, and when not to do it

It is slower. Every page has to be opened and understood before it can join the bundle, and a large migration takes as long as reading every page. We did not time it.

We have not had this case, but the same reasoning lets you relax the rule when the source already holds a summary that someone wrote and reviewed, for example a schema whose columns carry curated comments. Copying that text is reading in the sense that matters here: a person stood behind each sentence. What the rule excludes is a sentence nobody checked.

## How we know

This is reasoned. We set the rule before migrating, based on what the specification uses `description` for (OKF v0.3 §4.1, §8, §8.1). We did not compare bulk-generated descriptions with hand-written ones, and we have no count of readers misled by either. If you test both on your own pages, judge by how often the index sends a reader to the wrong page, not by how fluent the sentences look.
