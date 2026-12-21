---
type: Pitfall
title: "OKF footnotes and wikilinks: footnotes and wikilinks mean something else in OKF"
description: "How OKF treats footnotes and [[wikilinks]]: it reads a footnote label as a pointer into sources, so ordinary footnotes draw validator warnings, and it does not treat wikilinks as links at all, so no check reports them. We left our footnotes as they were, found about 650 wikilinks left in pages that came from a wiki, and report broken body links as information, not errors."
tags: [links, markdown, validation]
x-okfbp-nav-title: "Footnotes and wikilinks"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF footnotes and wikilinks: footnotes and wikilinks mean something else in OKF

Two Markdown habits carry over badly. A footnote is allowed, but OKF expects its label to name an entry in `sources`. A `[[wikilink]]` is not a link in OKF at all. Decide what to do with each before you move pages in.

## What happened

### Footnotes

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) allows CommonMark with GFM tables and `[^label]` footnotes in the body (OKF v0.3 §4.2). It also gives footnotes a job: to cite the source of a claim, you use the `id` of a `sources` entry as the footnote label (OKF v0.3 §4.2, §5.1).

```markdown
---
type: Reference
title: Request limits
sources:
  - id: api-docs
    resource: https://api.example.com/docs/limits
---

Each key may send 600 requests per minute.[^api-docs]

[^api-docs]: Rate limits section of the public API documentation.
```

Some of our how-to pages used footnotes the ordinary way, as asides:

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

When we ran the official validator over our bundles, it warned 17 times that a footnote had no matching `sources` entry. All 17 came from one set of how-to pages.

### Wikilinks

Pages written in note-taking tools and wikis often link with `[[Page name]]`. The specification is explicit: links are inline `[text](target)` links and reference-style links, and `[[wikilink]]` is not a link (OKF v0.3 §6.1). A tool reading the bundle sees literal brackets. The relationship does not exist in the bundle graph (OKF v0.3 §6.4).

Because a wikilink is not a link, it is also not a broken link. The official validator says nothing about it, and neither did our checker. We assumed we had none, since our writing guide allows only ordinary Markdown links. When we searched, we found about 24 wikilinks in 15 of about 2,000 files in our main bundles, and about 630 in about 200 of about 2,700 files in our traceability bundles. The ones we inspected were in pages that came from, or are also kept in, our task tracker's wiki, which uses this syntax, and they named wiki pages by title.

## What we did

**We left the 17 footnotes alone.** They are valid Markdown and valid OKF; the warning is advice, not a conformance failure. A bundle is conformant when every `.md` file's frontmatter parses as a YAML mapping and the reserved files follow their rules (OKF v0.3 §11). We write `sources` only in the one bundle where we track design pages against the files they describe (see [Put trust fields only on the pages that must keep up with a source](../trust/trust-fields-where-they-pay.md)). Adding `sources` entries to how-to pages to silence the warning would have added fields that no tool of ours reads.

**We do not write new wikilinks, but the rule did not stop old ones.** Our writing guide and our traceability tool use ordinary Markdown links only. A link to a reference page, such as a decision record or a glossary entry, is an ordinary body link. The wikilinks in pages that came from the wiki are still there; a rule for writers does nothing about text that arrived by copying. If you move pages from a wiki, search for `[[` as part of the move, because no OKF check will.

**Broken body links are information, not errors.** Consumers must accept broken links (OKF v0.3 §6.1, §11). We read a body link to a missing page as possibly pointing at knowledge that has not been written yet, so our traceability tool reports it at the info level and does not fail the build. Broken values in path fields such as `superseded_by` are different: we fail on those (see [Write superseded_by relative to the page](superseded-by-needs-bundle-paths.md)).

## What it costs, and when not to do it

- The 17 warnings stay in every validator run. Anyone reading the output has to know they are expected. If your team treats every warning as a task, convert the footnotes to plain sentences or parentheses instead.
- Converting wikilinks to Markdown links means resolving each page name to a path. We have not done this for the ones we found.
- If you use `sources` everywhere, then aside-footnotes become ambiguous: a reader cannot tell a citation from a comment. In that case keep footnotes for citations only.

## How we know

Measured, on one set of bundles. We reran the official v0.3 validator over our bundles, on the repository as it was at the first run and as it is now: 17 footnote warnings both times, one in each of 17 how-to pages from the same set. On a copy of one bundle we then added one example of each case, one at a time. An aside footnote drew one warning. A footnote whose label matched a `sources` id drew none, and neither did a `[[wikilink]]` to an existing page. An ordinary link to a missing page drew a warning, not an error. We counted wikilinks with a text search outside code blocks over every Markdown file in the repository, grouped by kind of bundle. These checks are deterministic and were run once each. The broken-link level is a design rule we set from the specification text. We have not resolved the wikilinks we found, so we do not know how many would point at a page inside the bundle.
