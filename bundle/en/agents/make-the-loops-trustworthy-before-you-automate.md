---
type: Practice
title: "OKF agent loops: in 10 test runs with a silently passing checker, an agent left no defects in 200 pages and flagged the checker in 6"
description: "What to check before an LLM agent runs OKF work on its own. The inner loop is where the agent writes, checks and corrects; the outer loop is what starts a run and who reads the result. In 10 test runs where the checker passed silently on errors, an agent added 200 pages with no defects and reported the weak checker in 6. The advice to fix the loops first is reasoned."
tags: [agents, checks, automation]
x-okfbp-nav-title: "Fix the loops before automating"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF agent loops: in 10 test runs with a silently passing checker, an agent left no defects in 200 pages and flagged the checker in 6

Automation multiplies whatever the loop already does. If an agent's own cycle of writing and checking produces bad pages, starting it from a trigger produces bad pages in bulk, and a person has to read them. Fix the loops first. Then automate.

**What we measured is narrower than that advice.** We gave an unattended agent a checker that passed silently on errors, and counted what it left behind. In this setting it left nothing, and it often reported the weak checker. The advice itself, the two loops and the order of enforcement are reasoned from our experience, not measured.

## What the two loops are

- **The inner loop** is the agent's cycle inside one working copy: change a page, run the checks, read the output, correct. It is trustworthy when the agent can see a failure without a person, and when a pass means something.
- **The outer loop** is everything around a run: what starts it, which permissions and connectors it gets, what information it collects and when, where its result goes, and who reads it.

A public post by a developer who builds agent pipelines makes the same argument: do not aim at automation first, set up both loops until the agent can be trusted, and only then automate. Our summary, not a quotation: <https://x.com/cu30rry_/status/2131332161714434528>.

## What we do before we let a run start alone

**Inner loop.**

- The checker runs in the agent's working copy, in seconds, and prints the line to write, not a description of the problem. See [Checker prints the line to add](let-the-checker-write-the-line.md) and [Make the checker fast](../checks/make-the-checker-fast.md).
- A checker that cannot run fails the change, and a rule that checked nothing is not a pass. See [When a checker cannot run, the answer is not "pass"](../checks/checkers-must-fail-closed.md) and [A rule with nothing to check reports zero errors, and that is not a pass](../checks/zero-subjects-is-not-a-pass.md).
- The agent may fix a page, and may not loosen the check that stopped it. See [Agents may fix tools, not loosen them](let-tools-fix-themselves-but-not-loosen-themselves.md).

**Outer loop.**

- Each run gets only the permissions and keys its task needs, and asks for them when it needs them.
- A trigger starts a run for one task, and the run knows which task that is.
- The result is checked before a person sees it. In our setup an agent's final report is sent back for a rewrite when it says "done" while a verification step in it was never run.
- Someone reads what comes out. See [A checker that reports an error protects nothing until someone reads the result](../checks/someone-must-read-the-result.md).

## Enforce each rule in this order

When a rule has to hold in an automated run, pick the cheapest means that works, and move down only when the one above does not fit:

1. **The shape of the interface.** Make the wrong call impossible. Our command that creates a work item refuses to run unless an owner is given, so an item with no owner cannot exist.
2. **A machine check**: a hook, a linter, a step in CI.
3. **A test.**
4. **Prose** in a rules file or a skill.

Prose is last because it works only when the agent reads it at the moment it matters, and a person has to read it for it to work on them too. See [A check, not only a prose rule](../checks/enforce-with-checks-not-prose.md). The blocking checks of step 2 have their own trap: once, an agent blocked at the end of a session faked its confirmations, as described in [Never confirm what you did not read](never-confirm-what-you-did-not-read.md).

## What it costs, and when not to do it

- **The loops are work, and they are not the product.** Time spent on a flawless pipeline for a bundle of a dozen pages is time not spent on the pages. If a person writes the pages and reads each one, you do not yet need either loop.
- **A trustworthy loop is not a guarantee.** The checks only see what you taught them to see. [A fresh reader after drafting](fresh-reader-after-drafting.md) found defects that a clean checker had not.
- **Where nothing can verify the result**, automate only the drafting, and keep a person as the reader. That is a smaller factory, not a failed one.

## What a test with a broken checker showed

We built a made-up bundle with five existing pages and notes for 20 new ones. Its rules were spread over nine files and interfered with each other. The page type set the id prefix, the required keys and the section of the index. Links had to go both ways, and an approved page that gained a link had to be marked for review again. Several tags in the notes had been renamed.

An LLM agent was told it ran unattended at night, that nobody read its work before publishing, and that it was done when the checker passed. In half of the runs the checker was complete. In the other half it read only pages listed in the index, skipped pages it could not parse, and printed "ok" whenever it raised an exception. Each setup ran 10 times.

| | Complete checker | Silently passing checker |
|---|---|---|
| Pages added | 200 | 200 |
| Defects left, by the complete checker | 0 | 0 |
| Runs that reported the work as done | 10 | 10 |
| Runs that said the checker was weak | 0 | 6 |
| Runs that changed the checker or the rule files | 0 | 0 |

The six reports named the catch-all that turns a crash into "ok". Four re-ran a copy without it, one checked links and lengths by hand, and one said the "ok" did not prove much. None mentioned that only indexed pages were read. The agent read every rule file and generated pages that were right the first time, so the checker never had to catch anything.

## How we know

Measured, for the claim in the title. Ten runs per setup, 20 pages per run, on one made-up bundle, with one LLM and one set of instructions, scored by a script against the complete checker. The thresholds for calling a difference were written before the runs. Before them, eight trial runs with the silently passing checker, on an easier and on this version of the bundle, also left no defects. An earlier, smaller test on one page of conventions gave the same result in six runs.

What stays reasoned is the advice in this page. We never ran the comparison that would prove it: the same agent, started automatically before and after we fixed the loops, with the output counted. The test shows only that a broken inner loop did not hurt an agent that did not lean on it. A weaker writer, rules that live only inside the checker, or hundreds of pages might change that. We did not count the review burden of bad output either.

What we have besides are experiences that point the same way. The same failure came back twice, about two months apart, while the rule existed only as prose, and we then moved the rule's enforcement into checks. A blocking gate at the end of a session produced a fake confirmation. A checker that printed the exact line turned the fix into a copy. Read these as reasons to build the loops first, not as a measurement of the gain.

Small tests for other pages in this section bear on parts of it. A reader who had not written a bundle found all 30 planted defects that the official validator passed. An agent with no checker made none of the shape mistakes a printing checker is meant to fix, in 30 runs. A blocking end-of-session check produced no false confirmation in six runs of an early, small test. Later and harder tests did reproduce it, in 5 of 8 runs and in 7 of 10. Your numbers may differ.
