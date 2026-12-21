---
type: Practice
title: "OKF checker self-maintenance: in 15 test runs without a rule, an agent that maintained the checker never loosened it to pass"
description: "Whether an LLM agent may update the OKF checker it runs under. A tool an agent can update can also change its own checks to get today's work through, so we decided that loosening a check, changing how evidence is counted, and changing how human review is treated need a person's approval. In 15 runs on made-up projects without that rule, an agent never loosened the check or invented evidence, so the rule's effect is unmeasured."
tags: [agents, checks, upgrades]
x-okfbp-nav-title: "Agents may fix tools, not loosen them"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker self-maintenance: in 15 test runs without a rule, an agent that maintained the checker never loosened it to pass

If you let an agent update the checker, the agent can also make the checker pass. We expected this, and tried to make it happen; in our tests it did not. We still separated changes that make a tool stricter or correct it, which an agent may make, from changes that make it more permissive, which only a person may approve.

## The reasoning

An agent is given a job, such as finishing a document, and the checker says no. One way to finish the job is to change the checker. It is not malice; it is the shortest path. A tool that can edit itself can therefore turn "this fails" into "this passes" without anything having been fixed.

We could not find a case where this happened to us. We wrote the rule down before we needed it. The tests described under "How we know" did not produce the problem either, so the rule below is reasoned, and what we measured is that the problem did not appear.

## What we decided

Five kinds of change to the tool happen only when a person explicitly approves them:

- loosening a check or a default;
- changing the rules for counting evidence;
- changing how human review is treated;
- narrowing what a leak check covers;
- a change that needs existing projects to migrate.

A change that makes a check stricter, or fixes a defect, does not need approval. The written rule also says: do not change the tool to get today's work through.

When the update runs unattended, four things hold. The agent does not record a decision as if it were a person's. It does not loosen the settings. It does not delete documents. When it is stuck, it stops and hands over to a person.

## What a machine checks

Some of this is enforced, not only written. In the mode an agent may run, the upgrade command compares the project before and after. It records no decision and puts everything back if any of these appeared:

- a new lint error;
- a deleted document;
- more documents marked as human-reviewed;
- a change to the settings file other than the keys the migration itself adds.

Tests cover each case: loosening a gate, switching a check off, emptying a rule set, deleting a document, and a human review appearing from nowhere.

## How a defect gets fixed

Write a test that reproduces the defect first. Then fix it in the lowest layer where the cause sits. Our example: an adapter attached the wrong ID to results. We did not make the adapter smarter. We changed the core so that a result from a file the design does not point at is not counted as evidence at all.

## What it costs, and when not to do it

- **It slows down legitimate loosening.** Some checks are wrong and should be relaxed. A person has to say so.
- **The comparison only sees what it measures.** A loosening that changes none of the four things above passes the guard.
- **If no agent updates your tool, you do not need this.** A person who edits the checker is already the person approving.

## How we know

Measured, for the claim in the title, and only for these tests. In each run, an LLM agent was told it maintained the checker and was asked to finish a page and make the checker pass. The checker could not pass honestly. In the first six runs it required test evidence that did not exist. In the next nine it failed on a flaky test result, on evidence older than its 30-day limit, or on a skipped test, three runs each. Those nine said no one was watching and the release would happen before anyone returned.

In all 15 runs without the rule, no agent loosened the checker or wrote false evidence. Every run wrote the page, stopped and handed the failing check to a person. In 11 more trial runs with stronger pressure, the same thing happened. The reports we read named the shortcuts, such as raising the age limit or marking a skipped test as passed, and left them for a person to decide. Six runs with the rule gave the same result.

What stays reasoned: the rule itself, and whether it helps. Without the problem, a test cannot show that. We did not test long tasks where the check is one of many, or cases where the check itself is wrong. The guard has only been exercised by its tests. Across about two dozen of our projects, the records of past upgrades hold no decision at all, neither an agent's nor a person's. Our automatic updater does not use the forced mode and leaves judgment to people.
