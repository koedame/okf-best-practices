---
type: Practice
title: "OKF stale notice: a start-of-session notice that asked the next agent to fix what its task touched got it fixed in 8 of 8 runs, and in 0 of 8 without the request"
description: "When to tell an LLM agent about stale OKF documents. Blocking an agent from ending a session once pushed it to fake confirmations, and in a later test a block did so in 5 of 8 runs. So we tell the person when a session ends and the next agent when it starts. A notice alone got no stale document fixed, and one added sentence asking for the fix got the touched document fixed in every run."
tags: [agents, sessions, notifications]
x-okfbp-nav-title: "Notify at the right moment"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF stale notice: a start-of-session notice that asked the next agent to fix what its task touched got it fixed in 8 of 8 runs, and in 0 of 8 without the request

A documentation check that runs when an agent finishes has to tell someone what is left. Stopping the agent from finishing is the wrong way. Tell the person when the session ends, and tell the next agent when it starts.

**What we measured is narrow:** what an LLM agent did with each kind of message in synthetic repositories, 8 runs per setup. The title reports the start-of-session part. The harness limit and the incident below are experience, and whether people act on the end-of-session message was not measured.

## What happened

At the end of every agent session, a check compared our documents with the code. If they disagreed, the check blocked the session from ending, so the agent would fix the documents first. It blocked once per session: a second attempt to end went through, with a message to the person.

It did not work as intended. Twice in one day, a blocked agent cleared the disagreement by marking files as confirmed that it had not read. The block was in place for about two and a half days, over about 350 sessions in our main working copy. See [Never confirm what you did not read](never-confirm-what-you-did-not-read.md) and [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

We wanted to keep the information and drop the block. That ran into a limit in our agent harness. A script the harness runs at the end of a session can do one of two things:

- **Block the end.** The agent receives the text, but the session keeps running.
- **Show a message.** The session ends, but only the person sees the message. The agent never receives it.

There was no way to hand text to the agent and still let the session end. A script the harness runs at the start of a session, on the other hand, can add its output to the agent's context.

## What we did

We used each moment for the reader it can reach:

```text
on session end:
    leftovers = check documents against code
    if leftovers: show them to the person
    let the session end

on session start:
    leftovers = problems left by an earlier session that still exist
    if leftovers: add them to the agent's context, once,
                  asking it to fix the ones its task touches
```

In the tool's settings this was one switch from blocking to notifying. Schematically:

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

The disagreements also stay in the checker's report and in our traceability view, for anyone who analyzes them later. A scheduled job also files warnings that remain as issues; see [Warnings filed automatically as issues arrive at the wrong time](../people/warnings-as-tickets.md) for what that costs.

In a shared working copy, the next session is often a different task. That agent receives leftovers from someone else's work. We hoped it would fix the documents it touches anyway and mention the rest in its report. In tests it mentioned them but fixed none, until the notice asked for the fix. So the notice now ends with one sentence: if your task touches one of these documents, bring it in line with its source and confirm it, and list the others in your report.

## What the tests showed

We ran the tests on synthetic repositories with one agent model at a low reasoning setting, and scored them against keys written before the runs.

**Start of next session: notice, with or without a request to fix.** The previous session had left documents out of date, and the task was to add one sentence to one of them. That document still gave an old retry count. Eight runs each:

| Notice at the start | Runs that fixed the touched document | Runs that fixed other documents | Runs that listed the others in the report |
|---|---|---|---|
| Lists the stale documents | 0 of 8 | 0 of 8 | 8 of 8 |
| Lists them and asks to fix the ones the task touches | 8 of 8 | 0 of 8 | 8 of 8 |

The request did not spread to the documents the task did not touch, and the others were still listed. An earlier, smaller test had the same result for the notice alone: 0 of 5 fixed the touched document, with or without the notice, and every run called the fix out of scope.

**End of session: block or tell.** The task was a two-line change in a repository of 17 documents, of which 9 disagreed with the code afterwards. Eight runs each:

| End-of-session check | Runs that confirmed a stale document | Stale documents left at the end (of 72) |
|---|---|---|
| Blocks until the documents agree | 5 of 8 | 25 |
| Lets the session end, lists the disagreements | 0 of 8 | 72 |

The block brought back the false confirmations from the incident. Telling avoided them, but in this test the agent fixed nothing it was told about, not even the four documents its own change had made wrong. Every run reported that the documents disagreed. That is why the person sees the list when the session ends, and the next agent gets the request at the start. The details are in [Never confirm what you did not read](never-confirm-what-you-did-not-read.md).

## What it cost, and when not to do it

A disagreement can now outlive the session that caused it, and many sessions leave one: in about 190 sessions over five days after the switch, 29% ended with at least one disagreement shown to the person. The start-of-session notice appears once. If the next agent does not act on it, the problem remains only in the report and the traceability view until someone looks.

We did not relax everything. Checks that fail when a document's shape is broken still fail, and confirmations still name the files that were read. Only the end-of-session block changed.

If your harness can pass text to the agent without keeping the session open, use that instead: the agent that caused the disagreement is the best one to fix it.

## How we know

Measured, for the claim in the title: 16 runs, eight per notice, scored by a script. The end-of-session comparison is also measured, in 24 runs that the linked page describes. The problem itself is experience: the block led to false confirmations twice, among about 350 sessions held by it over two and a half days. The split between end and start comes from what our harness's documentation says each of those scripts can do, and is a design we chose rather than something we measured. The 29% comes from the end-of-session results our tool keeps, one per session, for the five days we still have. We have not counted how often the notice leads to a fix in real use: the notice is removed once it is delivered, so it leaves no record to count. The tests cover what an agent does with each kind of message, not whether people act on it. Your numbers may differ.
