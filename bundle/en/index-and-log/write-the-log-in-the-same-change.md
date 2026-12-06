---
type: Practice
title: Write the log line in the same change that alters the structure
description: Keep log.md as one prose line per structural change, under date headings with the newest first, and write the line in the change itself. We put it at the end of the change checklist, and a check rejects frontmatter and out-of-order headings.
tags: [log, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Write the log line in the same change that alters the structure

A `log.md` tells a reader what changed in a bundle and when, without reading version-control history. We write one line per structural change, in the same change that makes it. This is a rule we set and follow, not one whose effect we measured.

## What the specification says

`log.md` is a reserved name, like `index.md`: producers MUST NOT use it for a concept, and consumers MUST NOT treat it as one (OKF v0.3 §3.1). It can sit at any level of a bundle. It MUST use date headings in the form `## YYYY-MM-DD`, with the newest date on top. Entries are prose; starting each with a bold word such as `**Update**` is a convention. A `log.md` has no frontmatter (OKF v0.3 §9).

## What we did

We keep a log for the bundle of design pages, the pages that describe how our system is put together. Each entry is one line that starts with `**Update**`, `**Fix**` or `**Remove**` and says what changed and which pages it affected. The log reached about 270 entries.

```markdown
## YYYY-MM-DD

* **Update** Moved session storage from the database to the cache; the session page now lists the cache as a dependency.
* **Fix** The backup page gave the wrong retention period; it is 14 days, not 30.

## YYYY-MM-DD

* **Remove** Deleted the legacy export job. Its page stays at the old path with status deprecated and points to its replacement.
```

The last entry follows another rule of the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md): when a concept is removed or moved, leave a short deprecated concept at the old path (OKF v0.3 §5.4). The log line says why the stub exists.

The log line is the last item of our checklist for structural changes: update the pages, refresh their fingerprints, add one line to the log. The line itself is not checked. It travels with the fingerprint refresh, which a failing test forces whenever a page falls out of step with the files it describes, so the step that is enforced reminds the writer of the step that is not.

A checker we wrote enforces the format:

```text
design/log.md: log.md cannot have frontmatter (OKF v0.3 §9)
design/log.md: headings must be YYYY-MM-DD dates, newest first (OKF v0.3 §9)
```

That check looks only at headings. It does not notice entries written above the first heading, which have no date at all. We found 17 such lines; see [log noise](log-noise.md).

## Why in the same change

The reasoning is simple. The writer of the change is the one person who knows, at that moment, what changed and why. A line written later is written from memory or from a diff, and a diff says what changed, not why. Writing it in the same change also puts it under the date the change landed, which keeps the headings honest.

## What it costs, and when not to do it

One line per structural change. The cost rises when many changes are mechanical. In our log, about one in five lines recorded a fingerprint refresh with no change in content; see [log noise](log-noise.md).

You may not need a log if every reader of the bundle also has its version-control history and reads it. The specification lets a bundle travel as a tar or zip archive or as a subdirectory of a larger repository (OKF v0.3 §3). In those forms the history may not travel with it, and the log is what a reader has.

## How we know

This is reasoned. We set the rule, built the format check, and wrote about 270 entries under it. We did not measure how often readers use the log, or whether entries written in the same change are more accurate than entries written later.
