---
type: Pitfall
title: A fifth of our log said nothing changed
description: About one in five lines in our structural log recorded only that a page's fingerprint was refreshed with no change in content, and the same few pages appeared again and again. Separately, 17 lines sat above the first date heading, where the format check did not look.
tags: [log, fingerprints, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A fifth of our log said nothing changed

A log is useful when each line says something changed. In ours, about one in five lines said a page was re-confirmed with no change in what it says. The real changes were still there, but a reader had to skip the noise to find them.

## What happened

Our design pages carry a fingerprint of the configuration files they describe. When a configuration file changes, the fingerprint no longer matches and the tests fail until someone rereads the page and refreshes the fingerprint. That is the point of the design: a page cannot silently fall out of step with what it describes.

The fingerprint covered the raw file, so any change failed the tests, including a change to a comment or one added line that did not affect what the page says. When we made that decision, we expected this and judged that rereading a page was a small cost. The decision did not weigh the log: each refresh was a structural change under our rules, so each one got a log line.

When we counted, about 55 of the log's roughly 270 lines (21%) said only that a fingerprint was refreshed or a source hash was matched, with no change in content. The same handful of pages appeared in those lines again and again.

![About one in five log lines recorded no change in content.](log-noise.svg)

The noisy lines looked like this:

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## A second problem in the same file

When we read the log closely, we found 17 lines above the first date heading. Some described changes from later dates than the first heading below them. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) requires date headings (OKF v0.3 §9), and an entry outside any heading has no date a reader can trust.

Our format check passed the file. It verifies that headings are dates and that they run newest first. It does not look at lines before the first heading.

## What we did, and what is still open

We kept rereading mandatory. A refresh without reading the page would defeat the fingerprint. Later we moved the design pages onto one fingerprint mechanism shared with our other tools; see [one fingerprint mechanism](../staleness/one-fingerprint-mechanism.md). The practice of logging content-free refreshes stayed. This pitfall is not fixed.

Two changes would address it. We have not made either yet, so treat them as untested:

- Fingerprint normalized content instead of raw bytes, so a comment-only change does not fail the tests. See [fingerprint normalized content](../extensions/fingerprint-normalized-content.md).
- Do not log a refresh that changed no content. The fingerprint already records that the page was checked; the log can be kept for changes in meaning.

For the second problem, the check should reject any non-blank line above the first heading and say where it belongs:

```python
lines = log_path.read_text().splitlines()
first = next((i for i, line in enumerate(lines) if line.startswith("## ")), len(lines))
stray = [line for line in lines[:first] if line.strip()]
if stray:
    print(f"{log_path}: {len(stray)} lines above the first date heading. "
          f"Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)")
```

```text
design/log.md: 17 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## When to watch for this

Any rule that forces a log line for a mechanical event will fill the log with that event. If you pair fingerprints with a log, decide up front which events count as a change in meaning. A mark that says "only trivial" has its own risk when used on a real change; see [trivial stamps hide real changes](../trust/trivial-stamps-hide-real-changes.md).

## How we know

This is experienced. We counted the lines once, by searching the log for the wording used for content-free refreshes, and read the top of the file by eye to find the lines above the first heading. One log, one team, one count. The count depends on how we worded those entries, so a few may have been missed or miscounted.
