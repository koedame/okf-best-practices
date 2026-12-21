---
type: Practice
title: "OKF actor names: a team actor is never a human review, so choose your actor names first"
description: "Can a team actor count as a human review in OKF? Under OKF, only a human actor can make a page human-reviewed; a team actor stops at machine-confirmed. We sign routine work with one team actor, use a human actor only when that person checked that page, and settled the names before writing the first page."
tags: [trust, actors, review]
x-okfbp-nav-title: "A team is not a human"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF actor names: a team actor is never a human review, so choose your actor names first

Who signs `generated` and `verified` decides how far a page's trust tier can go. A `team:` actor does not name a person, so it never makes a page human-reviewed. Pick your actor names deliberately and before the first page carries them.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines an actor as either `<producer>/<version>` for an agent, or `<scheme>:<id>`. The defined schemes are `human:`, `team:` and `process:`; consumers must treat any other scheme as non-human. Content that a person wrote or checked must use `human:` (OKF v0.3 §7).

The trust tier is computed, not stored. A `verified` event is current when its `at` is not earlier than `generated.at`, or when there is no `generated`. Consumers must compute the tier from current events only (OKF v0.3 §5.3):

| Current `verified` events | Tier |
|---|---|
| none | unverified |
| only actors other than `human:` | machine-confirmed |
| at least one `human:<id>` | human-reviewed |

![A team: actor can raise a page to machine-confirmed but never to human-reviewed.](team-is-not-human.svg)

So `team:` stops at machine-confirmed, by definition (OKF v0.3 §7). The specification also states that trust tiers are advisory signals, not access control (OKF v0.3 §5.3).

## What we did

We decided three things, and wrote them down before stamping any page.

**One team actor for routine work.** Every `generated.by` and `verified.by` written by our tools uses one actor, whether a person or a coding agent did the work:

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

We do not write agent product names or personal names into these fields. With this rule, a page that only a process checked can reach machine-confirmed and no further, and we accept that. The tier says what we can stand behind: a process checked the page, and no named person did.

When we counted, practice did not fully match the rule. In the bundles the rule covers, about 3,100 pages, about 2,500 carry `generated.by`. Of those, 88% name the team actor. About 260 (10%), in four bundles, name the agent product and version instead, and about 30 (1%) name a `human:` actor. And we had never written a `verified` event with the team actor at all, so no page was machine-confirmed. Every page was unverified except 9, which were human-reviewed.

**A human actor only for a real review.** We write `human:<id>` only when that person reviewed that specific page, named it in the conversation, and said it was reviewed. "It looked fine last time" and "someone probably read it" do not count. Our traceability tool's verify command records whatever actor it is given; anyone can run it with `human:` and it will succeed. The rule is kept by discipline, not by the tool. The first human reviews we recorded were exactly this: a person read a set of needs and requirements and declared them reviewed.

**A role name, not a personal name, for the human.** We use an id such as `human:docs-lead` rather than the person's name. Personal names stay out of frontmatter, for people as for agents.

## What it costs, and when not to do it

- Machine-confirmed everywhere means the tier does not separate pages a person looked at from pages a process looked at. If your readers need that distinction, use `human:` ids for people and accept that names appear in frontmatter.
- A self-reported `human:` is only as good as the habit behind it. Projects that need more can compare the `human:` event against the author of the commit that recorded it. Our traceability tool offers that as an opt-in check; we left it off by default because it is heavy to start with.
- Changing actor names later means rewriting every page that carries them. We renamed an extension prefix once and touched every page and the checker; see [Renaming an extension prefix means rewriting every page and every tool](../extensions/choose-your-prefix-early.md). The same applies to actors.

The official generation skill that ships with the specification follows the same line: an agent must not add `verified` to content it produced, and must use `human:<id>` only when that person confirmed the content and gave the id.

## How we know

Measured. The tier rules are the specification's (OKF v0.3 §5.3, §7), and we checked that tools follow them. We built a small bundle with one page per actor, each carrying one current `verified` event, and ran the consumer script published alongside the specification once. All 6 non-human actors gave machine-confirmed: `team:acme`, `team:docs-lead`, `process:ci`, an agent `<producer>/<version>`, an undefined scheme `org:acme` and `Human:alex` with a capital letter. Both `human:` actors gave human-reviewed. A page with an old `human:` event and a current `team:` event also stopped at machine-confirmed. The specification's validator raised no warning about the actor on any of the 9 pages, including the miswritten ones, because it checks only the shape. Our traceability tool gave machine-confirmed for all 4 non-human actors we recorded with it, and kept listing the page as waiting for a person's review. Our actor choices are decisions, not measurements.

The counts in "What we did" are measured, once, on the current state of our bundles: we read every `generated.by` and `verified` entry, and computed each page's tier with the consumer script published alongside the specification. The tool's own documents, kept in a separate repository with its own conventions, are not in those counts. There the tool names the agent product in `generated.by`, and of about 650 pages, 15 are human-reviewed and none are machine-confirmed. Those counts show how well the rule was followed. The tool runs above test the central claim. Each case ran once, in a synthetic bundle.
