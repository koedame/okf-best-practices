---
type: Pitfall
title: "OKF template type: a page copied from a template keeps type Template"
description: "Why a page copied from an OKF template can keep the wrong type: if your template file is itself a concept with type Template, the copy starts with type Template and nothing in the specification complains. Tie the expected type to the directory, and have the check name the line to change."
tags: [frontmatter, type, templates]
x-okfbp-nav-title: "Type Template left behind"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF template type: a page copied from a template keeps type Template

A template that lives inside a bundle needs a `type` like every other page, and `Template` is the obvious value. Every page copied from it then inherits `type: Template` until someone remembers to change it. We added a check for this when we saw the gap. In our history no record was ever committed with the template's type, so we cannot say how many the check stopped.

## The situation

Our decision records live in one directory, with a template file next to them. Our rules require a `type` on every page in the bundle, so the template carries one:

```markdown
---
type: Template  # change to Decision after copying
title: "DR-XXXX: Title"
description: What was decided, in one sentence
# status: draft while proposed; deprecated plus superseded_by when replaced
---
```

A writer copies the file, fills in the title, description and body, and commits. Unless they read the comment, the new record says `type: Template`.

None of the general checks catch it; we tried it. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) accepts any type (OKF v0.3 §4.1). Our vocabulary check passes too, because `Template` is in the vocabulary; the template itself needs it. The record is a valid concept of the wrong kind. A reader that filters by `type: Decision` does not see it, and the index line looks normal.

We copied the template into a new record on a copy of our bundle, filled in only the title and description, added an index line, and ran the official validator: it reported nothing about the new record.

## What we did

We tied the expected type to the location. In the decision-records directory, every page except the template must have `type: Decision`. The message names the line and the likely cause:

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

The check was added in the same change that gave the template its type, so there was no time without it. Since then, about 35 records have been added. None reached the repository with `type: Template`, and none still carried the template's comment lines. Searching the whole version history for `type: Template` finds only the template itself. The check runs before a commit and keeps no log, so we do not know how often it stopped a writer.

The template also carries the reminder as an inline comment on the `type` line, where the writer's eye lands when they edit the frontmatter. YAML treats the text after `#` as a comment, so the template still parses to `type: Template`.

The same template comment covers `status`. A proposed record needs `status: draft`, and a replaced one needs `status: deprecated` with `superseded_by` (OKF v0.3 §5.4). The command we use to add frontmatter to a page gained options for both, so a writer does not have to type the keys by hand. See [three status values](../trust/three-status-values.md) and [supersede, don't delete](../people/supersede-dont-delete.md).

## Another way

You can give the template no `type` at all. A file without a non-empty `type` is not a concept and readers skip it (OKF v0.3 §3.2). A copied page then has no `type`, and a "type is required" check catches it with no special rule. The official validator also warns about such a file ("not a concept"); we saw that when we removed the `type` line from the same test copy. The cost moves elsewhere: the template needs an entry in your list of Markdown files that are deliberately not concepts, with a reason (see [exclusions need reasons](../adopt/exclusions-need-reasons.md)), and the template no longer shows writers what a complete frontmatter block looks like. We kept the template as a concept and added the directory rule.

## What it costs

One rule in the checker, keyed on a directory. If decision records can live in several places, the rule needs a way to recognize them, such as a file-name pattern. Use the same approach for any directory whose pages share one type and are usually started from a template.

## How we know

We measured the gap with one experiment, run once on a copy of our decision records: a record copied from the template with `type: Template` passes the official validator with no finding, and our checker names the line to change. With the `type` line removed instead, the validator warns that the file is not a concept, and our checker says the type is missing.

We also searched the version history of one repository kept by a small team. No page other than the template ever had `type: Template`, across about 35 records added since the template got its type. That count shows that no wrong type was committed. It does not show how many the check prevented, because the check was there from the start and its runs before a commit are not recorded.

If your bundle already has templates, search it for `type: Template` outside the template files; that count is the number this page is about.
