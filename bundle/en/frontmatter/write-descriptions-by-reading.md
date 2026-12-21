---
type: Practice
title: "OKF description key: write each description after reading the page"
description: "How to write the OKF description key: do not fill descriptions in bulk from text nobody read. A description is what an index reader uses to decide whether to open a page, so a wrong one sends them to the wrong place; we wrote about 360 of them one page at a time. Taking each page's first sentence instead would have described 179 of our 182 decision records with their status line."
tags: [frontmatter, description, migration]
x-okfbp-nav-title: "Write descriptions by reading"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF description key: write each description after reading the page

A `description` is a promise about what a page contains. We decided not to generate descriptions in bulk, and wrote each one after reading the page it describes. This is a rule we set before migrating. We later measured what it prevents. In an index of 17 project bundles whose titles are code names, an LLM reader chose the right bundle for 89% of questions when the descriptions had been written by reading. When 12 of them carried the same template sentence, it chose right for 71%, about as often as with no descriptions at all (65%).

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

## What happened in bundles where descriptions were filled in bulk

The rule held in the bundle described above. It did not hold in about 20 bundles we keep for separate projects, most of which a script created in one pass. Counted afterwards:

| Where | What was filled mechanically | What it says |
|---|---|---|
| Root index of 16 of 21 bundles | The same default sentence from the tool's template | That the bundle holds requirements, designs and test designs with trace links. Several of these bundles hold none of those, and their documents are written in another language. |
| 25 notes in six small bundles, extracted from task records | One fill-in-the-blanks sentence | Which task records the items came from and that nobody reviewed them. The title was "Task records:" and a topic. |
| About 640 requirements in one bundle, moved in from tables | One sentence pattern | Which table row the requirement came from and the date of the move. Nothing about the requirement. |

The root description is the sentence an agent reads to choose between bundles (OKF v0.3 §8.1). With 16 bundles sharing it, only their titles tell them apart.

## What the template sentence did to a reader

Later, all 16 template sentences were rewritten in one change, each after reading the bundle. That gave us the same bundles and the same titles with two kinds of description: filled in bulk, and written by reading. The titles are project code names, so they say little about what a bundle holds.

We built a root index of 17 of the bundles and left 4 out. In the bulk version, 12 of the 17 lines carried the template sentence. Another writer, who saw neither index, read two documents from each rewritten bundle and wrote one question per document, as a problem someone might bring: 32 questions. Questions from the 4 bundles left out had no right answer in the index. An LLM reader got one index and the questions, and named one bundle per question or said there was none. Each version ran three times.

| Index line | Right bundle (72 answers) | Sent to another bundle | Said "none" when the bundle was left out (24 answers) |
|---|---|---|---|
| Title and description written by reading | 64 (89%) | 8 (11%) | 7 |
| Title and description filled in bulk | 51 (71%) | 17 (24%) | 2 |
| Title only | 47 (65%) | 25 (35%) | 0 |

The descriptions written by reading found the right bundle more often than the template (p = 0.01, Fisher's exact test). Question by question, they did better on 7 questions and worse on none. The template did no better than having no description at all. The reader sent most of its misses to the few bundles whose lines did say something specific. The difference in wrong-bundle answers points the same way, but at this size it could be chance (p = 0.08).

The same bulk move also generated titles. Each title was the start of the requirement's text, cut off at a fixed length. About 200 ended mid-sentence with "…", and in 5 the cut fell inside a Markdown link. Our tool reuses a title as the link text in the index and in generated sections of other documents, so those links nested and broke. Five lines in the requirements index were left in a form that does not read as a link to the page, and the checker reported 8 broken links in the generated sections. It does not check index lines, so the index lines went unreported. At the time we counted, they were not fixed.

That move had a reason to be done in bulk: the documents had to leave another repository on the same day. Its script checked that every line of the source tables landed in exactly one document, and copied the other documents, about 200, byte for byte. Nothing in the body was lost, as far as that check reaches. What went wrong was what the move created, not what it copied: descriptions, titles and about 840 relative links that broke when paths changed. The links were repaired five days later in one commit across about 500 documents.

A description can also go stale in the other direction. When we retired a wiki that held copies of some pages, a bulk edit rewrote those pages' descriptions to say the wiki was disabled and the bundle was the only copy. One page's body still told the reader to upload a new diagram to the wiki, with the command to do it. The description and the body now say opposite things. See [frontmatter-only commits hide stale pages](frontmatter-only-commits-hide-stale-pages.md).

## What it costs, and when not to do it

It is slower. Every page has to be opened and understood before it can join the bundle, and a large migration takes as long as reading every page. We did not time it.

We have not had this case, but the same reasoning lets you relax the rule when the source already holds a summary that someone wrote and reviewed, for example a schema whose columns carry curated comments. Copying that text is reading in the sense that matters here: a person stood behind each sentence. What the rule excludes is a sentence nobody checked.

## How we know

This is measured, in the form described above. We set the rule before migrating, based on what the specification uses `description` for (OKF v0.3 §4.1, §8, §8.1). We measured its central claim afterwards, with the project bundles' root index.

These parts we measured afterwards. From the history of the move, we counted the descriptions we wrote. For about 360 pages we compared them with the first prose sentence of each page as it was before the move, using two converters: one that takes the first sentence as it is, and one that skips the status section. Five records were compared by hand. The lookup test ran 18 times: three index versions, two layouts, three runs each, 15 questions each. A different set of pages, different titles or a human reader could change all of these numbers.

The central claim, that descriptions nobody read keep readers from the right page, we tested where titles are weak: the root index of 17 project bundles, before and after the template sentences were rewritten. We wrote down before the runs what result would count against the claim: a gain under 10 points, or p of 0.05 or more. The gain was 18 points, with p = 0.01. One LLM model was the reader, with 32 questions and three runs per index version. The questions came from a writer who had not seen either index, and we checked them by script for project names. All answers were scored by exact match. The bulk version is the extreme case, one sentence repeated, and a human reader or another model could do differently.

When our titles were present, the converter descriptions did not mislead the reader in the first test. So the rule matters most where titles do not say what a page holds. We have no count of real readers sent to the wrong page. If you test this on your own pages, judge by how often the index sends a reader to the wrong page, not by how fluent the sentences look.

For the project bundles, we counted at one point in time: root index descriptions across all 21 bundles, compared as text; descriptions in one bundle that match the move's sentence pattern; titles that end in "…"; and the checker's broken-link findings. We confirmed with a CommonMark parser that one of the 5 index lines fails as a link; the other four have the same shape and were not parsed. We did not count readers misled by any of these.
