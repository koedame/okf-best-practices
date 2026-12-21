---
type: Practice
title: "OKF exclusions: leave files that another tool reads in its own format outside the bundle"
description: "Which Markdown files to keep out of an OKF bundle when you migrate: agent rule files, instruction files and other files a tool reads in a fixed shape. In a trial, OKF frontmatter and an index on our agent's rule files grew its always-loaded context from about 65 KB to about 90 KB."
tags: [adoption, scope, agents]
x-okfbp-nav-title: "Files that stay outside"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF exclusions: leave files that another tool reads in its own format outside the bundle

Before you migrate, list the Markdown files that some tool already reads in a fixed shape, and leave them out of every bundle. If a tool reads a file in its own format, what you add for OKF reaches that tool too. OKF frontmatter adds text to every call that loads the file. An `index.md` beside the files is loaded as one more file, and whatever it says about the other files reaches every call, including rules meant only for some paths.

## What happened

Our repository held three kinds of Markdown besides documentation:

- **Rule files for a coding agent**, in a directory whose name starts with a dot. Each had its own frontmatter key that told the agent which source paths the rule applies to. The agent loaded some of them on every call.
- **A top-level instruction file** that the agent read at the start of every session.
- **Skill files** for the agent, with their own required frontmatter keys.

In an earlier experiment we had put an `index.md` in the rule directory and added OKF frontmatter to the rules. The text the agent loads on every call grew from about 65 KB to about 90 KB, counting whole files. Without the frontmatter it was still about 75 KB; the index alone added about 8.7 KB. An existing test that capped that context at 65,000 bytes failed, even with only a hash list added to each page.

## What we did

We kept all three out of OKF. Their frontmatter stayed in the shape the agent expects, and no `index.md` went into the rule directory.

The specification already excludes the dot directory: files and directories whose names start with `.` are not part of a bundle ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). The top-level instruction file sat outside the documentation directories that became bundles. So the boundary fell where the specification and our layout put it, and we wrote it down so nobody would "fix" it later.

```
.agent/rules/          outside: dot directory (OKF v0.3 §3.2), own frontmatter keys
.agent/skills/         outside: dot directory, own frontmatter keys
AGENT.md               outside: read on every session, not under a bundle
docs/how-to/           bundle
docs/decisions/        bundle
```

To decide for a file, ask who reads it and in what shape:

| Question | If yes |
|---|---|
| Does a tool parse its frontmatter with keys of its own? | Keep it outside, or keep it in the bundle without frontmatter (see below). |
| Is it loaded into an agent's context on every call? | Keep any `index.md` away from it. |
| Is it copied or sent somewhere as plain text? | See [Frontmatter breaks exports](frontmatter-breaks-exports.md). |

A file that must stay inside a bundle directory but cannot take OKF frontmatter can stay there as a non-concept: a `.md` file without `type` is skipped by consumers (OKF v0.3 §3.2). Record why in a table, so the next person knows it was deliberate; see [Exclusions need reasons](exclusions-need-reasons.md).

## Two more kinds of file that other bundles kept out, or did not

Tool formats are not the only reason to keep files out. Two of about 20 project bundles we later looked at show two more.

**Secrets, binaries and host operations.** A project with a physical device needed the location of its signing keys, the firmware distribution source, flashing steps, certificates, a bootloader workaround and a few measurement scripts. It put all of them in a separate private folder next to the bundle, not in the bundle. Its bundle of 90 files holds no secrets, binaries or operating procedures, so the bundle can be read, copied and checked without exposing any of them. The cost is a second place with no checks: the folder's own entry page carries OKF frontmatter but belongs to no bundle, and the bundle's documents do not link to it; the connection shows up only in commit messages.

**Records and charts that a tool writes every day.** The largest bundle (about 1,400 documents) took in the results of a nightly check: the past results were imported once, and since then a script adds one document per day, rewrites a summary page and adds SVG charts. When we counted, about a week after the import, the bundle held 30 daily documents and about 2,350 chart files, 99 MB in total, six times the size of all its Markdown (15.9 MB) and over 60% of its files. The summary page the tool rewrites is the most-changed document in the bundle, with 16 changes. Nothing broke, but anyone who clones, searches or measures that bundle mostly handles the tool's output. If a tool writes on a schedule, decide before the first run whether its output is documentation or data that belongs somewhere else.

## What it cost, and when not to do this

- **The agent's rules are invisible to OKF tools.** A consumer reading our bundles does not see how the agent is told to behave. We accepted that; the agent reads its rules directly.
- **Two conventions live in one repository.** Contributors need to know which Markdown files are OKF and which are not. The dot-directory rule makes most of that visible from the path.

If no tool reads your Markdown in a fixed shape, you have nothing to keep outside. If you want an OKF consumer to see your agent's rules, publish a separate copy into a bundle rather than changing the files the agent loads. Why an index in always-loaded context is a problem in its own right is on [Indexes in always-loaded context](../index-and-log/indexes-in-always-loaded-context.md).

## How we know

Measured, for what OKF files do to what the agent sees; we never ran the agent with an index in its rule directory in daily use. We decided before migrating. The byte counts come from one measured experiment: about 65 KB before, about 73 KB with a hash list added to each page, about 90 KB with full OKF frontmatter, links and two index files. Your agent's loading rules and limits will differ.

This part we measured again later, on today's files: we copied the always-loaded set (28 files, about 65 KB) and applied the same rule the agent uses to decide what it loads on every call. Adding OKF frontmatter to every rule file (about 90 files) raised the always-loaded text by 11.0% and left the set of loaded files unchanged, because the agent decides by whether a rule names the source paths it applies to, and OKF keys do not change that. An `index.md` with one line per rule became a 29th always-loaded file and raised the text by 35.3%; both together by 46.3%. The descriptions in that index were short stand-ins of about 70 characters, so a hand-written index would likely be longer. Then we ran the agent itself. In a throwaway project we gave it two rule files: one loaded on every call, and one limited by its own frontmatter key to source paths that did not exist. Each held a codeword, and we asked the agent to list every codeword it could see, 3 runs per layout. As it was, it saw only the every-call codeword, 3 of 3 times. With OKF frontmatter added to both files, it was the same, 3 of 3: the OKF keys did not break the agent's own key. With an `index.md` in the rule directory whose line for the limited rule summed it up, the agent saw that rule's codeword in 3 of 3 runs, with or without the frontmatter. The test used one agent version and two made-up rules, and we wrote the codeword into the index line on purpose, to stand for an index description that summarizes its file.

The two other cases come from counting files and sizes in those bundles and their history. We listed the private folder by file name only and did not open its contents. For the daily records we counted files, bytes and commits per document; we did not measure whether the size slowed any tool down.
