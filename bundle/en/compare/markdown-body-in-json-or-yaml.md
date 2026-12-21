---
type: Comparison
title: "OKF in JSON or YAML: in a JSON string a Markdown body is one line to grep and diff, while a YAML block scalar keeps its lines"
description: "How storing the Markdown body in JSON or YAML affects grep and diff. We stored about 170 pages as JSON and in three YAML shapes. In JSON every body became one escaped line: searches anchored at a line start, or containing a double quote or a backslash, found none of the pages, and a one-word edit put about 12,000 bytes in the diff. A YAML block scalar kept every line. An LLM agent with search tools answered almost as well in every shape."
tags: [json, yaml, search, diffs, agents, comparison]
x-okfbp-nav-title: "Markdown body in JSON or YAML"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF in JSON or YAML: in a JSON string a Markdown body is one line to grep and diff, while a YAML block scalar keeps its lines

An OKF page is a Markdown file with YAML frontmatter on top (OKF v0.3 §4). The same content fits in a JSON or YAML document: the frontmatter keys become fields, and the body becomes one more field, say `markdown`. Nothing is lost, and one parser reads the whole page.

The common objection is that the body's line breaks are escaped, so search tools such as grep, and the coding agents that use them, work worse. We tested that objection on this guide's own English pages. It holds for JSON and for a body written as one quoted YAML string. It does not hold for a YAML block scalar. And an LLM agent with search tools was hardly slowed down by any of them.

**This page is `measured`.** We converted about 170 pages, ran 42 searches and 30 edits over each shape, and gave an LLM agent 24 sets of four tasks. It is one bundle, one model and one search tool. Your numbers may differ.

## The shapes we compared

Here is one fictional page in each shape. The OKF file:

```markdown
---
type: Practice
title: Rotate the signing key
x-acme-owner: platform
---

## Steps

Run `rotate --key "primary"` on the first day of each month.
```

The same page as JSON. The whole body is one string on one line, with `\n` for each line break and `\"` for each double quote:

```json
{
  "type": "Practice",
  "title": "Rotate the signing key",
  "x-acme-owner": "platform",
  "markdown": "## Steps\n\nRun `rotate --key \"primary\"` on the first day of each month.\n"
}
```

A YAML document can hold the body the same way, as one quoted string. It can also hold it as a literal block scalar, which keeps every line as written, indented by two spaces:

```yaml
type: Practice
title: Rotate the signing key
x-acme-owner: platform
markdown: |
  ## Steps

  Run `rotate --key "primary"` on the first day of each month.
