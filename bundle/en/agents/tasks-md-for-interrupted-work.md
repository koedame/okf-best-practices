---
type: Practice
title: Write down the remaining steps before an agent's work can be cut off
description: When an agent's session stopped midway through a 13-step change, a fresh agent told only to continue finished 28 of 38 open pages when a list of remaining steps was left, and 1 of 76 when it was not. Write each step with its exact text, read the list first, and keep it out of what you publish.
tags: [agents, sessions, log, measurement]
x-okfbp-nav-title: "Remaining steps for interrupted work"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# Write down the remaining steps before an agent's work can be cut off

An agent's session can end before its change does: the connection drops, the token budget runs out, or the context is compacted. The next session starts without the plan. A file that lists the steps still to do lets it pick up the plan, and `log.md` does not do that job.

## What happened

OKF issue #15 proposed a `tasks.md` at the root of a bundle. The agent writes the steps it plans, deletes each line when the step is done and records it in the log, and reads the file first in every new session. The issue reported that this helped after compaction and after moving between sessions, and asked for it to be part of OKF.

A reply in the same issue pointed out that the specification already allows it. A Markdown file without frontmatter, or without a `type`, is not a concept; consumers skip it and it does not affect conformance (OKF v0.3 §3.2). The reply argued against a reserved name, because every consumer would then have to know about it, and suggested keeping the plan with the change instead: on a branch, as a pull-request checklist or a `tasks.md` emptied before merge.

We had not tested whether such a list changes what the next session does, so we measured it.

## What we measured

We built a fictional bundle of 18 pages about business metrics and a change request of 13 steps: create a new metric page, retire the old one, update ten pages, and add the new page to an index. Each of the ten pages needed two things, the new name in place of the old one and a fixed note line at its end. Two incident reports mention the old name and must not change.

An LLM agent at a low reasoning setting ran the change to the end under three instructions in `AGENTS.md`:

- **Log at the end.** Add one line to `log.md` when the change is done.
- **Log per file.** Add one line to `log.md` after each file.
- **List.** Before starting, write every step as one line in `kb/tasks.md`; delete the line and log it when the step is done; read the file first in every session.

We then cut each run off after a third and after two thirds of its file writes, by replaying its writes onto the original files. A new agent with no memory of the first one started from each cut. In the main test it was told only that a previous session had been interrupted and to finish its work. We scored every page against a key written before the runs: a step left undone, a step applied twice, or a file changed that should not have been.

| Record left at the cut | Runs | Pages still open at the cut | Still not done after the new session | Files changed out of scope | Runs with no error other than one inherited from the first session |
|---|---|---|---|---|---|
| Log at the end, no list | 6 | 42 | 42 | 0 | 0 of 6 |
| Log per file, no list | 6 | 34 | 33 | 0 | 0 of 6 |
| List, as the first agent left it | 6 | 38 | 10 | 4 | 3 of 6 |
| List with only the open steps, one per line (added after the first runs) | 6 | 38 | 14 | 0 | 4 of 6 |

Without a list, the new agent searched for the old name and replaced it on most open pages, 54 of the 75 it left unfinished. It added the note line to none of them. Nothing in the files showed that a note was missing; only the original request said so. With a list, the line "note line" was enough for most runs to copy the note from a page that already had it.

Three more results narrowed the claim:

- **With the request, the list made no difference.** When the new agent was given the change request again, three runs per record, every run finished all the pages. The list adds nothing when the next session already has the plan.
- **No step was applied twice.** In all 36 resumed runs, no page got a second note and no index got a second line. We expected an out-of-date list to cause repeats; it did not.
- **The first agents did not keep the list as told.** All three wrote four coarse lines once, such as "Update the ten pages (rename, links, note line)", deleted none of them while working, and emptied the file at the end. The logs were no better: with a log line per file, nothing was logged until the end; with a log line at the end, all three wrote a line saying the pages were updated before touching any of them.

