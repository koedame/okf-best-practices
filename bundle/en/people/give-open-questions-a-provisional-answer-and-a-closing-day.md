---
type: Practice
title: Give an open question a provisional answer, a closing day and an owner
description: A question nobody can answer yet blocks every requirement that waits on it. Let the question carry a provisional answer, a day it closes and a person who closes it, warn after that day, and keep warning about a settled decision until the pages that depend on it record that they read it.
tags: [people, open-questions, decisions]
x-okfbp-nav-title: "Provisional answers for open questions"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Give an open question a provisional answer, a closing day and an owner

When a person cannot answer a question yet, write down a provisional answer, the day it stops being acceptable and who closes it. Work that depends on the question can go on in the meantime. After the day passes, the tool says so. This is a design we adopted, not a result we measured.

## What happened

Our traceability tool treats an open question as a page of its own. Any requirement that depends on a question that is not decided has to wait. That is the right default, because building on a guess that nobody knows is a guess hides the guess.

The cost is that people do not always have an answer when the question is asked. They need to see a prototype, wait for a vendor, or ask someone who is away. While the question stays open, everything below it stays blocked, and nobody can tell a question that is being thought about from one that has been forgotten.

## What we did

We gave the question page three fields and a section.

```yaml
---
type: Question
title: Which storage engine do the workers use
description: The workers need a queue that survives a restart; the choice between two engines is not made.
x-acme-provisional:
  until: 2027-01-15
  owner: human:maintainer
  on-expiry: flag
---

# Which storage engine do the workers use

# Provisional answer

Use the engine already installed on the host. Revisit when the load test is done.
```

The rules are short.

- **A provisional answer lets the work go on.** A requirement that depends on the question is no longer blocked, as long as the section exists and the day has not passed.
- **The day after `until`, the question blocks again** and the tool prints a warning for it. It prints one finding per question, however many requirements wait on it.
- **Closing stays with a person.** `on-expiry: flag` only warns. `on-expiry: adopt` lets the owner turn the provisional answer into the decision, and only for a question whose owner is a person. That step is a command someone runs on purpose. The lint and status commands never write a page.
- **No tool decides on its own.** An agent cannot leave a question in a state where a decision looks made but no person made it.

The other half covers what happens after a question is settled. A decision does nothing until the pages it concerns have been read against it. A settled question points at those pages with a link. While a page it points at has no record that its author read the decision, or when the decision has changed since, the tool warns. Recording the read is one command, and it clears the warning.

```text
warn  decision-unheard  design/queue.md
      Q-0007 was decided after this page was last confirmed
```

The provisional key is an extension key (OKF v0.3 §4.1), so a generic tool will not apply these rules. Your own checker has to.

## What it costs, and when not to use it

- **Three more fields for each question,** and a section that someone has to keep honest. A provisional answer that nobody reads is a way to hide an open question.
- **The provisional answer can be wrong.** Work that goes ahead on it may have to be undone. We have not measured how often.
- **Skip it** when questions are few and get answered within days. A plain open question is enough.

## How we know

Reasoned. We built the provisional fields only recently, and none of our bundles contains a provisional answer yet. We have not seen the `adopt` command used. We cannot say that the practice makes work faster or reduces rework.

We did count how much waiting there is to relieve. Across our project bundles, about 20 of them, 13 of 91 open questions are still open, and they hold up 13 of about 620 requirements, about 2%. That is little blocking for the practice to remove in our bundles today.

We also checked that the tool behaves as described, on a copy of one bundle. A question that held two requirements stopped holding them once it had a provisional answer section, with or without a closing day in the future. With a closing day in the past, both requirements waited again and the tool printed one warning for the question, not one per requirement. The fields without the section changed nothing: the answer is the section.

The warning for decisions that pages have not read has been running a little longer. When we counted, it found nothing to report in any of the six bundles that have questions: every page that a settled question points at had recorded reading it. We have not counted how long the warnings stayed open before that.

See [People judged through decisions on open questions, not through reviews](judgment-entered-through-decisions.md) for how decisions queue behind one person, and [Deadlines and milestones had no field](../limits/deadlines-have-no-field.md) for the limits of dates in OKF. [Where to record unknowns](../agents/where-to-record-unknowns.md) covers which places inside and outside a bundle OKF readers and validators can see.
