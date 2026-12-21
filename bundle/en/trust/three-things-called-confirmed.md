---
type: Concept
title: "OKF confirmed: three different things get called \"confirmed\", so keep three records"
description: "What does \"confirmed\" mean on an OKF page? An owner saying \"this is what I wanted\", a person judging that a page is written right, and a passing test that backs it are three separate states. A page can have any one without the others, so give each its own field and never merge them into one \"confirmed\" flag."
tags: [trust, review, validation, verification]
x-okfbp-nav-title: "Three things called confirmed"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF confirmed: three different things get called "confirmed", so keep three records

When a page is called confirmed, ask who confirmed what. Three different statements hide behind the word, and each one can be true while the other two are false. Keep a separate record for each, and do not let one stand in for another.

This page describes a design we adopted for our traceability tool. We measured how often two of the states come apart in our bundles, and what one merged flag does to a reader (see "How we know").

## The three states

| State | Who says it | What it says | What it does not say |
|---|---|---|---|
| Validated | The owner of the need, or someone who heard it from them | "This is what I wanted." | That the page is written correctly, or that anything tests it |
| Reviewed | A person who read the page | "This is written right: complete, consistent, clear." | That the owner wants it, or that anything tests it |
| Verified | A test that ran and passed | "The behavior this page describes held when the test ran." | That anyone read the page, or that it is the right behavior |

Each pair can come apart. A requirement can be reviewed carefully by a colleague and still describe something the owner never asked for. An owner can approve a rough draft that a reviewer would send back. A page can sit under a green test suite and be wrong about what the owner needs, because the test checks the page as written.

## What the specification covers

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines a `verified` list of `{ by, at }` events, and computes a trust tier from the current events only: unverified, machine-confirmed, or human-reviewed (OKF v0.3 §5.2, §5.3). That is the second row of the table, plus a machine-written version of it. It has no field for the owner's approval and none for a passing test. The specification calls the tiers advisory signals, not access control (OKF v0.3 §5.3).

So the other two states are yours to add as extension keys.

## What we did

Our tool keeps the three states in three places.

- **Reviewed** is the specification's `verified` list. A review counts toward the trust tier and lapses when the page changes meaningfully.
- **Verified by a test** is not stored on the page. The tool works it out from the latest result of the test designs that point at the page.
- **Validated** is an extension key, written only when an owner said it:

```yaml
x-acme-validated:
  - by: "human:alex"
    for: "SH-0002"          # the owner who said it
    at: "<date-time>"
    seen: "<fingerprint of the text the owner was shown>"
```

The command that writes it accepts only a `human:` actor. It refuses a page that names no owner, and it refuses a person who is not that page's owner. The record points at the exact text shown. When the page is rewritten, the fingerprint no longer matches and the validation counts as lapsed, so the owner is asked again. The tool shows validated, not yet validated and lapsed pages as counts of their own, apart from the review counts.

The rule we follow when writing: record the validation only when the owner, or someone who heard it from them, named that page and said so. A reviewer's approval, however careful, is not a validation.

## What it costs, and when not to do it

- **A link to an owner on every need.** The tool can only tell whose approval counts when each need page links to the person who asked for it. That is one more relation to write and keep.
- **Another question to ask.** Validation needs the owner to look at the text. For a small team where the owner is also the reviewer, the second record adds nothing; keep the review and skip the rest.
- **Three states are three things to explain.** A reader who sees "reviewed" will assume "wanted". Say in your bundle's introduction what each field means.

## How we know

Measured, in two ways. The definitions come from the specification's trust tiers and from how our tool treats owners, reviews and test results.

**The states come apart in practice.** We read the review state and the test state of every need and requirement in 19 of our bundles, about 320 pages, once. One large bundle keeps its configuration elsewhere and was not included.

| | Backed by a passing test | Not backed by one |
|---|---|---|
| Reviewed by a person | 13 | 19 |
| Not reviewed | 29 | 256 |

48 pages had one of the two states without the other, against 13 that had both. They sit in 6 bundles. No page carried a validation, so the owner's approval could not be counted.

**A merged flag is read as the owner's approval.** We gave an LLM agent 8 requirement pages, one for each combination of the three states, and asked about each state: yes, no or unknown. We ran it 4 times with the three records kept apart and 4 times with one `confirmed: true` or `false` flag. With separate records, 88 of 96 answers matched the records. All 8 misses came from one run: 7 said "unknown" where the record said no, and 1 claimed a passing test where there was none. With the flag, the agent answered "yes, the owner wanted it" on 31 of 32 pages, and "unknown" for review and tests on 63 of 64. It said the owner wanted it even for the page whose flag was `false`, in 3 of 4 runs. A reader took the one word to mean the state you could not see. That was one model at low effort, with short synthetic pages.

In our bundles, 13 need pages link to an owner, 5 in one bundle and 8 in another. None carries a validation. So we have no case where keeping the states apart caught a mistake in real use, and we cannot say it reduces rework. We counted the links and the validation records with one search over the frontmatter of those bundles. Your numbers may differ.

See also [A team actor is never a human review](team-is-not-human.md) for who may sign a review, and [What human confirmation means](../people/what-human-confirmation-means.md) for when a person's name goes on one.
