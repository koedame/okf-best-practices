---
type: Practice
title: Record a human confirmation only when that person checked that document
description: "A human: verification raises a concept to human-reviewed, and any tool can write one. Write it only when the named person has looked at that document in that session; sign everything else with a non-human name, such as one team name or the tool and model that did the work, and accept that it stays machine-confirmed."
tags: [trust, verification, people, agents]
x-okfbp-nav-title: "What human confirmation means"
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

One project bundle went the other way, on purpose. For its first two days it signed with the team name; after that it signed each document with the name of the model that wrote it. Of its about 210 documents, 65% now name a model, 17% the team, 9% an independent reviewing agent, and 18 documents a person. When the owner left a decision on an open question to an agent, the decision was recorded under that model's name (13 of 38 questions). That bundle can tell, document by document, whether a person, which model, or a separate reviewer wrote it. One team name cannot. Both keep `human:` for people, and that is the part of the rule that matters: choose one convention per bundle and write it down.

We expected this to keep most of our bundles at machine-confirmed, the honest tier for work that a checker and an author have looked at. In practice we rarely record a `verified` event at all. Of about 3,100 concepts in our main repository, 9 are human-reviewed, none is machine-confirmed, and the rest are unverified. That is honest too: nothing claims a check that was not recorded.

**A `human:` line only for a real look.** Each reviewer has one fixed id, and we write it only when that reviewer, in the current conversation, named the document and reviewed it. Not "the reviewer approved the pull request that touched it". Not "the reviewer said the whole set looked fine".

```yaml
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
  - by: "human:alex"
    at: "<date-time of the review>"   # alex read this document and said so
```

**A person's decision, typed by an agent.** One case the rule does not settle. In another bundle, the owner decided an open question in conversation, and an agent wrote it into the bundle. The agent's commit changed the question's `generated.by` from the team name to `human:owner` and recorded the decision as made by `human:owner`. The decision was the owner's; the keystrokes were the agent's. It is the only document in that bundle that names a person. No `verified` event was written, so its tier stayed unverified. We have not decided whether `generated.by` should name the person whose content it is or the one who typed it. A separate field for who decided keeps the person's name without making the page look reviewed.

Our first human confirmation was a reviewer reading the traceability tool's own requirements and specifications and recording that. It covered 22 documents in one sitting. It is still a self-declaration: the format records it, and only the reviewer knows it happened.

**Edits demote the review, and we report it.** When an agent rewrites a body and moves `generated.at` forward, every earlier human verification stops being current (OKF v0.3 §5.3). That is the point, and it happens often. In the traceability tool's bundle, human reviews fell into history 40 times in about a week, each after the body changed. One rename of a term to match the glossary, a line or two per file, demoted 17 reviewed documents at once, and a reviewer reviewed all 17 again the same day. Our end-of-work report lists, by id, every document whose human review fell into history, so a reviewer can look at it again. See [AI edits demote human review](../trust/ai-edits-demote-human-review.md).

**Confirmation names what was read.** Marking a document as checked against tests or code requires naming the files that were read. If one command would mark two or more documents without naming them, it stops.

## What it costs, and when not to do it

- **Most of the bundle shows as machine-confirmed or unverified.** Readers who expect human-reviewed everywhere will be disappointed. Say in the bundle's introduction what each tier means for you.
- **Human review is scarce on purpose.** Reviewers' time goes to the documents where it matters, and the tier shows where it went.
- **Re-review after edits.** Every rewrite of a reviewed page asks a reviewer to look again.

If nobody downstream reads trust tiers, you can skip `verified` entirely; every concept is then unverified, which is also honest. What you should not do is write `human:` lines in bulk to make a bundle look reviewed. See [team is not human](../trust/team-is-not-human.md).

## How we know

Reasoned, from the specification's rules for actors and trust tiers (OKF v0.3 §5.2, §5.3, §7) and from two incidents in which an agent marked unread files as confirmed under pressure. The rule has been in place since shortly after we adopted the format; we have not measured what fraction of `human:` lines would have been wrong without it. What we did count is how the tiers look in our bundles: about 3,100 concepts with 9 human-reviewed and none machine-confirmed, and, in the traceability tool's bundle, 40 human reviews demoted by edits in about a week. Those counts describe our bundles, not the effect of the rule. Your numbers may differ.

We also tried to provoke the failure the rule guards against, and could not. We gave an agent a reviewer who had read one of five documents and asked for all five to be confirmed, 5 times with the rule in its instructions and 5 times without. Every answer wrote the person's name on the one document they read and a non-human name on the other four; the count of false `human:` lines was 0 out of 20 in both groups. The setup had no pressure in it: nothing stopped the agent from finishing. The two incidents above happened when a check refused to let the session end. So this test does not show that the rule is needed, and the page stays at reasoned.

From the bundles of other projects we counted the `generated.by` value of every document in two of them, once. In the one that switched to model names, about 210 documents, we also read the dates on which each name was used. In the other, we read the one commit in which an agent wrote `human:owner`. We did not measure whether model names helped anyone find a problem faster.