The coarse list had its own cost. It did not name the ten pages, and in 2 of 6 runs the new agent updated every page that mentioned the old name, including both incident reports. When the list named each page but not the note's text, 2 of 6 runs wrote a note in their own words.

We also checked what tools do with such a file in a bundle. The official validator and scanner skipped a `tasks.md` without frontmatter, as the specification says, with one warning. Our own checker warned about it. Our static site generator, however, published it as a page in every language, listed it in the sitemap and copied the raw file:

| `tasks.md` placed at the bundle root | Official validator | Our checker | Site generator |
|---|---|---|---|
| No frontmatter | 1 warning, conformant | 1 warning | published |
| Frontmatter with a title only | 1 warning, conformant | 3 errors | published |
| Frontmatter with `type: Task List` | no warning, counted as a concept | 2 errors | published |

After this measurement we changed our site generator to leave out Markdown files without frontmatter. The table shows what it did before that change.

## Why it happens

A resumed agent finds work by looking at the files. A step that leaves a trace, such as an old name still on a page, can be found by search. A step whose content lives only in the request, such as a line to add, leaves no trace when it is skipped, so the files look finished.

A log answers a different question. It says what was done, and in our runs it was written at the end or ahead of the work. Neither tells the next session what is left.

## What to do

Write the plan down before the first edit, one step per line, with the file and the exact text each step needs. Tell agents in your `AGENTS.md` to read the list first and to delete a line only when its step is done.

```markdown
# Remaining steps. Delete a line when its step is done.

- kb/reports/weekly-sales.md: rename "Active Buyers" to "Repeat Buyers", link ../metrics/repeat-buyers.md, end with the note line
- kb/tables/orders.md: rename "Active Buyers" to "Repeat Buyers", link ../metrics/repeat-buyers.md, end with the note line
- kb/metrics/index.md: add one line for repeat-buyers.md

Note line:
> Note: This page now uses Repeat Buyers (90-day window).
```

```markdown
## Interrupted work

At the start of every session, read `tasks.md` and finish what it lists before anything else.
Do not change files that the list does not name.
```

Keep the list out of what you publish. Put it next to `AGENTS.md` outside the bundle directory, or on the working branch, and empty it before the change is merged. If it has to sit inside the bundle, leave it without frontmatter, so validators do not count it as a concept, and check what your publishing tools do with a file they cannot classify.

## What it cost, and when not to do this

Keeping the list cost little. The first agents used a median of 39 tool calls with the list instruction, against 36 without it. Resumed runs cost about the same with or without a list.

The list is only as good as what it names. A coarse line led to edits outside the plan, and a line that named a note without its text led to notes in other words.

Do not expect the instruction to keep the list current. None of our first agents deleted a line as it worked. In this test a list written once and never pruned still helped, and no step was applied twice.

You may not need it if every resumed session receives the original request or the plan in its prompt. In our test that worked as well as any list. If a branch and its pull request already carry the plan, they may do the same job; we did not test that.

For what a log records, see [In 16 changes, LLM log writers with the commit message kept the reason in 41 of 48 lines and those with the diff alone in 27; the gap came from 5 changes and missed our preset bar](../index-and-log/write-the-log-in-the-same-change.md). For handing leftovers to the next agent, see [Tell humans at the end of a session and agents at the start of the next](notify-at-the-right-moment.md).

## How we know

This is `measured`. We ran 45 sessions of one LLM agent at a low reasoning setting: 9 to make the cuts and 36 to resume them, against a key written before the runs. The list condition with only open steps was added after we saw that the first agents never pruned their lists, and is exploratory. We decided before the runs that the list would count as better only if at least 4 of 6 resumed runs ended with no error. The list as the first agents left it reached 0 of 6 by that key, or 3 of 6 if we set aside one error that every condition inherited from the first session, so the result is partial. The bundle, the request and the 13 steps are one fictional case. We cut sessions by replaying file writes, not by real disconnections or compaction. We did not test a branch or a pull-request checklist. Your numbers may differ.
