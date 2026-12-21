---
type: Practice
title: "OKF terminology table: fix the words in one table, and let a test read the \"do not use\" column"
description: "How to keep one name per thing in an OKF bundle: our tool's manual keeps a table of 77 terms, 42 of them with words not to use, and a test reads that column. In a test, each of 5 words added to the column was caught in the tool's output with no change to the test; written only in the style guide, none was. Where one word means two things, give each meaning its own entry."
tags: [links, terminology, glossary, checks]
x-okfbp-nav-title: "One name per thing, in a table"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF terminology table: fix the words in one table, and let a test read the "do not use" column

Give every thing you name one word, and write the choice down in a table that records the word to use and the words not to use. Then let a test read the second column. A rule that lives only in a style guide depends on every writer remembering it. A rule that a test reads is enforced on every page and every message the moment you add it.

This page is measured. We added words to the column and to the style guide on a copy of the tool, then put each word into a message and counted what the test caught. The numbers are under "How we know".

## What happened

The manual of a traceability tool we wrote has a table of terms. It has 70 rows, and 39 of them name words not to use. We counted the rows when we wrote this page. Each row holds five things: what the term names, the word to use, its English name, the words not to use, and any identifier that must not change.

A test reads the "words not to use" column. It checks every sentence the tool prints against it. When we add a word to the column, we do not edit the test, and the word is enforced from then on. One case needs care: a correct name can contain an avoided word as part of it. Those names go in an exceptions table beneath the glossary, and the test skips them.

We have changed words this way several times. Once we replaced one term across about 240 files, and a follow-up change fixed about 20 more. Within a week, three small changes removed words the table had ruled out. In another bundle, eight everyday words such as session, link and channel were each used in several senses. We gave each sense its own glossary entry in one change, 22 entries in all. In our own bundle, two words of our vocabulary were used in two senses with nothing to tell them apart. One change added a context tag or a qualifying phrase in about 190 files.

## What we did

The table comes first, and the rule is that a name changes in the table before it changes anywhere else.

```markdown
| What it names | Use | English | Do not use | Identifier that stays |
|---|---|---|---|---|
| A person reads the content and records it | **review** (reviewed, not reviewed) | Review | check, approval | `verify`, `human-reviewed` |
| One hand-off from design to implementation | **release** | Release | drop, push | `release_id` |
```

The test is short.

```text
avoid = read_column("Do not use", glossary_table)
exceptions = read_table(exceptions_table)
for each sentence the tool can print, and each page in the bundle:
    for each word in avoid:
        if word in sentence and sentence not in exceptions:
            fail(sentence, word)
```

Three more habits make the table work.

- **Use one entry per meaning.** When the same word means two things, write one glossary page for each meaning and tag it with its context. A page that uses the word without saying which meaning is then flagged as ambiguous.
- **Treat a split English name as a signal.** If one term keeps getting two different English names, it holds two concepts. The manual's own example is one word that splits into "decision", "notification" and "effective change".
- **Check the code too.** The test also compares the names the code declares (classes, types, functions, methods) with the table's "name in code" column.

A replacement that follows the table and keeps the meaning counts as a trivial edit. It does not reset a page to unreviewed. If the replacement changes the meaning even slightly, it is a normal edit, and the page goes back for review.

## What it costs, and when not to do it

- **The table needs an owner.** Someone must keep the "do not use" column honest and accept that a rename starts with an edit to the table.
- **Renames touch many files.** Changing a term across 240 files makes a large diff. The edits are mechanical, but a reviewer still has to see them.
- **Substring matches need exceptions.** Expect a few correct names that contain an avoided word.
- **Skip it for a small, short-lived bundle.** If five people read the whole thing in an afternoon, a style note is enough.

## How we know

This is `measured` for the claim in the title: a word added to the column is caught without touching the test, and a word written only in prose is not. Before measuring, we wrote down what would count against it: any of the words not caught, a word flagged before it was used, or a change needed in the test.

We made a copy of the tool's repository and picked five made-up words that appeared nowhere in it. For each word, from a clean copy, we added it to the table's "do not use" column and ran the check the test runs. Then we put the word into one message the tool prints and ran the check again. We repeated this with the word written only as a sentence in the style guide, and not in the table.

| Where the word was written | Flagged before the message used it | Flagged after |
|---|---|---|
| The table's "do not use" column | 0 of 5 | 5 of 5 |
| A sentence in the style guide | 0 of 5 | 0 of 5 |

The test files were not changed in any run. We also added three common words that the tool already uses to the column, to see how far one added word reaches. They were flagged 71 to 192 times each, in 23 to 51 files. Every run ran once; the check reads files and gives the same result each time.

The rest is `experienced`. The table, the renames and the file counts are real, and we counted the table's rows and the files each change touched. The table has grown since: it now has 77 rows, 42 of them with words not to use. We did not measure whether the consistent words made readers less confused. We have no count of how many wrong words the test caught over time, because the tool does not record such a count. We did not count how often a split English name led us to separate two concepts, and we did not test the check of names in code.

For other ways to keep one fact in one place, see [Write a counted value once and point to it](write-a-value-once-and-point-to-it.md).
