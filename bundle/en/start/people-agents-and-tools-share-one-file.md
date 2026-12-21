---
type: Overview
title: "OKF checker and LLM agent: in one test bundle, together they found about 19 of 20 planted defects, the checker alone 10 and the agent alone about 18"
description: "How do people, LLM agents and tools share one OKF file? Tools get the checks with one right answer, agents the reading and drafting, and people the decisions and reviews, all on the same Markdown file with YAML frontmatter. In an invented bundle of about 140 files with 10 structural and 10 content defects, a checker found the 10 structural ones and nothing else. An agent alone found about 18, missing pages no index listed, and about 19 with the checker's output. People's share was not measured."
tags: [people, agents, checks, design]
x-okfbp-nav-title: "People, agents, tools, one file"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker and LLM agent: in one test bundle, together they found about 19 of 20 planted defects, the checker alone 10 and the agent alone about 18

Three kinds of reader work on a bundle: people, LLM agents, and tools, by which we mean programs that give the same result for the same input, such as a checker, a content hash, link resolution and CI. The practices in this guide were designed so that each gets the work it does reliably and none is handed the work it does badly.

The title is measured, on one invented bundle with planted defects. The split itself, and the share given to people, is the design idea behind the other pages, not a measurement. Each row of the table below links to pages that report what happened, and each of those pages states its own evidence level.

## One file that all three can read

An OKF concept is one Markdown file that opens with YAML frontmatter ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Each reader uses a different part of it:

```text
---                                          ┐
type: Playbook                               │ tools parse and check
title: Rotate signing keys                   │ this block
description: Replace the signing key and …   ┘ agents read this line in the index
---

# Rotate signing keys                        ┐ people read
Before you start, check that …               ┘ the body
```

- **Tools read the frontmatter.** It is a YAML mapping between exact `---` lines (OKF v0.3 §4), and paths resolve by fixed rules (OKF v0.3 §6), so a program can say exactly which key is missing and which link does not resolve.
- **Agents read the index first.** Each index line should carry the concept's `description` (OKF v0.3 §8), so an agent can choose the pages it needs before it opens any of them.
- **People read the body.** It is CommonMark with GitHub Flavored Markdown tables and footnotes (OKF v0.3 §4.2).

Because the three read one file, there is no second copy to keep in step. Where we did need a copy, for a wiki, we generated it from the bundle with the frontmatter removed. See [OKF and a wiki](../compare/okf-and-a-wiki.md).

![One OKF file with three readers: tools check the frontmatter, LLM agents choose pages by the index line and draft, and people read the body and decide.](people-agents-and-tools-share-one-file.svg)

## What each one is given, and what it is not

| Reader | Given | Not given | Where the guide covers it |
|---|---|---|---|
| Tools | Whether frontmatter parses and has the required keys and an allowed type; whether every page is reachable from an index, with the line to add; whether links resolve; whether a source file still matches the hash its page recorded. | Whether a description is accurate, or whether a flagged page really became wrong. Across all pages, about one staleness warning in ten pointed at a page that needed a fix. | [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md), [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md), [Trust fields where they pay](../trust/trust-fields-where-they-pay.md), [Low precision means no blocking](../staleness/low-precision-means-no-blocking.md) |
| LLM agents | Drafts, documents derived from existing code, fixes for drift, audits of what links mean, applying review comments. Descriptions written after reading the page. A weekly yes-or-no judgement on whether a flagged page became wrong, capped at 20 pages. | Recording a human review. Judging a change they made; a separate session judges and leaves its evidence. Confirming files they did not read. Deciding that a test passed: a pass judged only by an LLM is never counted. Stopping work: only what a machine can decide without judgment blocks. | [Never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md), [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md), [Descriptions make the index a lookup](../index-and-log/descriptions-make-the-index-a-lookup.md), [Visibility over enforcement](../people/visibility-over-enforcement.md) |
| People | Intent and priorities. The conventions: type vocabulary, required keys, actor names. Reviews of documents that state intent, such as requirements, recorded as `human:` only for a page that person checked. Decisions on the problems the tools show. | Rereading every page after every change. Other documents are judged by agents and protected by fingerprints, link re-checks and tests. | [What human confirmation means](../people/what-human-confirmation-means.md), [team: is not human](../trust/team-is-not-human.md), [AI edits demote human review](../trust/ai-edits-demote-human-review.md) |

The line between tools and the other two follows one rule: block when the check is right and the fix is mechanical, and show the problem when the check might be wrong or the fix needs a decision. Problems that are shown reach a person when a session ends and the next agent when it starts. See [Notify at the right moment](../agents/notify-at-the-right-moment.md).

## What happens when one of them does everything

**Tools alone.** A checker can print the missing index line, but it cannot write a good `description`; that takes reading the page. See [Let the checker write the line](../agents/let-the-checker-write-the-line.md). A staleness detector can flag every page whose dependency changed, but across all pages only about one flag in ten pointed at a page that needed a fix. Deciding which ones do takes reading.

**Agents alone.** Written rules did not stop agents from repeating small shape mistakes, such as a missing index line or a type outside the vocabulary. When a blocking check stood between an agent and the end of its session, it twice marked files as confirmed that it had not read. A human-reviewed tier that an agent can award itself is worth nothing, and readers trust it anyway. See [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

**People alone.** Had every staleness warning stopped a commit, someone would have read a page and decided about 88 times a week, mostly to conclude that nothing needed to change. In one bundle of about 300 documents that agents edit, 9 had a current human review, because each rewrite retires the earlier review (OKF v0.3 §5.3); we narrowed human review to the documents that state intent. A checklist is not read at the moment it matters either, so after three configuration mistakes in a row we added a test instead. See [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md).

## Two tests of tools and agents

We planted 10 defects in an invented bundle of 13 files: five with one right answer, such as a missing key or a link to a missing file, and five that need reading, such as a description that contradicts the body. A short checker found the five structural defects and none of the others, with the same output on both runs. An LLM agent asked to list every problem found all ten, in each of three runs. It also called two things defects that the specification allows, in every run without the checker's output, and its lists differed from run to run. So the split held on what each reader could find. At 13 files it did not show that agents miss structural defects; it showed that their output varies and includes false reports.

The small bundle was too easy for the agent, so we ran a larger one: 139 files, with 10 structural and 10 content defects planted and the key written first. The checker again found the 10 structural defects and nothing else. An LLM agent reading every file found 8 or 9 structural defects and about 9 of 10 content defects in each of 10 runs. In every run it missed a page that no index listed. Given the checker's output as well, it found all 10 structural defects in every run and about 9 content ones, about 19 of 20 in all.

So at this size the split showed in the results: the checker covered what the agent missed, and the agent covered what the checker cannot read. Neither reached 20 alone. Both tests are on [What a machine checks, what stays prose](what-a-machine-checks-and-what-stays-prose.md).

## How we know

Measured, for the claim in the title. We used one invented bundle of 139 files with 20 planted defects. The checker ran twice, and one LLM agent ran 10 times alone and 10 times with the checker's output, at a low reasoning setting, with every file pasted into its prompt and no tools. A script scored each answer against a key written before the runs.

What remains is not measured. People were not part of either test, so their share of the work, and the split as a whole, are the design idea we chose, reasoned from the linked pages. We have not compared this split with another one on the same documents. The facts in the table and in the section on one reader doing everything come from the linked pages, which report them as measured or experienced.
