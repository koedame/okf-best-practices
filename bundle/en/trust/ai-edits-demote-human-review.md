---
type: Practice
title: "OKF human review: when an agent rewrites a page, the human review becomes history"
description: "What happens to an OKF human review when an LLM agent rewrites the page? Under OKF v0.3, a review older than the last meaningful change no longer counts, so every agent rewrite drops a page back to unverified. We kept that rule, made every agent list the reviews it dropped, and narrowed human review to needs and requirements. But in the bundles of about 20 other projects there was no review to drop. In three bundles that use the narrower range, none of the 18 to 22 needs and requirements in each was reviewed."
tags: [trust, review, agents]
x-okfbp-nav-title: "AI edits demote human review"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF human review: when an agent rewrites a page, the human review becomes history

A human review covers the text the person read. When an agent changes the meaning of that text, the review no longer applies, and OKF v0.3 says so: the page drops back to unverified. Do not work around this. Build your process on it.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `generated.at` as the last meaningful change to the content; whitespace, formatting and link repairs do not update it (OKF v0.3 §5.2). A `verified` event counts only if its `at` is not earlier than `generated.at`, and the trust tier is computed from those current events alone (OKF v0.3 §5.3). This is one of the two breaking changes from v0.2 to v0.3: a page can now fall from human-reviewed (OKF v0.3 §13.1).

```yaml
# A reviewer read the page at t2, after it was written at t1.
generated: { by: "team:acme", at: "<t1>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # current: human-reviewed
```

```yaml
# An agent changed the meaning at t3 and recorded it.
generated: { by: "team:acme", at: "<t3>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # t2 is earlier than t3: history, not current
# tier: unverified
```

The `verified` entry is still there. It is history. Nothing deletes it, and nothing counts it.

## What happened

Our traceability documents (needs, requirements, designs, test designs) are mostly drafted and updated by coding agents. Our tool records each meaningful edit with a stamp command that moves `generated.at` and the page's fingerprint forward. It computes the trust tier from the rules above and does not store it.

Every agent edit therefore cleared the human review of the page it touched. In one bundle of about 300 documents, 9 had a current human review. The status screen reported about 290 documents as unreviewed. That number was true and useless: it did not tell anyone where to start, and it would never go down while agents kept editing.

Later we replayed the version history of the tool's own documents to count this. Over about two weeks, 36 documents had a current human review at some point. Reviews fell to history 40 times, on 27 of those documents. A person reviewed again 20 times, all on one day. A single rewording pass, which replaced terms with their glossary names, dropped 17 reviews in one commit, and 2 more fell the same day. The 21 drops after that day have not been reviewed again. Today about 650 documents carry 15 current human reviews.

### Most bundles had no review to demote

Everything above happened where people review. When we later counted the traceability bundles of about 20 other projects, the picture was different: not one document in any of them carried a human review. That held at every size, from twelve small bundles of 4 to 11 documents each, through bundles of about 210 documents (0 of about 210 reviewed), to the largest, with about 1,400 documents (0 of about 1,400). In the bundles whose history we searched, no commit had ever added a `verified` line, so no review had been given and then lost.

Narrowing the range did not change that. Three bundles that limit human review to needs and requirements had 0 of 22, 0 of 20 and 0 of 18 of those documents reviewed. In one of them, a single need had waited 12 days for its review, and 36 documents downstream of it were waiting too. Even where people did physical work on a device, an agent judged the result; see [Record who set up, ran and judged each test on a physical device](record-who-judged-a-physical-test.md).

People did make decisions in those bundles. They made them by answering open questions, not by reviewing documents; see [People judged through decisions on open questions, not through reviews](../people/judgment-entered-through-decisions.md). Among the bundles we counted, the tool's own documents were the only place where reviews were recorded, demoted and recorded again, so the replay above describes that one bundle.

There was also a quieter risk. The tool's human verify command records whatever actor it is given, and anyone can run it. Nothing in the tool stops an agent from writing `human:docs-lead` itself to make a page look reviewed again.

## What we did

![Only a new human review restores human-reviewed; meaning-preserving edits do not remove it.](ai-edits-demote-human-review.svg)

**We kept the rule.** Our tool's guidance says it plainly: losing the review after a rewrite is not a defect, it is the center of the design. A review that carried over a change of meaning would claim a person approved text they never saw.

**Every agent reports the reviews it dropped.** The end-of-work report must list, by ID, each document whose human review fell to history, and ask for a new review:

```text
Reviews dropped by this change (please review again):
- REQ-0014 Retry limits per job type
- REQ-0021 Alert when the queue is older than one hour
```

**No one records a review for someone else.** `human:<id>` is written only when that person reviewed that page, named it, and said so. Agents never write it. The one who implemented something also does not judge it: an agent that checks an agent's work does so in a separate session and keeps the evidence.

**Human review covers the intent layer only.** We stopped asking a person to review every document. Our project configuration names the document types that need human review, and new bundles on the lighter starting profiles name needs and requirements only. Designs, test designs and the rest are labeled as judged by agents only. They are protected by fingerprints, link re-checks and tests instead. The status screen counts reviews only inside that range and shows other documents as "outside human review", not "unreviewed". Narrowing makes the load smaller. It does not make anyone review: in the bundles described above, the narrower range stayed at zero. We did not add a trust tier: outside the range, a page without a human review is still unverified by the specification's rules.

**Meaning-preserving edits keep the review.** A typo, a formatting fix, a repaired link or a term swapped for its glossary equivalent is recorded with a trivial stamp that leaves `generated.at` alone, as the specification allows (OKF v0.3 §5.2). The tool's diff report lists every document whose content changed while its review was kept, so a reviewer can check the "only a typo" claim. Misusing this is its own trap; see [A trivial stamp on a real change hides it from the trust tier and the standing check](trivial-stamps-hide-real-changes.md).

## What it costs, and when not to do it

- People re-review pages they approved before, each time an agent changes their meaning. Narrowing the range is what keeps that load small enough to keep up with.
- Outside the range, no person has read the page. If your designs need a human sign-off, for example for regulatory reasons, you cannot narrow the range, and you need more reviewers instead.
- If people write most of your pages and agents rarely edit them, the rule seldom fires, and the report and the range are more process than you need.
- If nobody in your project reviews documents at all, this practice has nothing to work on. Decide first where human judgment will enter. In most of the bundles we counted it entered through decisions on open questions.

## How we know

Measured. The rule is the specification's (OKF v0.3 §5.3, §13.1). The 9 of about 300 figure is one observation of one bundle, made before we measured, and it is what made us narrow the range.

The counts in "What happened" come from one replay of the full version history of the tool's own documents, about two weeks long. For every saved version of each document that ever carried a `human:` event, we checked whether the review was current (its `at` not earlier than `generated.at`) or history. A drop is a version where it went from current to history, and a restore is the reverse. The replay gives the same result each time it runs on the same history. Version control does not record whether a person or an agent wrote each commit, so we cannot split the drops between them, although agents do most of the editing in that repository. We also did not judge how many of the drops were real changes of meaning. The figures depend on how fast a project edits and how often its people review, and will be different elsewhere.

The report and the "nobody records a review for someone else" rule are decisions we have followed since. We have not measured their effect.

The counts from the other bundles come from reading the frontmatter of every document in each bundle once, one to two weeks after most of them were created, and from searching the version history of several of them for any added `verified` line. We counted recorded reviews only. A person may have read documents without recording it, and we cannot see that. Most of those bundles were less than two weeks old, so they say little about what happens once a project has run for months.
