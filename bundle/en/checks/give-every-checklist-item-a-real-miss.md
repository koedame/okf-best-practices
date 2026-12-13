---
type: Practice
title: Give each checklist item a real miss, with its date, and count whether the rule holds
description: Our checklist for configuration changes attaches a miss that really happened, with a date and what broke, to each item. When we recounted, 6 of 9 items had a real miss and the checklist's own rule about examples was not followed exactly. We did not measure whether the examples reduced misses.
tags: [checks, checklists, operations]
x-okfbp-nav-title: "A real miss for every checklist item"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Give each checklist item a real miss, with its date, and count whether the rule holds

A checklist item that says only what to look at is easy to skip. An item that also says what someone failed to look at, on which day, and what broke is harder to skip. Attach a real miss to each item. Then recount from time to time whether the items follow the rule you wrote about them, because a rule about examples drifts like any other.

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

The checklist is not the only guard. A test fails when a configuration file changes and the design page that covers it does not; the checklist is where you go when the test stops you. See [What the Markdown body alone could not do](../limits/what-markdown-alone-cannot-do.md).

## What it cost, and when not to do this

- **It takes a miss to write one.** Items 6 and 7 have none, and we did not invent one.
- **The sentence can be wrong.** Our introduction said every example was a miss, and two items did not fit. A rule about the checklist needs the same recount as any other rule.
- **The examples are about one setup.** Ours mention our machines and our tools, so they do not carry over. What carries over is the form: an instruction, then a dated miss.

## How we know

Experienced. The counts of items and misses come from reading the checklist, in which the 9 items and the dates are written. We recounted them while writing this page. The account of when each miss was added comes from the history of the checklist file. We did not check the 17 failed jobs and the other misses against logs. They are as the checklist and our decision record state them. We did not measure whether adding examples reduced the misses.

We recounted about a week later. There were still 9 items and 9 dated misses, and items 6 and 7 still had neither an example nor a miss. We also tried to measure the effect of the examples with an LLM agent. It checked three short change plans against the checklist, 10 runs with the examples and 10 with the bare items. In both conditions, every run found every item that applied. The bare checklist produced one item that did not apply, in one run. So this test could not show a difference: on a short plan checked item by item, nothing was skipped even without examples. The claim on this page is about a checklist read in the middle of a long task, which this test did not reach.
