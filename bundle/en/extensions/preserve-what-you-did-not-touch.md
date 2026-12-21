---
type: Practice
title: "OKF frontmatter rewriting: keep every byte you did not touch, and prove it on real bundles"
description: "How a tool should rewrite OKF frontmatter: change only the lines it means to change and keep the rest byte for byte. Round-tripping every key in four real bundles of about 450 documents found three defects that our test fixtures had missed."
tags: [extensions, frontmatter, tools, testing]
x-okfbp-nav-title: "Preserve what you did not touch"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter rewriting: keep every byte you did not touch, and prove it on real bundles

When a tool writes to a page, every line it did not mean to change should come out byte for byte the same: other keys, their order, their quoting, comments, line endings and the body. Test this on real bundles written by people, not only on fixtures you wrote. Ours passed its fixtures and still had three defects.

## Why it matters

The specification asks for it. A producer that changes an existing file SHOULD NOT reformat values it did not change, and MUST keep keys it does not know ([OKF v0.3 §4, §4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). A producer that regenerates an `index.md` MUST keep its frontmatter (§8.1).

It also matters for review. If a tool that records one hash also reorders twenty keys, the diff hides the one change that mattered, and reviewers learn to stop reading tool diffs.

## What we did

Our traceability tool edits frontmatter line by line instead of loading the YAML and dumping it again. Dumping a parsed mapping loses comments, quoting style, key order and flow-style lists, so it would rewrite lines nobody touched.

To test it, we took four real bundles: the tool's own documentation and three other projects' documentation bundles, about 450 documents in all. For every key in every document, the test writes a new value and then compares the result with the original:

```text
for each document D in the bundle:
    original = read_bytes(D)
    for each key K in frontmatter(D):
        written = tool.set(D, K, new_value_for(K))
        assert parse(written)[K] == new_value_for(K)
        assert lines_outside(K, written) == lines_outside(K, original)
        assert body(written) == body(original)
    repeat the whole loop on a copy of D with CRLF line endings
```

The same findings and the same written result had to come out of the CRLF copies.

## What it found

The round trip found three defects. Each one had passed our own fixtures.

1. **Nested lists and mappings came out as text.** A nested value was written as a string in the programming language's own notation, not as YAML.
2. **Key ranges were guessed from how lines looked.** The tool decided where a key's value ended by indentation and line shape. Four hand-written forms broke the frontmatter: a comment at column 0 in the middle of a list, a quoted key, a flow-style list closing at column 0, and a quoted string continuing at column 0. The fix was to take each key's range from the YAML parser's positions, not from the text.
3. **CRLF files became LF.** Every write converted the whole file to LF line endings, so a one-key change showed as a change to every line.

After the fixes, the official validator reported 0 errors on the four bundles.

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## What it costs, and when not to do it

Line-level editing is more code than load-and-dump. You need the parser's position information, and you need to handle each YAML form people actually write. The round-trip test needs real bundles to run against, and those bundles have to be copied into your test setup and kept current.

You can skip the line-level part if no person ever edits the frontmatter your tool writes and nobody reviews its diffs: a generated bundle that is rebuilt from scratch on every run can be dumped freely. You cannot skip it for pages people write by hand. That is where the odd forms come from.

Do not trust a passing fixture suite. Our fixtures were written by the same people who wrote the parser, so they contained the forms the parser expected. The four breaking forms came from other people's hands.

## How we know

We measured it once, on four real bundles of about 450 documents, writing every key of every document, with and without CRLF line endings. The counts above are from that run. Your bundles will contain different hand-written forms; run the round trip on yours. A related page covers the YAML side of the same problem: [What YAML alone cannot do](../limits/what-yaml-alone-cannot-do.md).
