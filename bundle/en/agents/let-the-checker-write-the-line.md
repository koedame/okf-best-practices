---
type: Practice
title: Let the checker print the exact line to add
description: Agents writing OKF pages forgot index lines, used type names outside our vocabulary and wrote relative paths from the wrong base. Our checker prints the missing line itself, so the fix is a copy rather than a judgement.
tags: [agents, checks, index]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Let the checker print the exact line to add

When an agent gets the shape of an OKF page wrong, the most reliable fix is a checker that prints the corrected line. A written rule is not always read when it matters. Checker output is in front of the agent at the moment of the mistake.

## What happened

Agents write many of our pages. The mistakes they made with the OKF shape were small and repeated:

- **A missing index line.** The page was written, but no `index.md` listed it, so nothing led to it.
- **A type name outside our vocabulary.** The specification accepts any `type` value (OKF v0.3 §4.1). We keep a short fixed list, and agents wrote values outside it.
- **A relative path from the wrong base.** A path field written from the bundle root instead of from the page's own directory.

The third one is easy to get wrong. A path that does not start with `/` resolves from the directory of the file that contains it, and a path that starts with `/` resolves from the bundle root (OKF v0.3 §6). Under v0.2 a bare path in a path field was read from the bundle root, so older examples teach the wrong habit (OKF v0.3 §13.1).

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

The short reference page that tells writers how to satisfy these checks is a table with the same content as the checker's messages, so the two cannot teach different things.

## What it cost, and when it does not help

The checker has to know enough to write the line. Printing an index line requires `title` and `description` on every page, and this works only because we require both (see [Require three keys](../frontmatter/require-three-keys.md)).

It helps only where the fix is mechanical. A checker can print the index line, but it cannot write a good `description`; that still takes someone reading the page (see [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md)). Do not let a printed fix stand in for a decision. If the right answer depends on what the page means, the checker should say what is wrong and stop there.

The same idea covers the index check as a whole; see [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md).

## How we know

This is `experienced`. The mistakes happened while agents wrote pages, and we built the printed fixes in response. We did not count the mistakes before and after, so we cannot say by how much the printed lines reduced them.
