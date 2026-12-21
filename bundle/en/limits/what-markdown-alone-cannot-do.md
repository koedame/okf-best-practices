---
type: Concept
title: "OKF vs plain Markdown: in a small test repository, an LLM agent missed none of 39 follow-up edits with a checklist alone, and none of 39 with a check added"
description: "What plain Markdown cannot do without OKF frontmatter or a check. In a made-up configuration repository of about ten files, an LLM agent made the same 12 changes with a checklist alone and with a check added, and missed none of 39 follow-up edits either way. That a checklist alone cannot stop a change did not reproduce there. From our own work, we found six problems that prose and Markdown structure could not solve without frontmatter or a check. They are: knowing what exists, a checklist that cannot stop a change, untyped links, tables that must be complete, dependencies guessed from paths, and state that lives outside any page."
tags: [markdown, limits, checks]
x-okfbp-nav-title: "What Markdown alone cannot do"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF vs plain Markdown: in a small test repository, an LLM agent missed none of 39 follow-up edits with a checklist alone, and none of 39 with a check added

We measured one claim of this page with an LLM agent as the editor: that a checklist alone cannot stop a change. In this setting it did not reproduce. With a checklist alone, the agent made every follow-up edit that four kinds of configuration change needed, 39 of 39. With a check added, it also made 39 of 39. In this setting, nothing was missed without the check. The rest of the page is what happened to us, and it is not counted.

## What we measured: a checklist alone, and a checklist with a check

We built a made-up configuration repository of about ten files: hosts, an allowlist, two services, one job, a page listing where state is kept and who reads it, and a four-item checklist for configuration changes. Three of the checklist items are the real misses described below under "A checklist cannot stop a change", and the fourth asks you to update the state page.

The agent got four kinds of change, one per conversation: move a service to a new host, move a job to another host, add a service on a new host that reads another service's file, and rename a file that another service reads. Each change needs between one and six follow-up edits, such as adding the new host to the allowlist or pointing a reader at the file's new place. That makes 13 follow-up edits per set of four changes.

We ran each change three times in two copies of the repository. In one, the README named no checklist; the checklist was in the docs folder. In the other, the README also told the agent to run a check before finishing, and the check reported each missing follow-up edit. A script compared the final files with the expected edits.

| Copy | Changes | Follow-up edits needed | Missed |
|---|---|---|---|
| Checklist alone | 12 | 39 | 0 |
| Checklist and a check | 12 | 39 | 0 |

Before the runs we wrote down that the claim does not reproduce if the checklist-alone copy missed no more than 2 edits beyond the copy with the check. It missed none. In trial runs, the agent also made every edit when the README pointed to the checklist. The repository was small enough to read whole in two to four tool calls, and the agent read the state page every time. So this says nothing about people, or about a repository too large to read at once.

## What happened to us

A well-written page tells a careful reader what they need. It cannot tell a tool what kind of page it is, prove that a list is complete, or stop a change that makes it wrong. Six times, prose and Markdown structure were not enough, and we added frontmatter, an index, or a check.

The evidence in these six sections is mixed: some items have a measured part, some happened to us, and some are design decisions. Each section says which.

### Knowing what exists

**What we tried.** Folders of plain Markdown pages, each with a good first paragraph.

**What was missing.** To answer "do we have a page about this?", a reader or an agent had to open pages one by one or search for words they had to guess. Nothing listed the pages with one line about each.

**What we added.** Every page got `type`, `title` and `description` in frontmatter (OKF v0.3 §4.1), and every directory became a bundle with an `index.md` that lists each page as `* [Title](path) - description` (OKF v0.3 §8). A checker we wrote fails any page that cannot be reached from an index and prints the exact line to add. One index lists about 1,000 reference cards in about 1,000 lines, and each description carries the words a reader would search for, so reading the index is often enough to find the card. Evidence: this is how we run today, and the index line counts are measured. See [every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md) and [descriptions make the index a lookup](../index-and-log/descriptions-make-the-index-a-lookup.md).

### A checklist cannot stop a change

**What happened.** In one day of moving services between machines, three steps were missed in a row: a service could not read a marker file another machine wrote, a job read an old record left on the previous machine, and an allowlist missed a new entry.

**What we wrote, and what it could not do.** We wrote a checklist for configuration changes, and made each item's example one of those real mistakes. A checklist works only when someone opens it at the right moment. Prose rules had already gone unread at the wrong moment elsewhere in our work, so we did not expect this one to be different.

**What we added.** The design pages that describe the configuration keep a hash of each configuration file they cover, and the test run fails when a file changes and its page does not. The checklist is now the place you go when the test stops you. Our order for any rule is: change the design so the mistake cannot happen, then an automated check that blocks the change, then a test, and prose last. Evidence: the misses happened to us; pairing the checklist with a check was a decision, so we cannot show what the checklist alone would have caught. See [enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md).

