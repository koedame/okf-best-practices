---
type: Practice
title: "OKF bulk creation: create documents in bulk without reloading the bundle each time"
description: "How to create many OKF documents quickly: creating about 1,900 documents took about an hour because the tool reloaded and reparsed the whole bundle after each one. Adding each new file to what was already loaded, and not reparsing unchanged text, brought it to 20 seconds."
tags: [scale, performance, tooling, migration]
x-okfbp-nav-title: "Bulk creation"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF bulk creation: create documents in bulk without reloading the bundle each time

If a tool reloads the whole bundle after writing each new document, creating documents in bulk gets slower with every document it adds. Our traceability tool took about an hour to create about 1,900 documents. After it stopped reloading, the same job took 20 seconds.

This was measured on one test bundle. The ratio matters more than the seconds.

## What happened

Our traceability tool can create many documents from one input file, for example a list of requirements and the designs that derive from each. We tried it on a test bundle of about 1,900 documents over about 4,800 source files. Creating them took about an hour.

The cause was in three places:

1. **The bundle was reloaded after every new document.** Reloading is the simplest way to make a new file visible to the next step. With N documents, that is N full reloads, and the total work grows with the square of N.
2. **Every reload parsed every document's YAML again**, even though only one file had changed. Parsing was the expensive part of a reload.
3. **Glob patterns were compiled again for every file.** Settings that select source files by pattern were turned into regular expressions once per file checked, not once per run.

## What we did

```text
# before
for spec in new_documents:
    path = create(spec)
    bundle.load()                  # reread and reparse every document

# after
for spec in new_documents:
    path = create(spec)
    bundle.add_file(path)          # parse the one new file, add it to what is loaded

# inside load(): reuse a parse result when the file text is unchanged
text = read(path)
cached = parsed.get(path)
if cached and cached.text == text:
    concept = cached.concept
else:
    concept = parse(text)
    parsed[path] = (text, concept)

# compile each glob pattern once, and remember which files it matched
```

Three rules made this safe:

- **The cache key is the file's text, not its name or modification time.** If the text changed, the cache misses and the file is parsed again. A stale result cannot be returned.
- **The cache lives for one process.** Nothing to invalidate between runs, nothing on disk to go wrong.
- **A test holds the line.** A regression test creates and checks about 300 documents and fails if that takes more than 30 seconds. The bound is loose on purpose, so the test fails on a return to quadratic behavior and not on a slow machine.

## Results

| | Before | After |
|---|---|---|
| Create about 1,900 documents | about an hour | 20 seconds |
| Lint, status, health, build on the result | not recorded | each within 3 seconds |

## What it costs, and when you do not need it

The change was small: a few dozen lines in the loader and the batch command, plus the test. The cost is a cache that must never return an old result, which is why the key is the full text.

You do not need this if you create documents a few at a time, or if your tool never reloads the bundle inside a loop. Look for the pattern "write one file, then reload everything" in any command that creates or migrates many files at once. It is easy to write, because reloading is the simplest way to make the new file visible, and it does not show up until the batch is large.

The same pattern can hide in a migration script that converts existing pages to OKF. Check that it does not rebuild indexes or reload the bundle after each page. For a migration you also need people to read each page and write its description, which no speed-up replaces. See [migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md).

## Bulk creation in our project bundles

Bulk creation was not rare in the about 20 bundles we keep for separate projects. Three examples:

| Bundle | What was created | How fast |
|---|---|---|
| A new project, written from nothing | 84 documents in three commits | 13 minutes after the bundle was created |
| A new project, written before its code | about 210 documents | all within the first 7 days, 84 of them in the first bulk commit |
| A project moved from two other repositories | about 1,000 documents | one run of a one-off script, in one evening |

We did not time the tool in these cases, so they say nothing about the speed-up on this page. They show where the next cost appeared. In the first case, the writer did not rebuild the indexes and generated sections after the bulk commits. A check on the main branch failed and blocked an unrelated change from merging until the rebuild, which touched 83 documents. In the third bundle, indexes and generated sections later fell behind twice and were caught up in commits of 10 and 42 documents. Whatever writes documents in bulk, a person, an agent or a command, has to rebuild the indexes in the same change.

## How we know

Measured on one test bundle of about 1,900 documents and about 4,800 source files: batch creation before and after the change, and lint, status, health and build after it. The "about an hour" figure is from the slow run; we did not repeat it. The regression test is part of the tool's test suite. The project bundles were counted from their history at one point in time: documents per commit and per day; the tool was not timed. For a different cause of slowness at a similar size, see [recomputation, not reading](recomputation-not-reading.md).
