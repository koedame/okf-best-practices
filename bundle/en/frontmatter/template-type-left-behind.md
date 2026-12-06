---
type: Pitfall
title: A page copied from a template keeps type Template
description: If your template file is itself a concept with type Template, a page copied from it starts with the wrong type and nothing in the specification complains. Tie the expected type to the directory, and have the check name the line to change.
tags: [frontmatter, type, templates]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# A page copied from a template keeps type Template

A template that lives inside a bundle needs a `type` like every other page, and `Template` is the obvious value. Every page copied from it then inherits `type: Template` until someone remembers to change it. We added a check for this when we saw the gap; we have no count of pages that slipped through.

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

None of the general checks catch it. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) accepts any type (OKF v0.3 §4.1). Our vocabulary check passes too, because `Template` is in the vocabulary; the template itself needs it. The record is a valid concept of the wrong kind. A reader that filters by `type: Decision` does not see it, and the index line looks normal.

## What we did

We tied the expected type to the location. In the decision-records directory, every page except the template must have `type: Decision`. The message names the line and the likely cause:

```text
decisions/0042-cache-invalidation.md: a decision record has type Decision. Copied from the template? Change "type: Template" to "type: Decision"
```

The template also carries the reminder as an inline comment on the `type` line, where the writer's eye lands when they edit the frontmatter. YAML treats the text after `#` as a comment, so the template still parses to `type: Template`.

The same template comment covers `status`. A proposed record needs `status: draft`, and a replaced one needs `status: deprecated` with `superseded_by` (OKF v0.3 §5.4). The command we use to add frontmatter to a page gained options for both, so a writer does not have to type the keys by hand. See [three status values](../trust/three-status-values.md) and [supersede, don't delete](../people/supersede-dont-delete.md).

## Another way

You can give the template no `type` at all. A file without a non-empty `type` is not a concept and readers skip it (OKF v0.3 §3.2). A copied page then has no `type`, and a "type is required" check catches it with no special rule. The cost moves elsewhere: the template needs an entry in your list of Markdown files that are deliberately not concepts, with a reason (see [exclusions need reasons](../adopt/exclusions-need-reasons.md)), and the template no longer shows writers what a complete frontmatter block looks like. We kept the template as a concept and added the directory rule.

## What it costs

One rule in the checker, keyed on a directory. If decision records can live in several places, the rule needs a way to recognize them, such as a file-name pattern. Use the same approach for any directory whose pages share one type and are usually started from a template.

## How we know

This is reasoned. We saw that the template's type would carry over to every copy and added the check and the comment. We did not record how many records, if any, were committed with the wrong type before the check existed. If your bundle already has templates, search it for `type: Template` outside the template files; that count is the number this page is about.
