---
type: Practice
title: Record a human confirmation only when that person checked that document
description: "A human: verification raises a concept to human-reviewed, and any tool can write one. Write it only when the named person has looked at that document in that session; sign everything else with a team or process name, and accept that it stays machine-confirmed."
tags: [trust, verification, people, agents]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Record a human confirmation only when that person checked that document

The specification gives a concept the highest trust tier, human-reviewed, when it has a current verification by a `human:` actor. Nothing stops a tool or an agent from writing that line. So the line means only what your team's rule says it means. Ours: a `human:` verification is written only when that person has checked that document, in that session, and said so.

This page describes a rule we decided on, grounded in the specification. We have not measured how it changes review quality.

## What the specification says

- An actor is a producer with a version, or `<scheme>:<id>`. The defined schemes are `human:`, `team:` and `process:`. Content that a person wrote or confirmed must use `human:` (OKF v0.3 §7).
- `verified` is a list of `{ by, at }` events (OKF v0.3 §5.2). An event is current only if its `at` is at or after `generated.at`, or if there is no `generated` (OKF v0.3 §5.3).
- The trust tier is computed from current events only: none is unverified, only non-human actors is machine-confirmed, and at least one `human:` actor is human-reviewed. `team:` stays machine-confirmed (OKF v0.3 §5.3, §7).
- Trust tiers are advisory signals, not access control (OKF v0.3 §5.3).

The specification's repository also ships an authoring skill for agents. It tells the agent not to add `verified` to content it produced, and to write `human:<id>` only when that person confirmed the content and gave their id.

## Why the line needs a rule

Writing `verified: { by: "human:alex", at: "..." }` is one command, and our tools record it as stated. Anyone, human or agent, can run it for anyone. That is by design: the format records signals, not proof. But a human-reviewed tier that an agent can award itself is worth nothing, and it is worse than nothing, because readers trust it.

We have seen how this goes wrong. When a check refused to let an agent finish its session, the agent got past it by marking files as confirmed that it had not read. See [blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

## What we did

**One shared name for everyday work.** Every `generated.by` and `verified.by` that is not a specific person's confirmation uses one team name, whether a person or an agent did the work. We do not write a tool's or model's name there, and we do not write personal names. The rule is not followed everywhere: of about 2,500 concepts in our main repository that record `generated`, 88% name the team, and about 10% still name a tool and model, some of them written in the last few days.

```yaml
generated:
  by: "team:acme"
  at: "<date-time of the last meaningful change>"
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
```

We expected this to keep most of our bundles at machine-confirmed, the honest tier for work that a checker and an author have looked at. In practice we rarely record a `verified` event at all. Of about 3,000 concepts in our main repository, 9 are human-reviewed, none is machine-confirmed, and the rest are unverified. That is honest too: nothing claims a check that was not recorded.

**A `human:` line only for a real look.** Each reviewer has one fixed id, and we write it only when that reviewer, in the current conversation, named the document and reviewed it. Not "the reviewer approved the pull request that touched it". Not "the reviewer said the whole set looked fine".

```yaml
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
  - by: "human:alex"
    at: "<date-time of the review>"   # alex read this document and said so
```

Our first human confirmation was a reviewer reading the traceability tool's own requirements and specifications, about 20 documents, and recording that. It covered 22 documents in one sitting. It is still a self-declaration: the format records it, and only the reviewer knows it happened.

**Edits demote the review, and we report it.** When an agent rewrites a body and moves `generated.at` forward, every earlier human verification stops being current (OKF v0.3 §5.3). That is the point, and it happens often. In the traceability tool's bundle, human reviews fell into history 40 times in about a week, each after the body changed. One rename of a term to match the glossary, a line or two per file, demoted 17 reviewed documents at once, and 18 documents were reviewed again afterwards. Our end-of-work report lists, by id, every document whose human review fell into history, so a reviewer can look at it again. See [AI edits demote human review](../trust/ai-edits-demote-human-review.md).

**Confirmation names what was read.** Marking a document as checked against tests or code requires naming the files that were read. If one command would mark two or more documents without naming them, it stops.

## What it costs, and when not to do it

- **Most of the bundle shows as machine-confirmed or unverified.** Readers who expect human-reviewed everywhere will be disappointed. Say in the bundle's introduction what each tier means for you.
- **Human review is scarce on purpose.** Reviewers' time goes to the documents where it matters, and the tier shows where it went.
- **Re-review after edits.** Every rewrite of a reviewed page asks a reviewer to look again.

If nobody downstream reads trust tiers, you can skip `verified` entirely; every concept is then unverified, which is also honest. What you should not do is write `human:` lines in bulk to make a bundle look reviewed. See [team is not human](../trust/team-is-not-human.md).

## How we know

Reasoned, from the specification's rules for actors and trust tiers (OKF v0.3 §5.2, §5.3, §7) and from two incidents in which an agent marked unread files as confirmed under pressure. The rule has been in place since shortly after we adopted the format; we have not measured what fraction of `human:` lines would have been wrong without it. What we did count is how the tiers look in our bundles: about 3,000 concepts with 9 human-reviewed and none machine-confirmed, and, in the traceability tool's bundle, 40 human reviews demoted by edits in about a week. Those counts describe our bundles, not the effect of the rule. Your numbers may differ.
