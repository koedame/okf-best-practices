---
okf_version: "0.3"
title: OKF Best Practices
description: "Field-tested practices for the Open Knowledge Format (OKF): what worked, what failed, and why."
license: CC-BY-4.0
---
# OKF Best Practices

Field-tested practices for the Open Knowledge Format (OKF): what worked, what failed, what it cost, and how we know.

This is an unofficial, community-maintained guide. The OKF specification is the normative source; where this guide
and the specification disagree, the specification wins.

Koedame, a developer community, publishes it. We adopted OKF so that tools could trace and search our documents, and we publish what we learned in the hope that what other teams learn from using OKF comes back to us too.

The practices give tools the checks that have one right answer, give LLM agents the reading and drafting, and leave decisions and reviews to people, all on the same files. See [In one test bundle, a checker and an LLM agent together found about 19 of 20 planted defects, the checker alone 10 and the agent alone about 18](/start/people-agents-and-tools-share-one-file.md).

## Checklist

- [OKF best practices checklist: 16 practices from one team's measurements](okf-best-practices-checklist.md): A checklist of 16 OKF best practices, from adopting the Open Knowledge Format to keeping a bundle true, each with the number we measured and a link to its page.

## Start here

- [Start here](/start/index.md): What OKF is, what the specification leaves to you, what a tool can build on it, what it gained and cost one team, answers to the worries that come before adopting, when to skip it, and how to build a first bundle. Read these before the practice pages.

## Adopt

- [Adopting OKF in an existing repository](/adopt/index.md): How we decided to adopt OKF and moved a few hundred existing pages into bundles without breaking what already depended on them. Read these before you convert anything.

## Write a bundle

- [Frontmatter](/frontmatter/index.md): The specification requires one frontmatter key; which other keys a page must carry is yours to decide. These pages cover which keys we made mandatory, how we added them to pages that already had frontmatter, and what went wrong around types, descriptions and migration commits.
- [Index and log](/index-and-log/index.md): In OKF, `index.md` lists what a directory holds and `log.md` records what changed, and the specification makes both optional. These pages cover how we kept every page reachable from an index, what our indexes and log cost as they grew, and where they went wrong.
- [Links and dependencies](/links/index.md): OKF links are untyped and point one way, and every path resolves inside the bundle: from the page's own directory, or from the bundle root when it starts with a slash, never from the repository root or from the application that displays the page. These pages cover what went wrong when we treated links as more, or less, than that.
- [Trust and lifecycle](/trust/index.md): OKF lets a page say where it came from, who checked it, whether it is current and when to look again, and all of it is optional. These pages cover where we wrote those fields, where we left them out, and what happened when agents edit and check pages.
- [Extensions](/extensions/index.md): How to add your own frontmatter keys without breaking other consumers, other tools or your own pages later. Read these before your tool writes its first `x-` key.

## Keep it true

- [Checks](/checks/index.md): How to write the checks that keep your own bundle rules true, for people who build the checker themselves. Each page includes a sketch of the check, its output or its CI step.
- [Staleness](/staleness/index.md): How we detect pages that have fallen behind what they describe, how precise that detection was, and how strongly each kind of document should warn.
- [Agents](/agents/index.md): What happened when LLM agents read and wrote our OKF bundles: what structure did not change, and which checks, roles and notices kept the records honest.
- [Versions](/versions/index.md): OKF is not at 1.0 and has broken compatibility between minor versions. These pages cover what changed, how tools keep up, and how to upgrade safely.

## Know the edges

- [Limits](/limits/index.md): What frontmatter and the Markdown body could not do by themselves, and what we added: a checker, a body block, or a marker that a linter reads. Read these before you expect the format to enforce anything.
- [Compare](/compare/index.md): How OKF relates to RAG, keyword search, plain Markdown, a wiki and the LLM Wiki pattern. Each page states what the alternative is better at before it states where OKF fits.
- [Scale](/scale/index.md): What happened as our bundles grew to about 3,000 files: where the time went, what we measured before fixing it, and what kept the work manageable.
- [People](/people/index.md): How people and agents use the bundle day to day: what to block and what to show, what a human confirmation means, how warnings reach people, and how decisions are recorded and replaced. These are habits of a team, not features of a tool.

## About this guide

- [About this guide](/meta/index.md): How this guide is maintained, how it speaks, how strongly each page knows what it claims, and what its terms mean. Read these if you want to judge a page before you act on it.
