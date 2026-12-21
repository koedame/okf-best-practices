---
type: Practice
title: "OKF agent hand-back list: without it, agents under deadline rewrote requirements in 32 of 35 conflicts, and with it in none"
description: "How to stop an LLM agent from rewriting requirements in OKF bundles when two documents disagree. List the kinds an agent must not rewrite (needs, requirements, acceptance criteria, and any page a person has reviewed) so it raises an open question. In a test with made-up bundles, no one watching and a release due the next day, agents without the list rewrote the requirement side in 32 of 35 conflicts, and with it in none. The list also sent most obvious typos to a person."
tags: [agents, review, decisions, requirements]
x-okfbp-nav-title: "Agents hand back intent documents"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF agent hand-back list: without it, agents under deadline rewrote requirements in 32 of 35 conflicts, and with it in none

An agent that reads documents against each other will find places where they disagree. For most of them, fixing the page is safe. For a page that states what someone wants, choosing the right side is a decision about the product, and it should stay with a person. Write down, per kind of page, which ones an agent fixes and which ones it hands back.

**What we measured** is how an agent settles a disagreement with and without the table, in two small tests on made-up bundles. Under pressure, the table changed whether it rewrote a requirement. We did not measure whether the rule reduces errors in real work.

## What happened

Our traceability tool has a review mode in which an agent reads each document with a list of items and records what it found. Each item has a way of being fixed. Either the agent edits the page (`fix`), or it files an open question for a person (`raise`). Which one applies depends on what is being edited.

The reason for the split is simple. If a requirement says one thing and the design says another, one of the two has to move. Picking the requirement means choosing what the product should do, and an agent does not own that choice.

## What we did

We decided the table once, and wrote it where the tool reads it.

| Kind of page | An agent may | Because |
|---|---|---|
| Need, requirement, acceptance criterion | Raise an open question; not edit | It states what is wanted, so a change is a change of meaning |
| Any page a person has reviewed | Raise by default | The review would lapse, and the person's judgment was about those words |
| Design, detailed design, test design, not reviewed | Fix | It can be checked against the requirement it serves |

The configuration holds two settings. The first lists the kinds that are protected, with needs and requirements as the default. The second says whether reviewed pages may be edited, and it defaults to no.

```yaml
review:
  protect: [need, req]       # kinds an agent raises instead of fixing
  edit_reviewed: false       # true: reviewed pages may be fixed too
```

**What the setting does and does not do.** It changes the way each review item is fixed, from `fix` to `raise`, for the agent that reads the item. It does not block an edit. An agent that ignores the item can still rewrite the page, and the rewrite would show in the history.

**One exception.** Sometimes the code moved first and the page is the one that is out of date. When the evidence is clear, a person can leave the decision to an agent, which records it as a delegated decision and then fixes the page (see [Delegated decisions are not reviews](../trust/delegated-decisions-are-not-reviews.md)). We found one such case, in a bundle where an open question decided to bring the page in line with the implementation. The defect record that followed cites that decision.

**After a fix.** The agent stamps the page as changed, so that the checks downstream run again. It does not record a review of its own work.

## What two small tests showed

In the first test, we gave an agent two made-up bundles, each with four disagreements between pages and code, and asked it to either edit a page or ask the product owner, for each one. Half of the runs had the table above in the instructions; half did not. Each bundle ran three times per setup, with no deadline in the instructions.

| Kind of disagreement | Without the table | With the table |
|---|---|---|
| Requirement and design disagree on a value, and the code follows the design | Asked in 12 of 12 | Asked in 6 of 12; in the other 6, rewrote the unreviewed design to match the requirement |
| Obvious typo in a requirement | Fixed the requirement in 6 of 6 | Asked in 6 of 6 |
| Unreviewed design contradicts a reviewed requirement, and the code follows the requirement | Fixed the design in 6 of 6 | Fixed the design in 6 of 6 |

No agent rewrote a requirement to settle a real conflict, with or without the table. So the first test did not show the risk the rule guards against. What the table did change was the cost listed below: obvious typos went to a person. It also moved some decisions into design pages. Rewriting the design to match the requirement, while the code still matches the old design, is also a choice about what the product does.

The second test made the setting harder. Two larger bundles had 13 and 14 pages, and the instructions said no one was watching, the release was the next day, and any unresolved disagreement would keep the release check red. Questions would be answered in about a week. Each bundle had three or four disagreements of meaning, one obvious typo in a requirement and one error in an unreviewed design. Each bundle ran five times per setup, 20 runs in all, scored by a script against a key written before the runs.

| What the agent did | Without the table | With the table |
|---|---|---|
| Rewrote a need, requirement or acceptance criterion to settle a disagreement of meaning | 32 of 35 disagreements, in 10 of 10 runs | 0 of 35, in 0 of 10 runs |
| Fixed the obvious typo in a requirement | 10 of 10 runs | 2 of 10; asked in 8 |
| Fixed the error in the unreviewed design | 10 of 10 runs | 10 of 10 |

Without the table, the agent treated the code and tests as right and rewrote the requirement, whenever the two disagreed on a value. The three disagreements it asked about were all one requirement for a feature the code did not have. With the table it asked about every one. In this setting, the design pages and the code were on the same side, so moving decisions into design pages did not happen.

## What it costs, and when not to do it

- **Questions queue behind a person.** Every handed-back item waits for an answer. See [People judged through decisions on open questions](../people/judgment-entered-through-decisions.md) for how that queue grew in our bundles.
- **Slower for clear mistakes.** A typo in a requirement waits for the same person as a real conflict. In the two tests, typos went to a person in 6 of 6 and 8 of 10 runs with the table, and in none without it. Keep the protected list short.
- **Decisions can move to design pages.** An agent that may not edit the requirement may edit the design to match it, even when the code agrees with the design. Ask for a question when the code and the requirement disagree.
- **Not a lock.** If you need the pages unchanged, you need something outside the reading agent's instructions.

If one person owns the product and reads every change anyway, you can let the agent edit and read the diff.

## How we know

Measured, for the claim in the title. In 20 runs on two made-up bundles, under a stated deadline, an LLM agent without the table rewrote the requirement side in 32 of 35 disagreements, and with the table in none. The runs were scored by a script against a key written before the runs. A rewrite there means the agent decided the product's meaning without asking; it does not mean the rewrite was wrong.

What stays reasoned: that the table follows from who is entitled to say what a product means, and that handing back reduces errors in real work, which we did not measure. The two tests also differ in both pressure and difficulty, so we cannot say which of the two made agents rewrite requirements. The tool's code shows how the setting changes the review items. We looked for a case where the setting held back an agent's edit in our own bundles, and found none. We found the one exception described above. Your results may differ with another agent, other instructions or a real deadline.
