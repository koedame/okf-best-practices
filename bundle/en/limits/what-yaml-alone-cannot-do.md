---
type: Concept
title: "OKF frontmatter limits: what frontmatter alone could not do"
description: "What OKF YAML frontmatter cannot do alone: five problems we tried to solve there and could not without help from the body or a tool - content hashes, typed relationships, values YAML reads as another type, parsing cost, and hand-written style. For each, what we tried, what was missing, and what we added."
x-okfbp-nav-title: "What frontmatter alone could not do"
tags: [frontmatter, yaml, limits, tooling]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter limits: what frontmatter alone could not do

Frontmatter is a good place to store facts about a page. It is a poor place to store anything that must be computed, checked, or read by a tool that does not know your keys. Five times, we tried to solve a problem in YAML alone and had to add a tool or put the information in the body as well.

This page is measured: for each of the five problems, we measured that frontmatter alone did not solve it. What we added is not always measured. Some fixes happened to us and two are design decisions; each section says which.

## Content hashes: the specification has no field for them

**What we tried.** We had a small set of design pages, each describing a handful of configuration files. We wanted a page to fail a check when one of its configuration files changed and the page did not. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `sources`, `generated`, `verified`, `status` and `stale_after` (OKF v0.3 §5), but no hash field. So each page listed its configuration files in `sources` and kept a hash in an extension key, in the form the specification gives for producer keys (OKF v0.3 §4.1):

```yaml
---
type: Design
title: Job runner layout
description: Which machine runs scheduled jobs, and which files it reads.
sources:
  - id: runner-config
    resource: ../../config/runner.yaml
x-acme-sha256:
  ../../config/runner.yaml: "9f2c41..."
---
```

**What was missing.** YAML can hold a hash. It cannot compare one. Nothing in the frontmatter notices that the file changed. Other OKF tools treat the `sources` entry as a reference to outside material and ignore the extension key, as the specification allows (OKF v0.3 §4.1).

**What we added.** A checker we wrote reads the extension key, hashes the files, and fails the test run when they differ. Later we found a second tool doing the same job with its own fingerprints and merged the two (see [one fingerprint mechanism](../staleness/one-fingerprint-mechanism.md)). The key stayed an extension key. Evidence: the fix is a design decision. The gap was measured in a second round. We built a test bundle with one design page in this form, then changed one byte of its configuration file. The official validator gave the same output before and after, with no findings. Reading the frontmatter as YAML gave the same values, so the stored hash no longer matched the file and nothing said so. Our checker, given the same page in its own form, reported 0 findings before the change and 1 after.

## Typed relationships: frontmatter can hold them, but nobody reads them

**What we tried.** Our traceability tool needs to know that a test *verifies* a requirement and a design *derives from* it. The specification says a link is untyped (OKF v0.3 §2) and lists typed relations as considered and deferred (OKF v0.3 §12.2). So the tool kept typed links in an extension key.

```yaml
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: verifies
    target: REQ-0014
```

**What was missing.** Generic OKF tools build the bundle graph from links in the body and from the path fields the specification names (OKF v0.3 §6.2, §6.4). An extension key is neither. A viewer or graph tool shows these pages as unconnected.

**What we added.** The tool writes the same relationships into the body as ordinary Markdown links, between two markers, and never asks a person to edit that block. Details are on [generic tools ignore your extensions](generic-tools-ignore-your-extensions.md). Evidence: a design decision; that generic tools do not read the extension key was measured on that page (five tools, none found the relationships).

## Values that YAML reads as another type

**What we tried.** We added a faster, second implementation of a slow command and wanted it to produce the same bytes as the first.

**What was missing.** The same frontmatter can mean different things to different parsers. A title such as `Off` is a string under YAML 1.2 and a boolean under YAML 1.1, and some widely used parsers still default to 1.1. An unquoted `1.10` is a number under both, so the trailing zero is lost. The specification requires YAML 1.2 with the core schema and recommends quoting values that look like numbers or booleans (OKF v0.3 §4), but hand-written pages do not always follow it. Duplicate keys and broken YAML add more cases where two parsers disagree. Producers must not write duplicate keys; consumers may reject them (OKF v0.3 §4).

