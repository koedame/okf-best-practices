---
type: Practice
title: "OKF checker speed: a checker runs far more often than you think, so make it fast"
description: "How to make an OKF bundle checker fast: ours ran about 660 times in about 1,100 agent work sessions and at the end of every agent turn that changed a file. Profiling showed YAML parsing and repeated work dominated, and three rounds took one check from 4.0–4.9 seconds to 0.11 seconds."
tags: [checks, performance, tools]
x-okfbp-nav-title: "Make the checker fast"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker speed: a checker runs far more often than you think, so make it fast

Count how often your checker actually runs before deciding it is fast enough. Ours runs in the test suite, before every merge, and at the end of every agent turn that changes a file. A few seconds per run added up. Profiling, not guessing, showed where the time went: parsing YAML, and doing the same work twice.

## What happened

We counted tool calls in our agents' work records: about 1,100 work sessions and about 54,000 shell commands. The bundle checker was called directly about 660 times, the fourth most-called tool. On top of that, our traceability tool runs the checker at the end of every agent turn that changed a file, and the test suite runs it again.

At the start, one check of all our bundles, about 1,700 pages, took 4.0 to 4.9 seconds.

## What we did

### Round 1: parse YAML with the C library, and read each page once

Under a profiler, a check took about 8.5 seconds, and about 7 of them were spent parsing YAML with the pure-Python loader. Some pages were also read more than once by different rules.

We switched to the YAML library's C-based loader and made the checker read each page once and share the result between rules. A check went to 1.4 to 1.9 seconds. Over all pages, both versions produced the same results.

```python
# before
data = yaml.load(text, Loader=yaml.SafeLoader)
# after: same safe subset, C implementation
data = yaml.load(text, Loader=yaml.CSafeLoader)
```

### Round 2: cache parsed pages, walk the tree once

A check at the end of an agent turn now took 1.5 to 1.7 seconds. The profile split into two parts: the traceability tool's own lint, which the checker runs as a subprocess, and the checker's own work of reading frontmatter and walking the directory tree, about 1.0 second.

We cached each page's parse result keyed by the file's fingerprint, and made a check walk the directory tree only once. The checker's own CPU time went from about 1.0 to about 0.3 seconds, with the same output and exit codes.

The subprocess lint was still about 1.4 seconds. We added a way for a caller that had already run the same lint to pass its result in. With that, a check took about 0.3 seconds of CPU instead of about 2.0. The caller we built it for ended up running the lint alongside the checker instead, so the shortcut went unused. The lint is the slowest part of the check today.

The traceability tool made a similar change on its side: it caches YAML parse results keyed by a hash of the text itself. On about 250 documents with nothing changed, its end-of-turn check went from 195 to 128 milliseconds of CPU. Because the key is the text, an edited document can never get an old result back; a deleted or corrupt cache only means reading again.

### Round 3: rewrite in Rust

We then rewrote the checker in Rust and dropped the cache. In the comparison we ran then, a check took 0.11 seconds, against 0.21 seconds for the cached Python version. We compared both versions on about 30 kinds of deliberately broken input; they differed only in the wording of three messages.

![Fixing YAML parsing cut a check by about two thirds, and a rewrite took it to about a tenth of a second.](make-the-checker-fast.svg)

## What it costs, and when not to do it

- **Round 1 was nearly free**: a different loader and a refactor so pages are read once. Do this first.
- **Caches have to be correct.** Key them by content or by a fingerprint of the file, never by path and time. When you upgrade the YAML library, clear the cache. Values that the cache format cannot store exactly should not be cached.
- **A rewrite is a second implementation to verify.** We ran old and new side by side on broken inputs before switching.

If your checker runs only in CI on a few hundred pages, a few seconds is fine. Measure the call count first. If it runs in an editor hook, a commit hook or at the end of every agent turn, it is on someone's critical path, and seconds matter. See also [Recomputation, not reading](../scale/recomputation-not-reading.md).

## How we know

All numbers are measured, on one team's bundles of about 1,700 pages, on our own machines. Timings were taken a few times per change and are shown as ranges. The machine was under varying load, so treat small differences with care. The call counts come from one count over our agents' work records. Your bundle size, page shape and hardware will give different numbers; profile before you optimize.
