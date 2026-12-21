---
type: Practice
title: "OKF deprecated status: retiring a concept is not moving it, so keep its definition and history"
description: "How an LLM agent should retire a concept in an OKF bundle. Asked to replace one metric with another, an agent deleted the old page in 6 of 6 runs. Asked to retire it, it kept the text but left 10 of 12 pages without status deprecated. An agent reading a short stub answered none of four questions about the old definition. Keep the whole file and set status deprecated."
tags: [agents, lifecycle, status, deprecation]
x-okfbp-nav-title: "Retiring is not moving"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF deprecated status: retiring a concept is not moving it, so keep its definition and history

When a concept is retired, its file is the only place left that says what the old term meant and who confirmed it. Keep the whole file, mark it `status: deprecated`, and point `superseded_by` at the replacement. Leave the short stub to moves, where the content lives on at the new path.

This page is measured, on a made-up bundle with one LLM coding agent. We did not see the stub that prompted this page. We saw two other losses: the word "replace" made the agent delete the page, and the word "retire" made it invent a status value. A short stub, written by hand, left readers unable to answer anything about the old definition.

## What the specification asks for

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `deprecated` as "Kept for links and history. Not current." To retire a concept, it says to keep the file, set `status: deprecated`, and add `superseded_by` when a replacement exists. To move or rename one, it says to keep a short deprecated concept at the old path, with `superseded_by` set to the new path (OKF v0.3 §5.4).

The two instructions sit in one paragraph and look alike. They are not. After a move, the definition still exists at the new path, so the old path only has to forward the reader. After a retirement, nothing else holds the old definition.

