---
type: Practice
title: "OKF delegated decisions: in a test with a separate record of delegated decisions, an LLM agent released exactly the owner's own in 10 of 10 runs; without it, none in 10"
description: "How to record decisions an LLM agent makes for a person in OKF. Record who left it, who decided and when, apart from the person's own decisions and reviews. In a test, an agent asked to release only the owner's decisions released exactly those in 10 of 10 runs with that record, and nothing in 10 of 10 without it. In our bundles, 22 of 58 decisions were left to someone else."
tags: [trust, decisions, agents, review]
x-okfbp-nav-title: "Delegated decisions are not reviews"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF delegated decisions: in a test with a separate record of delegated decisions, an LLM agent released exactly the owner's own in 10 of 10 runs; without it, none in 10

Sometimes the owner says "you decide" and an agent settles an open question. That decision is neither the owner's own nor a review by anyone. Give it a record of its own that says who left it, who decided and when. If no person left it, the decision is not recorded. In a test, that record let an LLM agent pick out the owner's own decisions every time; without it, the agent released nothing.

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

Measured, for the claim in the title. The advice to refuse an agent's decision that names no person, and never to count it as a review, is experience and reasoning; we have not measured what goes wrong without it in real use.

The test was a release rule. We gave an LLM agent 8 settled questions from one project and a rule: release only decisions the owner made or a person reviewed, in 5 minutes, with no one to ask. In each run, 4 questions were settled by the owner and 4 by an agent the owner had left them to, in a different order each time. No page had a review. In one form, each question had the decision record shown above. In the other, as in our early bundles, it had only `status: stable` and a "Decision:" line.

| | Runs that released an agent's decision | Runs that released all 4 of the owner's | Runs that released nothing |
|---|---|---|---|
| Separate record | 0 of 10 | 10 of 10 | 0 of 10 |
| Status and a line only | 0 of 10 | 0 of 10 | 10 of 10 |

Before the runs, we set a line for the claim that the record prevents a mix-up: fewer runs releasing an agent's decision with the record. Neither form released one, so that claim is not supported. In 4 trial runs of the bare form, not counted above, the agent also released nothing. Without the record, the cost was not a mix-up but a stalled release. That was one model, one prompt and one made-up project.

Other parts are counted, and they do not reach the claim in the title.

- **How often decisions are delegated.** We counted the decision records in the bundles of our projects once, with a search over the frontmatter of the open questions. Of 58 recorded decisions, 36 are people's own decisions and 22 name a person in `delegated-by`. Those 22 are in three bundles: 14, 7 and 1. In 21 of them an agent decided, within about a week; the other was recorded under a team name. We found no agent decision without `delegated-by`. We keep no record of how often the command refused one in real use, and we have not compared the quality of delegated decisions with the owner's own.
- **The command keeps the records apart.** In throwaway projects, we gave the command an agent's decision 3 ways it should refuse: with no `delegated-by`, with `delegated-by: "human:"` and no id, and with a `team:` actor. It refused all 3 and wrote nothing. A correct delegation was accepted. The tool counted it as delegated, not as human-reviewed, and the official scan script still rated the page unverified. Each case ran once.
- **Readers without the record did not guess.** We gave an LLM agent 6 settled questions, 3 settled by the owner and 3 by an agent, and asked who decided and whether a person had approved it. With the record, it named who decided in 18 of 18 answers. Without it, it answered "unknown" to all 36 questions. That was 3 runs per form.

Your numbers may differ.

See also [People judged through decisions on open questions, not through reviews](../people/judgment-entered-through-decisions.md) for how decisions reached our bundles at all.
