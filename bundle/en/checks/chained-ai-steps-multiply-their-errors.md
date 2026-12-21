---
type: Pitfall
title: "OKF LLM agent checks: chaining AI steps multiplies their errors, so close the exit with a check that gives the same verdict every run"
description: "How to check the output of a chained LLM agent in an OKF workflow: when an agent ran five steps in a row, all five were right for 59% of 80 items, close to the 52% that the steps' own rates predict. Two AI reviews cut a draft's errors from 26 to 3, but also broke 2 right answers. Put one check at the exit that gives the same verdict on every run, and make it heavier as the possible harm grows."
tags: [checks, agents, ci, reliability]
x-okfbp-nav-title: "Chained AI steps multiply errors"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF LLM agent checks: chaining AI steps multiplies their errors, so close the exit with a check that gives the same verdict every run

When one AI step produces work and the next AI step reviews it, the pair is not safer than a single step by default. Each step can be wrong in its own way, and a chain is only right when every link is right. A safer design keeps the AI steps few and puts one check at the exit that answers the same way on every run.

This page is measured, on simple tasks with one right answer. When an LLM agent with no tools ran five steps in a row, the share of chains that ended right was close to the product of the steps' rates. Two AI reviews removed most errors from a draft, but not all, and they broke some right answers.

## The arithmetic

Say a step is right 9 times in 10. Chain steps that do not depend on each other, and the chance that all of them are right is 0.9 multiplied by itself once per step.

| Steps in a row | Chance that every step is right |
|---|---|
| 1 | 90% |
| 3 | 73% |
| 5 | 59% |
| 5 steps, each right 19 times in 20 | 77% |

A typical chain around a document has more than one AI step: a conversation to settle what to write, a draft, a review by another agent, and a second review. Each was added to catch what the one before it missed. On this arithmetic, each also adds a way for the chain to go wrong.

## Where the arithmetic is rough

The 90% is an example. In our measurement below, one step was right between 74% and 98% of the time, depending on the step. Three things move the real figure.

- **The steps are not independent.** Two steps that read the same unclear request tend to make the same mistake, so the chance of an error that nobody catches can be higher than the product suggests.
- **A later step can repair an earlier one.** A reviewer that really finds a defect raises the chance that the chain ends well. The product assumes this never happens. In our test, two reviews repaired 25 of 26 errors in a draft, and a step that only transforms its input repaired none.
- **Not every error is the same size.** A wrong comma and a wrong figure are both counted as one miss.

So read the table as the direction of the effect, not as a forecast. What it shows is that adding a step of the same kind does not make the failure rate fall by itself. It has to find something the earlier steps cannot find.

## What we did, and what we suggest

We measured the arithmetic and the effect of reviews on simple tasks (see below). We have not measured the weights of the exit check, so that part is a design we expect to work.

**Close the exit with a check that cannot vary.** The last thing before a change counts as done is a program that gives the same pass or fail every time it runs on the same input: a build, a type check, a test, the bundle checker. It does not get tired, does not read the same unclear request twice and does not agree because the author sounded sure. Where such a check runs is described in [A check, not only a prose rule](enforce-with-checks-not-prose.md).

**Make the check heavier as the possible harm grows.** A heavy check on every change is slow and costs more than a small mistake does. Pick the weight by what a mistake costs.

| What a mistake costs | What the exit check does |
|---|---|
| A prototype or a script only your team uses | Type check, build, and one run that shows it starts |
| A screen or a flow that people click through | End-to-end test, screenshot comparison, no console errors |
| Sign-in, payment, a database migration | Checks by a separate model or with random inputs, and a migration that is run forward and back |

**Make a failure say what to fix.** A check that only says "failed" sends the agent back to guess. Print the file, the line, what rule it broke and how to repair it, in seconds ([Make the checker fast](make-the-checker-fast.md)).

**Keep an AI reader for what a program cannot judge.** A design choice or a sentence that is true but unhelpful needs a reader. Use one, last and for that part only. [A fresh reader after drafting](../agents/fresh-reader-after-drafting.md) is a case that found defects the checker could not.

## What we measured

We gave an LLM agent with no tools two kinds of task with one right answer, and a program scored every answer.

**A chain of five steps.** Each step reversed a 60-character string and shifted each digit by one. The next step took that output as its input. We ran 80 such chains.

| | Result |
|---|---|
| Right-rate of each step, in order | 79%, 95%, 74%, 98%, 96% |
| Product of the five rates | 52% |
| Chains that ended right | 47 of 80 (59%) |
| Chains with an error that a later step repaired | 0 |

The real figure was a few points above the product, well inside the margin we set before the run. Every chain that ended right was right at every step.

**A draft and two reviews.** The agent counted the 7s in a 200-digit number. A second call checked the counts and corrected them, and a third call checked that result. We ran 120 items.

| Stage | Right | Repaired | Broke a right answer | Left wrong |
|---|---|---|---|---|
| Draft | 94 of 120 | | | |
| After review 1 | 114 | 21 | 1 | 5 |
| After review 2 | 117 | 4 | 1 | 2 |

The reviews worked better than the arithmetic alone suggests: errors fell from 26 to 3. They did not reach zero, and they turned 2 right answers wrong. A program that recounted the 7s found all 3 that remained, and all 33 wrong chain results. That a recount finds every error is true by construction, so this does not measure how much an exit check is worth in real work.

## What it costs, and when not to do it

- **A deterministic check only covers what you can write down as a rule.** What is left is still judged by an AI or by a person, and that part still varies.
- **Writing the gate takes work first.** For a one-off script, a build and one run may be all the gate is worth.
- **A gate that agents can reach and change is not a gate.** The page [Keep the tests out of reach of the agent that writes the code](keep-the-judge-out-of-the-implementers-reach.md), covers that.
- **Fewer steps is not always better.** If the steps catch different kinds of mistake, and each catch is real, the product is the wrong model for that chain.

## How we know

This is `measured`, for the two simple tasks above: 80 chains of five steps and 120 items with two reviews. The tasks had one right answer each, a program scored them, and we set the margins before the runs. We have not measured the right-rate of the steps in real document work, such as a conversation, a draft and a review. Those steps read the same unclear request, so they may be less independent than our tasks. We have not tried the three weights of exit check either.

The idea comes from a post by karamage on Zenn, from 12/11 ([the article](https://zenn.dev/karamage/articles/b43b54961559ea), [the post on X](https://x.com/kara_mage/status/2131218484239663125)). As we read it, the author argues that piling non-deterministic steps on non-deterministic steps, such as natural-language specifications, adversarial reviews and a review of every line by a person, lowers the chance of a good result. The remedy it proposes is a deterministic gate at the exit whose weight follows the possible harm, and the three tiers above follow its list. This is our summary, not a quotation. We have not tried the tiers.

For the split between what a program can check and what stays prose, see [What a machine checks and what stays prose](../start/what-a-machine-checks-and-what-stays-prose.md).
