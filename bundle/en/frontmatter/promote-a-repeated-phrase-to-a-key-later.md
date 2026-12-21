---
type: Practice
title: "OKF custom keys: promote a repeated phrase to a key when a check will read it, and count kinds of keys, not a share"
description: "When to turn a phrase in the body into an OKF frontmatter key: write a fact in the body first, and add a key only when the same phrase recurs and a check will read it. In three bundles with about two weeks of history, the share of items a check reads stayed flat or fell, while the kinds of keys it reads grew by 3 to 10. Count the kinds, keep the reason in the body, and expect a batch step if you add structure to existing pages."
tags: [frontmatter, checks, history, migration]
x-okfbp-nav-title: "Promote a phrase later"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF custom keys: promote a repeated phrase to a key when a check will read it, and count kinds of keys, not a share

You do not have to decide every key on the first day. Write a fact in the body. When the same phrase recurs across pages and a check could read it, give it a frontmatter key and make the check read it. The range of what a program decides then grows one key at a time. We measured how far it grew in our own history: the share of items a check reads did not rise, and the kinds of keys it reads did.

## What we measured

We replayed the git history of three bundles built as OKF from the start, our whole documentation tree, and the code of our checking tool. For every day, or every month for the large tree, we read the bundle as it stood at the last commit of that period and split each document's items into three groups.

- **Read by a check (S):** frontmatter keys that start with the tool's prefix or that the specification defines (`type`, `title`, `description`, `status`, `generated`, `verified`, `sources`, `superseded_by`), plus the number of links.
- **Structure no check reads (F):** every other frontmatter key, such as a free `tags`.
- **Repeated body lines (B):** lines of the form `Label: value` whose label appears in 3 or more documents. These are the candidates for a key.

The share is D = S ÷ (S + F + B). We also counted the kinds of keys a check reads, meaning distinct key names.

| Bundle | Documents | Share D | Kinds of keys a check reads |
|---|---|---|---|
| Library design documents | 90 → 225 | 1.000 → 0.968 | 14 → 24 |
| Application design documents | 39 → 213 | 0.991 → 0.896 | 12 → 15 |
| Our design records | 247 → 375 | 0.918 → 0.919 | 15 → 24 |

The share did not rise. In the first two bundles it fell, because the number of documents grew 2.5 to 5.5 times and the repeated body lines grew faster than the keys (0 → 97 and 3 → 295 lines). It is also stuck near 1 from the start: every document carries an ID, a fingerprint and links, and those dominate the count. A share cannot show a boundary moving.

The kinds of keys moved. The tool's code named 8 keys at the start and 44 about two and a half weeks later, and its table of finding kinds grew from 43 to 113 in about 11 days. In one bundle, 8 new kinds of keys first appeared over 5 days, and in another 10 over 4 days. No day in these three bundles rewrote every document: a key appears in the documents that need it.

## What we did

1. **Write the first cases in the body, as a labeled line.** `Priority: must` can be counted. A paragraph with the same content cannot.
2. **Count the labels that recur.** A label that appears in 3 or more documents is a candidate. Skip code blocks and the sections a tool writes.
3. **Promote only when a check will read it.** Ask what a program will do with the key: compare it, follow it or count it. If the answer is nothing, it belongs in the body. See [what moves to frontmatter and what stays in the body](what-moves-to-frontmatter-and-what-stays-in-the-body.md).
4. **Promote the fact and keep the reason.** The one case we could confirm in the history is a key that marks a design as coarse on purpose. The body section "why this design is coarse" appears in the same 25 documents, one for one, and both first appeared on the same day. The reason stays in the body. The check reads only that the design is coarse.
5. **Teach the check in the same change.** A key that no check reads is decoration. Add the key, the check and the rule for old pages together, as in [Add the OKF keys on top of the frontmatter you already have](add-keys-without-breaking-existing-ones.md).
6. **Let the history date the promotion.** The first commit that contains a key name is when it was promoted. This command finds it:

```sh
git log -S'x-acme-coarse' --format=%ad --date=short -- bundle | tail -1
```

## Where to stop

**Do not aim for a higher share.** Making everything a key raises the share and removes the softness of the body. Measure where the boundary moved, not how far it is from 1.

Stop when a key meets any of these signs.

- No check reads it.
- Only a few pages fill it in. In our design records, 9 of about 670 requirements carry a quality scenario, though the key exists for all of them.
- It stands in for a reason or an exception. Those stay prose.
- Its values vary from page to page, so a program cannot compare them.

## How to measure the move in your own history

1. Pick a step: a day for a bundle with a few weeks of history, a month for one with years.
2. For each step, read the bundle at the last commit of the step. `git rev-list -1 --before=<date> <branch>` gives it.
3. Per document, count the three groups above. Count the kinds of keys a check reads.
4. Plot the kinds of keys and the first date of each key next to the share. A share that is flat while the kinds grow is a boundary that moved.
5. Look for steps. A day on which the number of documents with frontmatter jumps by hundreds is a batch conversion, not a gradual promotion.

## How this differs from the other pages

The page on [what moves to frontmatter and what stays in the body](what-moves-to-frontmatter-and-what-stays-in-the-body.md) describes a split at one moment: which values a tool compares and which a reader weighs. This page is about moving that split later and seeing it move in the history.

Structured data alone fixes the schema before the first document, so it checks more from the start and costs a schema first. [What a machine checks and what stays prose](../start/what-a-machine-checks-and-what-stays-prose.md) lays out the case for it. Starting from prose needs no schema, and a key can be added when a check needs it. The price is that old pages must be migrated. We did not build the same documents the other way, so we cannot say which costs less overall.

## What it costs, and when not to do it

- **Documents already written need migrating.** In our whole documentation tree, frontmatter went from none to about 850 files in 10 days, and two days took 241 and 353 files. Starting from prose does not mean the step is absent. It was absent only in bundles that began as OKF.
- **A promotion needs a check.** Without one it only adds lines. A frontmatter-only change also hides stale pages from a detector that dates a page by its last commit ([Frontmatter-only commits hide stale pages](frontmatter-only-commits-hide-stale-pages.md)).
- **A repeated line is a clue, not proof.** Matching keys with phrases also produced pairs that only co-occurred, so a person must read each one.
- **A small bundle may not need it.** If you have a handful of pages and a person reads them all, nothing needs to be checked by a program.

## How we know

Measured by one team on four sets of documents and one code base, each counted once. Do not read it as a law, and your numbers may differ. We have these limits.

- The history is short. Each bundle has about two weeks, from when it entered the repository we replayed, and only the whole tree has monthly points (10 of them).
- "A check reads this key" uses the names that the present code of our tool uses. We did not check what the tool read at the time.
- Repeated body lines count only the `Label: value` form, so B is a lower bound. A phrase inside a sentence is not counted.
- Only one promotion, the coarse key above, is confirmed in the history, with the key and the phrase both there. The other keys we could list, such as the closing day of an open question, are known from the tool's change notes. We did not check whether the same content was in the body before.
- We did not measure whether adding the keys made documents easier to keep right.
