---
type: Practice
title: "OKF open questions: of 69 settled open questions, 45 closed within a day; the 13 still open held 13 requirements, and a provisional answer released all of them until its day passed"
description: "How to handle open questions in OKF bundles so they do not block requirements: give each a provisional answer, a closing day and an owner. In about 20 project bundles, 45 of 69 settled questions were decided within a day, and 9 of the 13 still open had waited over a week. On copies, a provisional answer released all 13 requirements, and a past closing day held them again."
tags: [people, open-questions, decisions]
x-okfbp-nav-title: "Provisional answers for open questions"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF open questions: of 69 settled open questions, 45 closed within a day; the 13 still open held 13 requirements, and a provisional answer released all of them until its day passed

When a person cannot answer a question yet, write down a provisional answer, the day it stops being acceptable and who closes it. Work that depends on the question can go on in the meantime. After the day passes, the tool says so.

We measured how long questions stayed open in our bundles, and what the mechanism does to the questions that are open now. Whether the practice makes work faster or reduces rework is not measured; that part is our reasoning.

## What we measured

**How long questions stayed open.** Across our project bundles, about 20 of them, version history holds 91 question pages. 9 were added already decided. Of the 82 added as open, 69 have since been decided:

| Time from opened to decided | Questions |
|---|---|
| Within half a day | 37 |
| Half a day to a day | 8 |
| Over a day, up to a week | 10 |
| Over a week (the longest, about 8 days) | 14 |

The 13 still open had waited from about 4 to about 20 days when we counted, 9 of them over a week. Together they held up 13 of about 620 requirements, about 2%. Most questions need no provisional answer; a few wait long enough to matter.

**What the mechanism does.** On copies of the six bundles that have open questions, we gave each of the 11 questions that held a requirement a provisional answer section. With a closing day in the future, all 13 requirements stopped waiting. With a closing day in the past, all 13 waited again. In 10 of the 10 questions where the lint ran, the tool printed exactly one warning for the question, not one per requirement. On the 11th, the lint stopped for the whole bundle on an unrelated error, so it printed nothing for that question.

## What happened

Our traceability tool treats an open question as a page of its own. Any requirement that depends on a question that is not decided has to wait. That is the right default, because building on a guess that nobody knows is a guess hides the guess.

The cost is that people do not always have an answer when the question is asked. They need to see a prototype, wait for a vendor, or ask someone who is away. While the question stays open, everything below it stays blocked, and nobody can tell a question that is being thought about from one that has been forgotten.

## What we did (reasoning, not measured)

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

Measured, for the claim in the title. The times come from version history: a question was opened by the commit that added it as open, and decided by the first later commit that marked it decided. A question can be decided in conversation before anyone records it, so these are times to the record, not to the decision. The mechanism was run once on copies, so none of our real bundles contains a provisional answer yet. Your numbers may differ.

We have not seen the `adopt` command used. We cannot say that the practice makes work faster or reduces rework, or how often a provisional answer turns out wrong.

In an earlier check on a copy of one bundle, the fields without the section changed nothing: the answer is the section.

The warning for decisions that pages have not read has been running a little longer. When we counted, it found nothing to report in any of the six bundles that have questions: every page that a settled question points at had recorded reading it. We have not counted how long the warnings stayed open before that.

See [People judged through decisions on open questions, not through reviews](judgment-entered-through-decisions.md) for how decisions queue behind one person, and [Deadlines and milestones had no field](../limits/deadlines-have-no-field.md) for the limits of dates in OKF. [Where to record unknowns](../agents/where-to-record-unknowns.md) covers which places inside and outside a bundle OKF readers and validators can see.