```yaml
title: Off          # a string to a YAML 1.2 parser, a boolean to a YAML 1.1 parser
version: 1.10       # a number to both: 1.1, not "1.10"
title: Off switch   # duplicate key: which one wins depends on the parser
```

**What we added.** The fast implementation refuses any input it cannot promise to read the same way, prints nothing, and hands the page back to the original implementation. Our checker reports a page whose frontmatter is not a YAML mapping as a finding instead of crashing. Evidence: this happened to us.

We later measured how far parsers disagree. We gave 15 small frontmatter blocks to five YAML libraries in four languages (one of them with two backends), plus a reader for a YAML subset. Among the full YAML readers, 10 of the 15 blocks came back differently from at least one reader. `Off`, `yes`, `NO` and `on` became booleans in 2 of the 5 libraries, the most widely used ones for Python and Ruby, and strings in the other 3. `1.10` and an unquoted `0.3` became numbers in all of them. `0012` came back as 10, 12 or the string `"0012"`, and `12:30` as 750, 45000 or a string. Three readers kept the last of two duplicate keys without a word; three rejected the block. Only the block with quoted values read the same everywhere. Then we read the frontmatter of our own pages, about 3,100 of them, with a 1.1 parser and a 1.2 parser: no page came back differently. Quoting and our checker had kept these cases out, but nothing in YAML itself does.

## Parsing was most of the cost

**What we tried.** Our checker parsed the frontmatter of every page on every run, across about 1,700 pages.

**What was missing.** A check took 4.0 to 4.9 seconds, and a profiler put about 7 of 8.5 seconds in YAML parsing. Frontmatter is cheap to write and not free to read at that size.

**What we added.** A C-backed parser brought the check to 1.4 to 1.9 seconds, with the same results on about 1,650 pages. Our traceability tool also cached parse results, keyed by a hash of the frontmatter text itself; on about 250 documents a no-change check went from 195 ms to 128 ms of CPU time. Because the key is the text, an edited page can never return an old value. Values that the cache format cannot hold exactly are not cached. Evidence: measured, once, on our own machines. See [make the checker fast](../checks/make-the-checker-fast.md).

## Hand-written style broke line-based rewriting

**What we tried.** A tool that edits frontmatter should not reformat values it did not change (OKF v0.3 §4) and must keep keys it does not know (OKF v0.3 §4.1). Our traceability tool rewrote frontmatter line by line to keep every untouched line byte for byte, and decided where each key ended by how the lines looked.

**What was missing.** People write YAML in many valid shapes. Four of them broke the edit: a comment at the left edge in the middle of a list, a quoted key, a flow-style list that closes at the left edge, and a quoted string that continues at the left edge.

```yaml
tags: [design,
  storage
]                       # flow style closing at the left edge
"owner": platform       # quoted key
# a comment at the left edge
notes: "first line
continues here"         # quoted string continuing at the left edge
```

**What we added.** The tool now takes key ranges from the parser's result, not from the look of the lines. We round-tripped every key of every document in four real bundles, of about 85 to 160 documents each, and checked that no other line, value, order or body changed. The round trip found three defects: nested lists written as a programming language's string form, the broken key ranges above, and CRLF files turned into LF on every write. Evidence: measured on those four bundles. See [preserve what you did not touch](../extensions/preserve-what-you-did-not-touch.md).

## What these have in common

Frontmatter states facts. It does not compute, compare, or make another tool understand your keys. When a fact must be checked, add a checker. When a fact must be seen by tools that do not know your keys, put it where the specification puts structure: in body links and named path fields. The companion page is [what Markdown alone cannot do](what-markdown-alone-cannot-do.md).
