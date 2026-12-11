---
type: Pitfall
title: Chaining AI steps multiplies their errors, so close the exit with a check that gives the same verdict every run
description: Putting an AI review after an AI draft does not average out the errors. If each of five steps in a row is right 9 times in 10 and the steps are independent, the whole chain is right about 6 times in 10. Put one check at the exit that gives the same verdict on every run, and make it heavier as the possible harm grows. This is an argument and we did not measure it.
tags: [checks, agents, ci, reliability]
x-okfbp-nav-title: "Chained AI steps multiply errors"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Chaining AI steps multiplies their errors, so close the exit with a check that gives the same verdict every run

When one AI step produces work and the next AI step reviews it, the pair is not safer than a single step by default. Each step can be wrong in its own way, and a chain is only right when every link is right. A safer design keeps the AI steps few and puts one check at the exit that answers the same way on every run.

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

The 90% is an example, not a measurement, and we did not measure the right-rate of any step of ours. Three things move the real figure.

- **The steps are not independent.** Two steps that read the same unclear request tend to make the same mistake, so the chance of an error that nobody catches can be higher than the product suggests.
- **A later step can repair an earlier one.** A reviewer that really finds a defect raises the chance that the chain ends well. The product assumes this never happens.
- **Not every error is the same size.** A wrong comma and a wrong figure are both counted as one miss.

So read the table as the direction of the effect, not as a forecast. What it shows is that adding a step of the same kind does not make the failure rate fall by itself. It has to find something the earlier steps cannot find.

## What we did, and what we suggest

We have not run this experiment, so the following is a design we expect to work, not one we report on.

**Close the exit with a check that cannot vary.** The last thing before a change counts as done is a program that gives the same pass or fail every time it runs on the same input: a build, a type check, a test, the bundle checker. It does not get tired, does not read the same unclear request twice and does not agree because the author sounded sure. [Enforce the format with checks, not with a written rule](enforce-with-checks-not-prose.md) describes where such a check runs.

**Make the check heavier as the possible harm grows.** A heavy check on every change is slow and costs more than a small mistake does. Pick the weight by what a mistake costs.

| What a mistake costs | What the exit check does |
|---|---|
| A prototype or a script only your team uses | Type check, build, and one run that shows it starts |
| A screen or a flow that people click through | End-to-end test, screenshot comparison, no console errors |
| Sign-in, payment, a database migration | Checks by a separate model or with random inputs, and a migration that is run forward and back |

**Make a failure say what to fix.** A check that only says "failed" sends the agent back to guess. Print the file, the line, what rule it broke and how to repair it, in seconds ([Make the checker fast](make-the-checker-fast.md)).

**Keep an AI reader for what a program cannot judge.** A design choice or a sentence that is true but unhelpful needs a reader. Use one, last and for that part only. [A fresh reader after drafting](../agents/fresh-reader-after-drafting.md) is a case that found defects the checker could not.

## What it costs, and when not to do it

- **A deterministic check only covers what you can write down as a rule.** What is left is still judged by an AI or by a person, and that part still varies.
- **Writing the gate takes work first.** For a one-off script, a build and one run may be all the gate is worth.
- **A gate that agents can reach and change is not a gate.** The page [Keep the judge out of the implementing agent's reach](keep-the-judge-out-of-the-implementers-reach.md), covers that.
- **Fewer steps is not always better.** If the steps catch different kinds of mistake, and each catch is real, the product is the wrong model for that chain.

## How we know

This is `reasoned`. The multiplication is arithmetic, and its independence assumption is the weak point. It does not rest on our own counts of how often an AI step is right or on a before and after comparison of chains.

The idea comes from a post by karamage on Zenn, from 12/11 ([the article](https://zenn.dev/karamage/articles/b43b54961559ea), [the post on X](https://x.com/kara_mage/status/2131218484239663125)). As we read it, the author argues that piling non-deterministic steps on non-deterministic steps, such as natural-language specifications, adversarial reviews and a review of every line by a person, lowers the chance of a good result. The remedy it proposes is a deterministic gate at the exit whose weight follows the possible harm, and the three tiers above follow its list. This is our summary, not a quotation. We have not tried the tiers.

For the split between what a program can check and what stays prose, see [What a machine checks and what stays prose](../start/what-a-machine-checks-and-what-stays-prose.md).
