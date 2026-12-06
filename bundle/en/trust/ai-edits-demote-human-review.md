---
type: Practice
title: When an agent rewrites a page, the human review becomes history
description: Under OKF v0.3, a review older than the last meaningful change no longer counts, so every agent rewrite drops a page back to unverified. We kept that rule, made every agent list the reviews it dropped, and narrowed human review to requirements after 9 of about 300 documents were left with a current review.
tags: [trust, review, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# When an agent rewrites a page, the human review becomes history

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

**Human review covers the intent layer only.** We stopped asking a person to review every document. Our project configuration names the document types that need human review, and new bundles on the lighter starting profiles name needs and requirements only. Designs, test designs and the rest are labeled as judged by agents only. They are protected by fingerprints, link re-checks and tests instead. The status screen counts reviews only inside that range and shows other documents as "outside human review", not "unreviewed". We did not add a trust tier: outside the range, a page without a human review is still unverified by the specification's rules.

**Meaning-preserving edits keep the review.** A typo, a formatting fix, a repaired link or a term swapped for its glossary equivalent is recorded with a trivial stamp that leaves `generated.at` alone, as the specification allows (OKF v0.3 §5.2). The tool's diff report lists every document whose content changed while its review was kept, so a reviewer can check the "only a typo" claim. Misusing this is its own trap; see [A trivial stamp on a real change hides it from everything downstream](trivial-stamps-hide-real-changes.md).

## What it costs, and when not to do it

- People re-review pages they approved before, each time an agent changes their meaning. Narrowing the range is what keeps that load small enough to keep up with.
- Outside the range, no person has read the page. If your designs need a human sign-off, for example for regulatory reasons, you cannot narrow the range, and you need more reviewers instead.
- If people write most of your pages and agents rarely edit them, the rule seldom fires, and the report and the range are more process than you need.

## How we know

Experienced. The rule is the specification's (OKF v0.3 §5.3, §13.1). The 9 of about 300 figure is one observation of one bundle, and it is what made us narrow the range. The report and the "nobody records a review for someone else" rule are decisions we have followed since; we have not measured how often reviews are dropped.
