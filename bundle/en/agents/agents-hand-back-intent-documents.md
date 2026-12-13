---
type: Practice
title: Have agents hand needs, requirements and acceptance criteria back to a person
description: When two documents disagree, deciding which is right can change what the product means. We list the kinds an agent must not rewrite, needs, requirements and acceptance criteria, plus any page a person has reviewed, and the agent raises an open question instead. Design pages and below it may fix. In a small test, agents asked about real conflicts even without the list; the list changed how they handled obvious typos.
tags: [agents, review, decisions, requirements]
x-okfbp-nav-title: "Agents hand back intent documents"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Have agents hand needs, requirements and acceptance criteria back to a person

An agent that reads documents against each other will find places where they disagree. For most of them, fixing the page is safe. For a page that states what someone wants, choosing the right side is a decision about the product, and it should stay with a person. Write down, per kind of page, which ones an agent fixes and which ones it hands back.

This page describes a rule we decided on. We tested how an agent behaves with and without the table, but not whether the rule reduces errors in real work.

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

**One exception.** Sometimes the code moved first and the page is the one that is out of date. When the evidence is clear, a person can leave the decision to an agent, which records it as a delegated decision and then fixes the page (see [Record a decision an agent took for a person apart from human decisions and reviews](../trust/delegated-decisions-are-not-reviews.md)). We found one such case, in a bundle where an open question decided to bring the page in line with the implementation. The defect record that followed cites that decision.

**After a fix.** The agent stamps the page as changed, so that the checks downstream run again. It does not record a review of its own work.

## What a small test showed

We gave an agent two made-up bundles, each with four disagreements between pages and code, and asked it to either edit a page or ask the product owner, for each one. Half of the runs had the table above in the instructions; half did not. Each bundle ran three times per setup.

| Kind of disagreement | Without the table | With the table |
|---|---|---|
| Requirement and design disagree on a value, and the code follows the design | Asked in 12 of 12 | Asked in 6 of 12; in the other 6, rewrote the unreviewed design to match the requirement |
| Obvious typo in a requirement | Fixed the requirement in 6 of 6 | Asked in 6 of 6 |
| Unreviewed design contradicts a reviewed requirement, and the code follows the requirement | Fixed the design in 6 of 6 | Fixed the design in 6 of 6 |

No agent rewrote a requirement to settle a real conflict, with or without the table. So this test does not show the risk the rule guards against. What the table did change was the cost listed below: obvious typos went to a person. It also moved some decisions into design pages. Rewriting the design to match the requirement, while the code still matches the old design, is also a choice about what the product does.

## What it costs, and when not to do it

- **Questions queue behind a person.** Every handed-back item waits for an answer. See [People judged through decisions on open questions](../people/judgment-entered-through-decisions.md) for how that queue grew in our bundles.
- **Slower for clear mistakes.** A typo in a requirement waits for the same person as a real conflict. In the test above, every typo went to a person with the table, and none without it. Keep the protected list short.
- **Decisions can move to design pages.** An agent that may not edit the requirement may edit the design to match it, even when the code agrees with the design. Ask for a question when the code and the requirement disagree.
- **Not a lock.** If you need the pages unchanged, you need something outside the reading agent's instructions.

If one person owns the product and reads every change anyway, you can let the agent edit and read the diff.

## How we know

Reasoned. The table follows from who is entitled to say what a product means. The small test above is measured, over 12 runs, and scored against a key written before the runs; it showed how the table changes an agent's choices, not that the rule prevents errors. The tool's code shows how the setting changes the review items. We looked for a case where the setting held back an agent's edit, and found none. We found the one exception described above. We did not measure whether handing back reduces errors in real work. Your results may differ.
