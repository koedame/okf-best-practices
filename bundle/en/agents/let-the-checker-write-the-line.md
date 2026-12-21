---
type: Practice
title: "OKF checker output: an LLM agent fixed 60 reported problems from their names alone in 8 of 8 runs, so printing the exact line added nothing in this setup"
description: "Whether an OKF checker should print the exact line an LLM agent must write. During a migration, agents wrote 10 of 11 superseded_by paths from the wrong base, and none of 16 after our checker printed the line. In a test where an agent fixed 60 reported problems in one pass, names alone left none in 8 of 8 runs, the same as the printed lines. We still print the line, from experience."
tags: [agents, checks, index]
x-okfbp-nav-title: "Checker prints the line to add"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker output: an LLM agent fixed 60 reported problems from their names alone in 8 of 8 runs, so printing the exact line added nothing in this setup

When an agent gets the shape of an OKF page wrong, we have the checker print the corrected line. A written rule is not always read when it matters. Checker output is in front of the agent at the moment of the mistake.

**What we measured is narrow, and it did not show the benefit:** one agent model fixing problems that a checker had reported, in synthetic bundles, 8 runs per setup. Given only the names of the problems, it fixed all of them, so the printed line had nothing left to improve. The case for printing the line rests on what happened during our migration, described below, and on reasoning.

## What happened

Agents write many of our pages. The mistakes they made with the OKF shape were small and repeated:

- **A missing index line.** The page was written, but no `index.md` listed it, so nothing led to it.
- **A type name outside our vocabulary.** The specification accepts any `type` value (OKF v0.3 §4.1). We keep a short fixed list, and agents wrote values outside it.
- **A relative path from the wrong base.** A path field written from the bundle root instead of from the page's own directory.

The third one is easy to get wrong. A path that does not start with `/` resolves from the directory of the file that contains it, and a path that starts with `/` resolves from the bundle root (OKF v0.3 §6). Under v0.2 a bare path in a path field was read from the bundle root, so older examples teach the wrong habit (OKF v0.3 §13.1). Before our checker printed the corrected path, 10 of the 11 `superseded_by` values in our decision records were written from the wrong base, by four separate pieces of work. After it did, none of the 16 values were.

Written rules alone did not prevent these: an agent does not read every rule in every situation.

## What we did

We made each check print what to write, not only what is wrong.

For a page that no index lists, the checker walks up from the page toward the bundle root, takes the first `index.md` it finds, and prints the line to add in the index format (OKF v0.3 §8), built from the page's own `title` and `description`:

```text
unreachable: guides/rotate-keys.md is not listed in any index.
  add this line to guides/index.md:
  * [Rotate signing keys](rotate-keys.md) - Replace the signing key and revoke the old one without downtime.
```

For a `superseded_by` written from the wrong base, it prints the path as it should be written from the page's directory (`superseded_by` is a path field, OKF v0.3 §6.2):

```text
superseded_by: decisions/0042-queue.md points to "decisions/0057-queue.md",
  which resolves to decisions/decisions/0057-queue.md (not found).
  write: superseded_by: 0057-queue.md
```

For a type outside the vocabulary, it fails and lists the allowed values, along with where to add a new one if the new type is intended.

The short reference page that tells writers how to satisfy these checks is a table with the same content as the checker's messages. We keep the two in step by hand: a note next to the type list says to change the table in the same commit. Nothing checks that they match, so they can drift apart.

## What it cost, and when it does not help

The checker has to know enough to write the line. Printing an index line requires `title` and `description` on every page, and this works only because we require both (see [Require three keys](../frontmatter/require-three-keys.md)).

It helps only where the fix is mechanical. A checker can print the index line, but it cannot write a good `description`; that still takes someone reading the page (see [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md)). Do not let a printed fix stand in for a decision. If the right answer depends on what the page means, the checker should say what is wrong and stop there.

The same idea covers the index check as a whole; see [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md).

## What a test showed

We first tried to make agents write the mistakes. An agent added a decision that replaces an older one, and a how-to page, to a small bundle that held an old example written from the wrong base. Six setups ran five times each, with or without the rules file named in the task, and with no checker, a checker that names the problem, or one that prints the line. In all 30 runs, no index line was missing, no type was outside the vocabulary, and no path was written from the wrong base. The agents copied the shape of the pages next to theirs.

So we tested the step after the mistake. An agent got a migrated bundle and the checker's report, and had to fix everything in one pass, without running the checker again. We made the task harder three times while the report gave only names, three runs at each step, until it held about 100 pages in folders four levels deep. It had 60 problems: 20 pages missing from an index, 20 types outside the vocabulary, and 20 `superseded_by` paths broken in four different ways. Even then, the names alone left no problem behind. The main test then ran eight times per report:

| Checker report | Problems left (of 480) | Runs with any left | Tool calls per run, average |
|---|---|---|---|
| Names the problem | 0 | 0 of 8 | 3.6 |
| Prints the line or value to write | 0 | 0 of 8 | 3.0 |

In most runs the agent worked out the rule behind each kind of problem and wrote a short script that fixed them all, in about 20 seconds. In this setup a named problem was enough. Our own mistakes happened in a different place: while agents moved old records into the new shape, with old examples nearby and no checker run in between.

## How we know

Measured, for the claim in the title: 16 runs, eight per report, scored by a script against a key written before the runs, after nine runs to set the difficulty that we did not count. The advice to print the line is still experience. The mistakes happened while agents wrote pages, and we built the printed fixes in response. One mistake could be counted before and after: `superseded_by` written from the wrong base went from 10 of 11 values to none of 16. The 10 came from four pieces of work during one migration, and only one value was written by hand afterwards, so this shows the mistake stopped, not by how much the printed line reduced it. The index check printed its line from the first day, so there is no earlier period to compare. Since then, 4 pages have reached the main branch without an index line in a bundle that had an index, and 3 of them were fixed within a minute. Type names outside the vocabulary never reached the main branch, so we cannot count them. In the two days of test logs we keep, 29 of the 30 failures the checker reported were fingerprint drift, and each message included the command to run. The tests used one agent model at a low reasoning setting, and a stronger or weaker agent may differ. Your numbers may differ.