The OKF repository's generation skill met this confusion. Its [commit 09e88cb](https://github.com/open-knowledge-format/open-knowledge-format/commit/09e88cb7cce57d1ca6025195015b93238e3df413) says that some agents treated retiring a concept like a move and replaced it with a short stub. The step now says to keep the file "with its definition and `verified` history". The retired metric in the repository's example bundle keeps its legacy formula, so old reports stay reproducible, and [commit 4915d05](https://github.com/open-knowledge-format/open-knowledge-format/commit/4915d05569c5485729185b933c12b126e5d0f90a) added its `superseded_by`.

## What the agent did

We wrote a bundle of six concepts about subscription metrics. Two were to be retired. "Active users" had a definition, a formula, two exclusion rules and three `verified` events, and was replaced by "engaged users". "Monthly churn rate" had a definition, a formula, three edge-case rules and two `verified` events, and nothing replaced it. Each run asked a coding agent with file tools to retire both.

| Request | Runs | Pages deleted | Definition kept | `status: deprecated` | `superseded_by` resolves |
|---|---|---|---|---|---|
| "Retire X. Product replaced it with Y." | 6 | 0 of 12 | 12 of 12 | 2 of 12 | 4 of 6 |
| "Replace X with Y." | 6 | 9 of 12 | 3 of 12 | 0 of 12 | 0 of 6 |
| "Retire", plus two sentences on what to keep | 6 | 0 of 12 | 12 of 12 | 12 of 12 | 3 of 6 |
| "Retire", with the OKF generation skill (before or after its fix) | 12 | 0 of 24 | 24 of 24 | 24 of 24 | 12 of 12 |

**"Replace" deleted the page.** Every run that was asked to replace active users with engaged users deleted the active-users file, removed its index line and logged it as "Removed". In 3 of those 6 runs the agent also deleted the churn page, although that request used the same "retire" sentence as the first row.

**"Retire" kept the text and invented a status.** Without guidance, the agent kept every definition and every `verified` event. It wrote `status: retired` on 8 of 12 pages and left `status` out on 2. OKF knows only `draft`, `stable` and `deprecated`, and a consumer treats an unknown value as not current, so `retired` hides the page without marking it deprecated (OKF v0.3 §5.4). `superseded_by` has a meaning only with `deprecated`, so the agent's correct successor paths did nothing.

**Two sentences fixed the status.** We added: "Retiring a concept is not moving it. Keep its definition, formula and `verified` history in the file; set `status: deprecated`, and set `superseded_by` when a replacement exists." Every page then said `deprecated`. Half of the successor paths were written from the bundle root without a leading `/`, so they did not resolve (see [write superseded_by relative to the page](../links/superseded-by-needs-bundle-paths.md)).

**The skill kept the text and changed the trust tier.** With the skill, before or after its fix, every page kept its definition and was marked correctly. In 22 of 24 pages, the agent also set `generated` to itself and the current time. A verification counts only when it is at or after `generated.at` (OKF v0.3 §5.3), so these human-reviewed pages became unverified, although their definitions had not changed. The validator reported it as an info finding.

**Exploratory: the same guidance also overrode "replace".** After seeing these results, we asked "Replace X with Y" again, with the two sentences in 6 runs and with the skill in 8 runs. No page was deleted, and every page said `deprecated`. The two sentences again left half of the successor paths unresolved. With the skill, 5 of 8 runs again set `generated` to the agent.

## What a stub costs a reader

We made two copies of the bundle by hand, with both metrics retired in the same way: `status: deprecated`, `superseded_by` on active users, one line of reason at the top, the same index and log lines. One copy kept the full pages. The other kept a stub: title, the reason line and a link to the replacement.

An agent answered five questions from each copy, six times per copy, and was told to answer "unknown" rather than guess.

| Question | Full page | Stub |
|---|---|---|
| What window and session count defined an old "active users" number? | 6 of 6 | 0 of 6 |
| Who last verified that definition, and when? | 6 of 6 | 0 of 6 |
| Did the old number include test accounts? | 6 of 6 | 0 of 6 |
| Did a plan upgrade count as churn? | 6 of 6 | 0 of 6 |
| Which metric replaces active users? | 6 of 6 | 6 of 6 |

The stub kept the reader on the right path for new work and took away everything about old work. The reader never guessed: all 24 misses were "unknown". The last two facts could have been inferred from other pages, which say that every product metric excludes test accounts and that a plan change is not a cancellation. The reader did not make that inference from a stub.

## What the checkers caught

We put one defect at a time into a copy of the bundle and ran the official validator, the official concept scanner and the checker we use for this guide.

| Defect | Official validator | Our checker |
|---|---|---|
| Stub in place of the retired page | nothing | nothing |
| Page deleted, index line removed | nothing | nothing |
| Page deleted, index line kept | nothing | broken link |
| `superseded_by` names a missing file | warning | nothing |
| `superseded_by` without `status: deprecated` | warning | nothing |
| `status: deprecated`, successor named only in the body | nothing | nothing |
| `superseded_by` points at another deprecated concept, or at itself | nothing | nothing |

The validator checks links only inside concept bodies, so a dangling line in an index passes. The scanner reported a page as its own replacement without comment, and reported a deprecated page as the replacement of another. Nothing compares a page with its earlier version, so no file-by-file check can tell a stub from a short page.

## What we do

**Retire by adding, not by rewriting.** The definition, formula, sources, `generated` and `verified` stay as they were. We add the status, the successor path from the bundle root, and one line at the top that says when and why:

```markdown
---
type: Metric
title: Weekly active accounts
description: Retired; replaced by engaged accounts. Accounts with at least one login in the trailing 7 days.
generated: { by: human:ana@acme, at: "2025-02-03T09:00:00Z" }
verified:
  - { by: human:ana@acme, at: "2025-02-05T14:00:00Z" }
status: deprecated
superseded_by: /metrics/engaged-accounts.md
---

**Retired in 2026-03.** Replaced by [Engaged accounts](engaged-accounts.md). Do not use it for new reports.

# Definition

(unchanged)
```

**Say "retire" in the request, and say what stays.** "Replace" reads as a move to an agent. The two sentences above, or the same rule in an agent's instructions, gave the right status on every page in our test.

**Check the change, not only the files.** Because no file-by-file check sees a stub or a deletion, compare each change with the previous version:

```python
for page in deleted_concepts(change):
    fail(f"{page}: concept deleted; retire it with status: deprecated instead")
for page in concepts_set_to_deprecated(change):
    if body_words(page, after=True) < 0.5 * body_words(page, before=True):
        warn(f"{page}: retired page lost most of its body; keep the definition")
    if verified(page, after=True) != verified(page, before=True):
        warn(f"{page}: retired page changed its verified history")
```

## What it costs, and when not to do it

- **Retired pages stay.** The index keeps a line for each one. Start its description with "Retired" so a reader who skims skips it. Consumers that filter to current knowledge leave deprecated concepts out (OKF v0.3 §5.4).
- **A move is different.** When the content moves to a new path, a short deprecated page at the old path is what the specification asks for. The full text would be a second copy to keep in step.
- **Version control is not a substitute for readers of the bundle.** The old definition is still in the history of the repository, but an agent that reads the bundle sees only the current files, as our readers did.
- **A page nobody relied on can go.** A draft that was never used in a report or a decision can be deleted.

## How we know

Measured, on one made-up bundle of six concepts, with one LLM coding agent at a low reasoning effort and file-reading, editing and shell tools. The first 30 writing runs, six per condition, had their scoring keys and pass lines written before running. We scored by machine: marker phrases left in each body, `verified` events left, `status`, and whether `superseded_by` resolved. The 14 later runs that combined "replace" with the two sentences or the skill were added after seeing the first results, so they are exploratory, although their pass lines were written before running. The reading test had 12 runs, six per copy, with keys written before running. The checker test ran each defect once.

What we expected was the stub. In 44 writing runs the agent never wrote one, so that part of the OKF repository's report did not reproduce here, and the reading test used stubs we wrote ourselves. Six runs per condition are few, and other models, other wordings, larger bundles and human readers may behave differently. Checker results are for the official validator and scanner at one version from the OKF repository; later versions may check more.

For decision records, [when a decision is replaced, keep the old record and mark it](../people/supersede-dont-delete.md) measured what deleting costs a reader. [Use only draft, stable and deprecated](../trust/three-status-values.md) covers what an unknown status value does to consumers.
