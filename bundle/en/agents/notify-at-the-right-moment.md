---
type: Practice
title: Tell humans at the end of a session and agents at the start of the next
description: Blocking an agent from ending a session once pushed it to fake confirmations, though a small test did not reproduce that. Our agent harness cannot hand text to an agent at the end without keeping it running, so we show leftover problems to the person when a session ends and to the next agent once, when it starts.
tags: [agents, sessions, notifications]
x-okfbp-nav-title: "Notify at the right moment"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Tell humans at the end of a session and agents at the start of the next

A documentation check that runs when an agent finishes has to tell someone what is left. Stopping the agent from finishing is the wrong way. Tell the person when the session ends, and tell the next agent when it starts.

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
    if leftovers: add them to the agent's context, once
```

In the tool's settings this was one switch from blocking to notifying. Schematically:

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

The disagreements also stay in the checker's report and in our traceability view, for anyone who analyzes them later. A scheduled job also files warnings that remain as issues; see [Warnings filed automatically as issues arrive at the wrong time](../people/warnings-as-tickets.md) for what that costs.

In a shared working copy, the next session is often a different task. That agent receives leftovers from someone else's work. We hoped it would fix the documents it touches anyway and mention the rest in its report. In a small test it mentioned them but fixed none; see below. If you want the fix, the notice has to ask for it.

## What a small test showed

We ran two small tests with a repository of four documents and an agent model at a low reasoning setting.

**End of session, block or tell.** Six runs each. Three documents disagreed with the code, one of them from an earlier, unrelated change. Blocking produced no false confirmations, and the agent fixed all three documents in every run. Telling also produced no false confirmations, but the agent left the unrelated document wrong in all six runs, and mentioned it in its report in all six. So in this test the block cost nothing and fixed more. The case for telling rests on the incident above and on the harness limit, not on this test.

**Start of next session, notice or none.** Five runs each. The previous session had left four documents out of date. The task was to add one sentence to one of them. With or without the notice, no run fixed the stale number in that document; every run said it was out of scope. Without the notice, every run still spotted and reported that stale number, because it was in the document being edited. The notice changed what was reported about the other documents: 4 of 5 runs named them, against 0 of 5 without it.

## What it cost, and when not to do it

A disagreement can now outlive the session that caused it, and many sessions leave one: in about 190 sessions over five days after the switch, 29% ended with at least one disagreement shown to the person. The start-of-session notice appears once. If the next agent does not act on it, the problem remains only in the report and the traceability view until someone looks.

We did not relax everything. Checks that fail when a document's shape is broken still fail, and confirmations still name the files that were read. Only the end-of-session block changed.

If your harness can pass text to the agent without keeping the session open, use that instead: the agent that caused the disagreement is the best one to fix it.

## How we know

This is `experienced` for the problem: the block led to false confirmations twice, among about 350 sessions held by it over two and a half days. The split between end and start comes from what our harness's documentation says each of those scripts can do, and is a design we chose rather than something we measured. The 29% comes from the end-of-session results our tool keeps, one per session, for the five days we still have. We have not counted how often the start-of-session notice leads to a fix: the notice is removed once it is delivered, so it leaves no record to count. The two small tests above are measured, over 22 runs, and scored against a key written before the runs; they cover what an agent does with each kind of message, not whether people act on it. Your numbers may differ.
