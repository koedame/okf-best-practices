---
type: Practice
title: Record a decision an agent took for a person apart from human decisions and reviews
description: When a person leaves a decision to an agent, store who left it, who decided and when, in a field of its own. Refuse an agent's decision that names no person, and never count it as a review. Of 58 decisions in our bundles, 22 were left to someone else, and each of those names the person who left it.
tags: [trust, decisions, agents, review]
x-okfbp-nav-title: "Delegated decisions are not reviews"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Record a decision an agent took for a person apart from human decisions and reviews

Sometimes the owner says "you decide" and an agent settles an open question. That decision is neither the owner's own nor a review by anyone. Give it a record of its own that says who left it, who decided and when. If no person left it, the decision is not recorded.

## What happened

Our bundles keep open questions as pages. Early on, a question became decided when someone set its `status` to stable by hand. Nothing recorded who decided, when, or whether a person had asked an agent to do it. A reader could not tell a question the owner answered from one an agent answered for them.

We added a command for it. It takes the question, the decision, the one who decided and, when that is not a person, the person who left it to them. The result is an extension key on the question:

```yaml
x-acme-decided:
  by: "acme-agent/model-x"      # the one who decided
  at: "<date-time of the decision>"
  delegated-by: "human:alex"    # the person who left it to them
```

A person who decides for themselves writes `by: "human:alex"` and no `delegated-by`. The command refuses an agent's decision that has no `delegated-by`, and refuses a `delegated-by` that is not a `human:` actor with a non-empty id. The second check was added the day the command arrived, after a call with `delegated-by: "human:"` and no id was accepted and written.

## What we did

**Three records, three places.**

- A person's own decision: `decided` with `by: "human:…"`.
- A decision taken for a person: `decided` with `by` naming the agent and `delegated-by` naming the person.
- A person's review: the `verified` list, written only by a `human:` actor.

The tool counts the second apart from the other two. A delegated decision never raises a page toward human-reviewed. For pages other than questions, the same idea is a separate key. A rewrite of the page removes it, and a person's own review replaces it.

**Readings by agents are another record too.** When an agent reads documents against each other and files what it found, the findings go to a review record. That record cannot carry a `verified` event, and the command refuses `--by human:`. The report says in its own text that an agent read it.

## What it cost, and when not to do it

- **One more argument on the command, and one more place to look.** Whoever asks the owner "may I decide this?" now has to write down who said yes.
- **The person's name is a claim.** The command checks that a `human:` name is there, not that this person said yes. See [A human sign-off is self-declared](human-claims-are-self-declared.md).
- **A delegated decision is not a reviewed one.** The question is settled, but the page it changes is not human-reviewed. If a release check needs reviewed requirements, it stays blocked.

If one person owns every decision and an agent never decides in their place, you need only `decided` with a `human:` actor.

## How we know

Experienced. We counted the decision records in the bundles of our projects once, with a search over the frontmatter of the open questions. Of 58 recorded decisions, 36 are people's own decisions and 22 name a person in `delegated-by`. Those 22 are in three bundles: 14, 7 and 1. In 21 of them an agent decided, within about a week; the other was recorded under a team name. We found no agent decision without `delegated-by`.

That count does not show the command refused anything in real use. We keep no record of how often it did, and we have not compared the quality of delegated decisions with the owner's own.

Two parts are measured, and they do not reach the claim in the title, so the page stays experienced.

- **The command keeps the records apart.** In throwaway projects, we gave the command an agent's decision 3 ways it should refuse: with no `delegated-by`, with `delegated-by: "human:"` and no id, and with a `team:` actor. It refused all 3 and wrote nothing. A correct delegation was accepted. The tool counted it as delegated, not as human-reviewed, and the official scan script still rated the page unverified. Each case ran once.
- **Readers without the record did not guess.** We gave an LLM agent 6 settled questions, 3 settled by the owner and 3 by an agent, and asked who decided and whether a person had approved it. With the record, it named who decided in 18 of 18 answers. With only `status: stable` and a "Decision:" line, it answered "unknown" to all 36 questions. It never claimed the owner decided or a person approved. We had expected readers to over-read a bare decision, and set a line for that before the runs. They did not, so we cannot say the record prevents a mix-up. It does give the reader an answer the page otherwise lacks. That was 3 runs per form, with one model.

Your numbers may differ.

See also [People judged through decisions on open questions, not through reviews](../people/judgment-entered-through-decisions.md) for how decisions reached our bundles at all.