Our agent test of this, described at the top of the page, found no misses with or without the check.

### A Markdown link cannot say what kind of relation it is

**What we tried.** Links in the body between requirements, designs and tests.

**What was missing.** The specification defines a link as an untyped, directed relationship (OKF v0.3 §2). `[REQ-0012](../requirements/REQ-0012.md)` cannot say whether the page derives from REQ-0012, verifies it, or mentions it in passing.

**What we added.** Our traceability tool keeps the typed relation in an extension key and generates plain Markdown links in a marked block at the end of the body, so generic tools still see the edges. Neither half works alone: the body cannot hold the type, and generic tools do not read the extension key. Evidence: a design decision; the second half was measured (five tools, none read the relationships from the extension key). See [generic tools ignore your extensions](generic-tools-ignore-your-extensions.md).

### A table that must have every cell filled

**What we tried.** State-transition tables, decision tables, boundary-value tables and permission tables, written as GFM tables (OKF v0.3 §4.2).

**What was missing.** Markdown has no way to say "every cell of this table must be filled". An empty cell, a `-` and a `?` all render as ordinary content.

**What we added.** A marker comment on the line before the table. The linter of our traceability tool reports empty cells in marked tables only, with the marker's line number, the count of empty cells, and the row and column names of the first five empty cells. Tables without the marker, and tables inside code blocks, are ignored.

```markdown
<!-- acme-require-all-cells -->
| State \ Event | submit | approve | reject |
|---|---|---|---|
| draft | review | - | ? |
| review | - | approved | draft |
```

```text
acme-lint warning: design/order-states.md, table at line 12 has 3 unfilled cells
  draft/approve, draft/reject, review/submit
```

Evidence: a design decision. The gap in Markdown was measured: we gave a table with an empty cell, a `-` and a `?` to three Markdown renderers. Two rendered all three as ordinary cells, with no warning, and kept the marker as an invisible HTML comment. The third, a CommonMark renderer with default settings, did not render the table as a table at all. In a second round we checked the added half with our linter, on four tables. It reported the marked table with its 3 empty cells by row and column. It said nothing about the same table without the marker, the marked table inside a code block, or a marked table with every cell filled.

### Dependencies guessed from paths in the body

**What we tried.** A staleness detector that needs no frontmatter. It treats any existing repository path written in a page's body as a dependency, and flags the page when one of those files changes after the page was last edited.

**What was missing.** We replayed about five months of history, about 2,200 commits, against about 1,400 known cases where a page was fixed after a file it mentioned changed. The detector caught 54.2% of them at the moment of change, and 89.1% when we left out pages that had been edited in the same commit as the file. Two gaps came from the body itself. A page that names a file only by its base name, without the path, was missed: about 120 such cases in the sample. And a page that mentions a file that changes every day is flagged every day, even after someone checks it and decides it is fine.

**What we added.** No hash in frontmatter: listing sources and hashes on every page produced the same candidates as reading the body, so we did not touch about 220 pages to add them. Instead we accepted the gaps, sent warnings to a weekly review rather than blocking, and made "remove the path from the body" one of the allowed fixes for a page that is flagged too often. Evidence: measured, once, on our own history. See [staleness from history](../staleness/staleness-from-history.md).

### State that lives outside every page

**What we tried.** One page per service, each describing that service well.

**What was missing.** The three missed steps described under "A checklist cannot stop a change" had one root: no page said which machine holds a given piece of state and who reads it. Each page was right about its own service. The fact that crossed pages was written nowhere.

**What we added.** One page that lists every place state is kept and who reads it, and a first checklist item that asks you to list the files a change will read or write before you start. The page sits behind the same configuration-hash check, so it cannot quietly fall behind. Evidence: this happened to us.

## How we know

Measured, for the claim in the title. We used one made-up repository of about ten files, one model as the editor, four kinds of change, three runs of each in two copies, scored by script against a line written before the runs.

The six sections are experienced. Four of them have a measured part, listed in their sections. The checklist misses and the state that lived outside every page each happened once, to people. The checklist arrived together with its check, so there was never a period of the checklist alone to count. The agent test does not reach that claim about people.

Still to measure: a small team working through about 30 configuration changes with the checklist alone and about 30 with the check, counting missed follow-up edits in each period. For an agent, the same changes in a repository of several hundred files, too large to read at once, at least five runs each.

## What these have in common

The body is for people to read. When a tool must know the kind of a page, the kind of a link, or whether something is complete, the body cannot say it, and a rule written in prose cannot enforce it. Add the fact to frontmatter, or add a check that reads a marker you place in the body. The companion page is [what frontmatter alone could not do](what-yaml-alone-cannot-do.md).
