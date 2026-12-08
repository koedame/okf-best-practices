---
type: Practice
title: When a decision is replaced, keep the old record and mark it
description: Deleting or rewriting an old decision record loses the reasoning that was in force. Keep it, set status to deprecated with superseded_by when the whole record is replaced, and say in one line which parts still stand when only some are.
tags: [decisions, status, lifecycle, people]
x-okfbp-nav-title: "Supersede, don't delete"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# When a decision is replaced, keep the old record and mark it

A new decision does not erase the old one. People and agents will still find the old record through links, search and history, and they need to know at once that it no longer holds and where to look instead. We keep every replaced decision record, mark it with the specification's `status` and `superseded_by`, and write one line saying what is still alive.

## What happened

Of our roughly 220 decision records, 14 are now marked deprecated, and 6 more say in one line that only part of them was replaced. Two cases from the same few weeks show the two forms.

**A partial replacement.** An earlier record had six decisions. The first was "do not move our documents to OKF". Within a week, a new record reversed that one decision, and the other five, about how staleness is detected, stayed in force. Deleting the earlier record, or marking it deprecated as a whole, would have hidden five live decisions.

**A full replacement.** A record that made a check block the end of a working session was replaced, a few days later, by a record that made the same check notify instead (see [use the tooling to show problems before you use it to block work](visibility-over-enforcement.md)). Nothing in the old record still applied.

## What we did

### Whole record replaced: deprecated and superseded_by

The specification gives `status` three values, `draft`, `stable` and `deprecated`, and `superseded_by` names one path that replaces a deprecated concept (OKF v0.3 §5.4). We set both on the old record and left its body as it was.

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by` is a path field. A path without a leading `/` resolves from the directory of the file that contains it; a leading `/` resolves from the bundle root (OKF v0.3 §6, §6.2). Write it relative to the old record. We first wrote these paths from the repository root, which is neither form; the official validator warned on ten of them, and one pointed to a file that did not exist. See [superseded_by needs bundle paths](../links/superseded-by-needs-bundle-paths.md).

### Part of a record replaced: say what still stands

`status` describes a whole concept, so it cannot say "decision 1 is replaced, decisions 2 to 6 stand". We did not mark the old record deprecated. We wrote one line at the top of its status section, and updated its `description` so the index says it too:

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

The new record names, in its own status section, exactly which earlier decision it replaces.

### Moving or deleting a concept

The same idea applies to any concept, not only decisions. When you move or delete a concept, the specification says to leave a short deprecated concept at the old path (OKF v0.3 §5.4), so links that point there still land somewhere that explains what happened.

Test records follow the same idea. In one project with a physical device, a fix was meant to make the device easier to find on the network, and the before-and-after test on the device showed no improvement. The run was recorded as a fail and kept. The cause was written down, the fix was taken out, and the next version's passing run was recorded beside the failed one. Anyone reading the test records sees what was tried, why it failed and what replaced it. See [Record who set up, ran and judged each test on a physical device](../trust/record-who-judged-a-physical-test.md).

## Why not delete

- **The reasoning stays readable.** The old record says what was known and assumed when it was decided. If it also lists what was not verified, a reader can see which assumption later failed (see [give every decision record a section for what you did not verify](write-down-what-you-did-not-verify.md)).
- **Links keep working.** Other pages, commit messages and issues cite the old record by number. Our 14 deprecated records are cited by number in about 100 other files and 27 commit messages. Deleting them would have turned all of those into dangling references.
- **Readers can filter.** A status value a consumer does not know is not treated as stable, and `deprecated` drops a concept out of current knowledge (OKF v0.3 §5.4). Agents that respect `status` skip the old record unless asked about history.

## What it costs, and when not to do it

- **More files.** Replaced records accumulate in the index. Their descriptions should begin with "Replaced" so a reader skimming the index skips them.
- **Partial replacements need care.** The one-line note is easy to forget and impossible for a checker to verify. Review it as part of the new decision.
- **Marking is easy to skip.** Some of our records that were retired entirely say so only in their status section and have no `status` key, so a tool that filters on `status` still treats them as current. Outside decision records we did worse: since adopting the format, we deleted about ten other concepts, such as design documents for retired machines and their tests, without leaving a deprecated page at the old path.
- **Not for drafts.** A record that was never accepted can be deleted or rewritten; nobody relied on it.

## How we know

Experienced, with counts. We have used both forms. Among our roughly 220 decision records, 14 are marked `status: deprecated`, 12 of them with a `superseded_by` that resolves to an existing file, and none has ever been deleted. The citation counts above are how many references a deletion would have broken, not breakage we saw. The path mistake in `superseded_by` was found by running the specification's official validator over our bundles: it warned on ten records, and one pointed to a file that did not exist. We did not measure whether readers who reach an old record go on to the new one. Your numbers may differ.