```

In all of these, `grep -F 'rotate --key "primary"'` finds the OKF file and the block scalar only. `grep '^## Steps'` finds the OKF file only.

We wrote each shape with the usual libraries and read every file back. All shapes returned the same keys and the same body, byte for byte, in every page.

## Where JSON and YAML are better

- **One parser reads the page.** A JSON or YAML document needs no rule for where the frontmatter ends. OKF needs one: the block starts at a first line of `---` and ends at the next line that is exactly `---` (OKF v0.3 §4). A splitter that cuts at every `---` line would break 37 of our pages, which have such lines in code examples or as rules. We counted those lines; we did not run such a splitter.
- **Schemas and query tools apply as they are.** A field in JSON can be checked by a JSON schema or read by a query tool without a frontmatter step. We did not measure this.
- **An agent coped.** In our test below, an LLM agent with search tools got 23 of 24 answers right on JSON, against 24 on OKF files.

If a program, not a person or a search tool, is the main reader, these are real advantages.

## What we measured: 42 searches over each shape

We converted the English pages of this guide into each shape, with the frontmatter keys as top-level fields and the body in `markdown`. We ran GNU grep and ripgrep with 42 search terms that occur in the bodies: phrases, phrases with non-ASCII characters, Markdown syntax, terms anchored with `^` or `$`, and terms with quotes or backslashes. The correct answer for each term was the set of pages whose body contains it. The two tools always agreed.

| Shape | Terms that missed pages, not counting anchored terms | Anchored terms that found none of the pages (of 10) | Output size against OKF, median | Body lines kept whole |
|---|---|---|---|---|
| OKF file | 0 of 32 | 0 | 1.00× | 100% |
| JSON | 5 of 32: every term with `"` or `\` | 10 | 8.62× | 0.23% |
| YAML, body as one quoted line | 5 of 32: every term with `"` or `\` | 10 | 8.61× | 0.01% |
| YAML, literal block scalar | 0 of 32 | 9 (the one ending in `$` still matched) | 1.01× | 100% |

- **The escape claim is true for JSON and quoted YAML.** Each body is one line. A search for `okf_version: "0.3"` or for `State \ Event` must be rewritten as the escaped text, or it misses every page. A search for `^## ` finds no page at all.
- **The output grows.** A matching "line" is the whole body: about 6,300 bytes at the median, and up to about 16,000. With `-C 2`, which shows lines around each match, the output was 3.65 times larger than on OKF files, at the median.
- **Line numbers stop pointing anywhere.** In JSON, `grep -c` counted 0.181 matching lines for each line that really matched, because one line holds the whole body. A line number from grep points at the whole page, not at a line in it.
- **The block scalar is not escaped.** It lost only searches anchored at the line start, because every line is indented. `^  ## ` found the same 779 headings in the same pages as `^## ` in the OKF files.

Agent search tools add one more step. The tool our agent used replaced every matching line longer than about 500 characters with a short notice instead of the line. In JSON, 96.0% of the matching lines were that long. In OKF files and the block scalar, 10 to 12% were, mostly long paragraphs and descriptions.

## What we measured: one-word edits in a diff

We changed one word at 30 random places, rewrote each file in its shape, and compared it with the original using `git diff`.

| Shape | Changed lines (removed and added), median | Bytes in those lines, median |
|---|---|---|
| OKF file | 2 | about 670 |
| JSON | 2 | about 12,200 |
| YAML, literal block scalar | 2 | about 680 |

In JSON, a reviewer sees the whole body as the removed line and again as the added line. The diff says something changed on this page, not where. The specification asks producers not to re-serialize unchanged values, to keep diffs small (OKF v0.3 §4). A body stored as one string cannot keep its diff small.

## What the default writers produce

Few people write these files by hand. We serialized every page with the default settings of common libraries:

| Writer, default settings | Shape of the body |
|---|---|
| `JSON.stringify` and Python's `json.dumps` | One escaped line in every page. Python's default also writes `§` as `\u00a7`. |
| PyYAML `safe_dump` | A quoted string folded at about 80 columns, in every page. It also wrote `§` as `\xA7`. |
| js-yaml `dump` | A folded block, re-wrapped at about 80 columns, in all but one page |
| yaml `stringify` | A literal block in about a third of the pages, a folded block in the rest |

None of the YAML writers produced the one long line, so the escape claim is about JSON. But the folded YAML has its own cost. Folding breaks phrases at line ends. [Line breaks inside a sentence hide phrases from line-based search](../agents/wrapped-lines-hide-phrases-from-search.md) explains why and measures it. In PyYAML's output, which also escapes quotes and non-ASCII characters, 15 of 32 terms missed pages. In js-yaml's folded blocks, which escape nothing, 9 terms missed pages from folding alone. When we added two words, the re-wrapping moved later lines too: 25 changed lines at the median for PyYAML, and up to 114. If you need YAML, write the body as a literal block scalar yourself.

## What we measured: an LLM agent with search tools

We gave an LLM agent the same four tasks in four shapes: OKF files, JSON, the YAML block scalar, and PyYAML's default output. The agent had a file reader, a search tool, a file finder and an editor, and no shell. Each run asked it to:

