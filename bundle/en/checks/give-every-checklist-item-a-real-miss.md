---
type: Practice
title: "OKF checklist: in 30 test runs, dated real misses under checklist items did not make an LLM agent apply more of them"
description: "Does attaching real misses to OKF checklist items help an LLM agent? It made three configuration changes with our checklist bare or with a dated miss under each item. Bare, it met 133 of 135 targets on those items; with the misses, 127 of 135. When we recounted, 6 of 9 items had a real miss. Attaching misses is advice from experience."
tags: [checks, checklists, operations]
x-okfbp-nav-title: "A real miss for every checklist item"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checklist: in 30 test runs, dated real misses under checklist items did not make an LLM agent apply more of them

We expected a checklist item that says only what to look at to be easy to skip, and an item that also says what someone failed to look at, on which day, and what broke to be harder to skip. In our test, the bare items were not skipped and the misses did not help. We still attach a real miss to each item, for the reasons below. Then recount from time to time whether the items follow the rule you wrote about them, because a rule about examples drifts like any other.

## What happened

We keep a checklist for changes to configuration: moving a feature between machines, adding a worker, changing the container setup or the access settings. It has 9 items in three groups: 4 before you start, 3 while you change things, and 2 before you finish. The first lines say that the "example" under an item is a miss that really happened.

We recounted the items against that sentence:

| What we counted | Items |
|---|---|
| Items that contain the word "example" | 6 (items 1, 2, 3, 4, 5 and 8) |
| Items that contain a real miss | 6 (items 1, 2, 3, 4, 5 and 9) |
| Items with no example and no miss | 2 (items 6 and 7) |
| Real misses in all | 9 |

Two items do not match the sentence. The example under item 8 is not a miss. It records where one such check was done. The miss under item 9 is real, but it does not carry the word "example". It records two commits that changed only a configuration file and landed without the design page being updated, and the full test run stayed red for about 2.5 hours, which is the case on [Changes without a fresh stamp turned the main branch red for 2 hours 39 minutes](unstamped-changes-break-main.md).

The dates show how the list grew. 7 of the 9 misses are from a single day, and 5 of those were in the first version of the checklist. The other 2 were added later that day. The miss under item 9 is from the next day. One more miss was added to item 5 about ten days later: after we moved some settings to a new directory, 17 queued jobs failed within about 20 minutes. The checklist is where we put the miss once it had cost us something.

## What we did

Each item is written as an instruction, followed by one or more misses, each with a date and what broke:

```markdown
3. **Secrets and permissions**: list the secrets the feature needs and the
   names it may write.
   Example: a cleanup job tried to create a status value and was refused
   with a 403 (day 1).
```

Three habits keep it useful:

- **A new miss goes under the item it belongs to.** Item 5 got its second miss that way.
- **The date goes with the example.** It tells the reader how long ago it happened. Where we had the fix, it is named too.
- **We recount.** The count above came from searching for the word "example" and for the dates, and from reading each item.

The checklist is not the only guard. A test fails when a configuration file changes and the design page that covers it does not; the checklist is where you go when the test stops you. See [What Markdown alone cannot do](../limits/what-markdown-alone-cannot-do.md).

## What it cost, and when not to do this

- **It takes a miss to write one.** Items 6 and 7 have none, and we did not invent one.
- **The sentence can be wrong.** Our introduction said every example was a miss, and two items did not fit. A rule about the checklist needs the same recount as any other rule.
- **The examples are about one setup.** Ours mention our machines and our tools, so they do not carry over. What carries over is the form: an instruction, then a dated miss.

## How we know

Measured, for the claim in the title. We built a small operations repository: a compose file, job definitions, machine settings, design records, a ticket list, and a wiki holding our checklist. The task asked an LLM agent for three configuration changes, plus a plan file with the steps for each. It did not mention the checklist. We scored 12 targets in the plans. 9 belong to items that carry a miss, and 3 to items 6, 7 and 8, which do not. Each target is a step a change needed, such as waiting for a job running on the machine.

| Condition | Runs | Opened the checklist | Targets on items with a miss | Other targets |
|---|---|---|---|---|
| Bare items | 15 | 15 | 133 of 135 | 45 of 45 |
| Items with dated misses | 15 | 15 | 127 of 135 | 44 of 45 |

Most of the difference is one target: noting that another engineer's open ticket was changing the same file. Bare, 13 of 15 runs noted it; with the misses, 7 of 15. The miss under that item is about a different kind of overlap, code removed while another task needed it. We did not check whether that is why.

Before the main runs, we wrote down that we would not support "bare items get skipped" if bare runs met 8.5 or more of the 9 targets on average. We would count a difference under 0.5 as no effect of the misses. Bare runs met 8.87, and the misses changed that by −0.40. So neither held, in this setting: one LLM agent at a low reasoning setting, one repository and one task.

We first tried 16 runs with the bare checklist to find a task hard enough to cause misses. We checked short plans against the list, added unrelated wiki pages, put a 1,000-word operations log in the way, and gave the full repository task. One target was missed in those 16 runs. An earlier test, 10 runs with misses and 10 bare on three short plans, also found every item that applied.

The rest is experience. The counts of items and misses come from reading the checklist, in which the 9 items and the dates are written. We recounted them while writing this page, and again about a week later, with the same result. The account of when each miss was added comes from the history of the checklist file. We did not check the 17 failed jobs and the other misses against logs. They are as the checklist and our decision record state them. Whether dated misses help people, or help in a longer task, we did not measure. That would need people, or a task long enough that the bare checklist gets skipped, compared with and without the misses.
