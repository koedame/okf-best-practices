---
type: Practice
title: Write each description after reading the page
description: Do not fill descriptions in bulk from text nobody read. A description is what an index reader uses to decide whether to open a page, so a wrong one sends them to the wrong place; we wrote about 360 of them one page at a time. Taking each page's first sentence instead would have described 179 of our 182 decision records with their status line.
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Write each description after reading the page

A `description` is a promise about what a page contains. We decided not to generate descriptions in bulk, and wrote each one after reading the page it describes. This is a rule we set before migrating. Afterwards we counted what a converter would have written instead, and ran a small lookup test; we have not shown that readers were misled.

## Why the page has to be read before its description is written

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) gives `description` two jobs. In a concept, it is a one-sentence summary (OKF v0.3 §4.1). In an index, each line SHOULD include it (OKF v0.3 §8), and at the bundle root it is the sentence "an agent that has access to many bundles can read … to select a bundle" (OKF v0.3 §8.1).

In both jobs the reader uses the description instead of opening the page. If the sentence is wrong, the reader does not find out until they have opened the wrong page, or they never open the right one. A sentence produced from a file name or a first paragraph, without anyone checking it against the page, can be true and still say nothing about the page. In our pages it often did, as the counts below show.

## What we did

We had about 360 existing pages to move into OKF. A bulk conversion would have rewritten all of them in one pass and filled each `description` mechanically. We did not do that. We moved one directory at a time and wrote each description while reading the page; see [migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md). The writing rules for the bundle now say it directly: do not generate descriptions in bulk.

The move added frontmatter and changed no body text. All of about 360 descriptions are different from one another, and none of them is a sentence copied from its page.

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

## What a converter would have written

For each of the about 360 pages, we took what a simple converter would put in `description`: the first sentence of prose in the page as it was before the move, skipping headings, lists, tables and code.

| Pages | What the first sentence was |
|---|---|
| 179 of 182 decision records (98%) | the status line, such as "Accepted" with a date |
| 38 procedure pages | the same boilerplate sentence, saying the page is a section of a larger guide |
| 217 of about 360 (61%) | either a status line or a sentence shared with another page |

A converter that knows to skip the status section does better. The 38 identical sentences remain, and a few pages start with a pointer to another page. For the decision records, the first sentence after the status is then the background, what was going wrong. The description a reader needs says what was decided. In the five records we compared by hand, the first sentence gave the background and the description we wrote gave the decision.

We also gave an LLM reader an index of 90 of these pages and 15 questions, each written from a page's body as a problem someone might bring. It answered each question with one page. Three versions of the index differed only in the description: the one we wrote, the first sentence after the status, or a sentence made from the file name. Each version ran three times:

| Index line | Written after reading | First sentence | From the file name |
|---|---|---|---|
| Title, path and description | 45/45 | 45/45 | 45/45 |
| Path and description, no title | 45/45 | 42/45 (93%) | 41/45 (91%) |

With titles, the reader found every page whatever the description said: our titles were written by hand and carried the lookup. Without titles, the converter sentences lost a few answers. The first-sentence index missed the same question all three times. That page is a decision to isolate a machine kept at someone else's home, and its first sentence says only why the machine was placed there. The test is small, the questions were written by someone who had seen the descriptions, and the reader was a model, so the numbers show a direction, not a size.

## What it costs, and when not to do it

It is slower. Every page has to be opened and understood before it can join the bundle, and a large migration takes as long as reading every page. We did not time it.

We have not had this case, but the same reasoning lets you relax the rule when the source already holds a summary that someone wrote and reviewed, for example a schema whose columns carry curated comments. Copying that text is reading in the sense that matters here: a person stood behind each sentence. What the rule excludes is a sentence nobody checked.

## How we know

The rule itself is reasoned. We set it before migrating, based on what the specification uses `description` for (OKF v0.3 §4.1, §8, §8.1).

These parts we measured afterwards. From the history of the move, we counted the descriptions we wrote and compared them with the first prose sentence of each page as it was before the move, for about 360 pages, with two converters: one that takes the first sentence as it is, and one that skips the status section; five records were compared by hand. The lookup test ran 18 times: three index versions, two layouts, three runs each, 15 questions each. A different set of pages, different titles or a human reader could change all of these numbers.

The central claim, that descriptions nobody read mislead readers enough to make an index untrustworthy, is still reasoned. When our titles were present, the converter descriptions did not mislead the reader in our test. We have no count of real readers sent to the wrong page. If you test this on your own pages, use an index whose titles are weak or generated too. Judge by how often the index sends a reader to the wrong page, not by how fluent the sentences look.