1. find the pages that contain a phrase, and name the heading it appears under,
2. quote the first sentence under a given heading,
3. count the pages that have a given heading line,
4. change a few words on one page, without touching anything else.

There were two sets of tasks, each run three times per shape: 24 runs. A script scored the answers and checked that the edited file still parsed, with only the intended change.

| Shape | Correct (of 24) | Tool calls per run, median | Characters of tool output per run, median |
|---|---|---|---|
| OKF file | 24 | 6.5 | about 10,700 |
| JSON | 23 | 10 | about 13,400 |
| YAML, literal block scalar | 24 | 8.5 | about 13,400 |
| YAML, PyYAML default | 21 | 14.5 | about 28,600 |

The agent did not struggle with JSON. When its first search returned only the notice for long lines, it searched again for the match alone, or put `\n` into the pattern. It made the edit with `\"` in it correctly, and the file still parsed. Its one miss came from the single line: listed in order, the matches put the phrase between two headings, and the agent named the wrong one.

The folded YAML cost more. Three of the six counts were short by 7 or 8 pages. In 113 of the 144 pages that have the heading, the heading sat in the middle of a folded line after an escaped `\n`, and the agent missed some of them. It also read more of the files.

Before the runs we decided that JSON would count as a real problem for the agent if it lost at least 4 of 24 answers, or read at least three times as much. It would count as no problem if it lost at most 2 and read less than 1.5 times as much. It lost 1 and read 1.26 times as much. It did make 1.5 times as many tool calls.

## What it costs to keep the body as Markdown

- **You need the frontmatter rule.** Every reader must split the file at the right `---` line (OKF v0.3 §4). Most languages have a library for it, and the rule is short.
- **The frontmatter is still YAML.** Values that YAML reads as another type and hand-written styles that break line-based tools apply to OKF files as well. See [what frontmatter alone could not do](../limits/what-yaml-alone-cannot-do.md).
- **A block scalar has a cost too, if you choose YAML.** Searches anchored at the line start need the indent, and default writers do not produce the block. We did not test bodies that start with spaces or lack a final line break, which need extra markers in YAML.

## When to pick which

- **Keep OKF files as the source** when people, search tools or coding agents read and edit the pages, and when reviews read diffs. A page in JSON or YAML is not an OKF concept at all: concepts are `.md` files (OKF v0.3 §3.2).
- **Generate JSON from the bundle** when a program needs the pages, for example an API or a search index. Do not search or review the generated JSON; search the files it came from.
- **Treat a one-file package the same way.** A [proposal in the OKF repository](https://github.com/open-knowledge-format/open-knowledge-format/issues/41) describes packing a whole bundle into one file with a JSON manifest, for handing over or archiving. It calls that file a pack output, like a tarball, and keeps the directory of `.md` files as what you version. We did not test it.
- **If YAML is required, write the body as a literal block scalar** (`markdown: |`) on purpose. It kept every line and every search except `^` anchors, and its diffs were as small as an OKF file's.
- **Do not judge by an agent alone.** An agent that rewrites its searches hides the cost that a person running grep, or a reviewer reading the diff, still pays.

For how an agent reads raw structured records without a renderer, see [what remains when the tools stop](what-remains-when-the-tools-stop.md). For what OKF adds over plain Markdown, see [OKF over plain Markdown](okf-and-plain-markdown.md).

## How we know

Measured, on about 170 pages of this guide's English bundle. We converted them with Python and Node.js libraries and checked that every page read back exactly. The search counts used GNU grep 3.11 and ripgrep 14.1.1, with the correct answers computed from the original bodies. The diff counts used `git diff` over 30 random small edits, both replacing a word with one of the same length and adding two words.

The agent test was 24 runs of one model at a low reasoning setting, with the answer keys written before the runs. It covers four task types on one bundle. We did not test agents that use a shell, larger bundles, people reading the files, or how hosting sites display JSON. A different search tool, with a different limit for long lines, could change the agent's numbers.
