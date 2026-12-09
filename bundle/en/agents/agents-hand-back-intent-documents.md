---
type: Practice
title: Have agents hand needs, requirements and acceptance criteria back to a person
description: When two documents disagree, deciding which is right can change what the product means. We list the kinds an agent must not rewrite, needs, requirements and acceptance criteria, plus any page a person has reviewed, and the agent raises an open question instead. Design pages and below it may fix. We have not measured the effect.
tags: [agents, review, decisions, requirements]
x-okfbp-nav-title: "Agents hand back intent documents"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Have agents hand needs, requirements and acceptance criteria back to a person

An agent that reads documents against each other will find places where they disagree. For most of them, fixing the page is safe. For a page that states what someone wants, choosing the right side is a decision about the product, and it should stay with a person. Write down, per kind of page, which ones an agent fixes and which ones it hands back.

This page describes a rule we decided on. We have not measured whether it reduces errors.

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

## What it costs, and when not to do it

- **Questions queue behind a person.** Every handed-back item waits for an answer. See [People judged through decisions on open questions](../people/judgment-entered-through-decisions.md) for how that queue grew in our bundles.
- **Slower for clear mistakes.** A typo in a requirement waits for the same person as a real conflict. Keep the protected list short.
- **Not a lock.** If you need the pages unchanged, you need something outside the reading agent's instructions.

If one person owns the product and reads every change anyway, you can let the agent edit and read the diff.

## How we know

Reasoned. The table follows from who is entitled to say what a product means. The tool's code shows how the setting changes the review items. We looked for a case where the setting held back an agent's edit, and found none. We found the one exception described above. We did not measure whether handing back reduces errors, and we did not compare it with letting agents fix. Your results may differ.
