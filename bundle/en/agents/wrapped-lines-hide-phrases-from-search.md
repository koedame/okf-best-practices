---
type: Pitfall
title: "OKF line wrapping: line breaks inside a sentence hide phrases from line-based search"
description: "Why Markdown line wrapping breaks grep for LLM agents reading OKF pages. grep, ripgrep and the search tools coding agents call match one line at a time, so a phrase split by a line break does not match, and nothing reports the miss. In copies wrapped at 80 columns, about 28% of 5-word phrases stopped matching. Write one paragraph or one sentence per line, and turn off line wrapping in YAML writers."
tags: [agents, search, markdown, frontmatter, measurement]
x-okfbp-nav-title: "Wrapped lines hide phrases from search"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF line wrapping: line breaks inside a sentence hide phrases from line-based search

A search for an exact phrase fails when the source file has a line break between two of its words. The rendered page looks the same, the search returns nothing, and an empty result looks the same as a phrase that is not there.

## What happened

We write every paragraph of this guide on one line. Many Markdown style guides and formatters wrap prose at a fixed width instead, often 72 or 80 columns, and YAML libraries wrap long values when they write them. To see what our choice was worth, we wrapped copies of the roughly 170 English pages of this guide with three common tools and searched the copies for phrases that the original pages contained.

At 80 columns, 27% to 29% of 5-word phrases and 46% to 49% of 8-word phrases no longer matched on the page they came from. The three tools gave nearly the same rates. When we wrote the frontmatter back with the default settings of three YAML libraries, or with Prettier set to wrap prose, all 155 descriptions were split across lines.

A coding agent working on the wrapped copy noticed the problem only sometimes. When a plain search returned nothing, the agent retried with a pattern that allowed any whitespace between words, and found the pages. When a plain search found the phrase on one page while it was wrapped on another, the agent usually reported only the page it found.

## Why it happens

**grep and ripgrep match one line at a time.** They split the input at newline characters and test each line on its own. A pattern with a space between two words cannot match where the first word ends one line and the second word starts the next. ripgrep matches across lines only with `-U` (`--multiline`). GNU grep can do it only with `-z`, which treats the whole file as one line.

```text
$ cat deploy.md
Run the export job before the
nightly backup starts.

$ grep -F 'before the nightly backup' deploy.md; echo "exit $?"
exit 1

$ rg -U 'before\s+the\s+nightly\s+backup' deploy.md
Run the export job before the
nightly backup starts.
```

**Markdown hides the break when it renders.** The body of an OKF page is CommonMark (OKF v0.3 §4.2). In CommonMark, a line ending inside a paragraph is a soft line break, and a renderer may show it as a space (CommonMark 0.31.2 §6.8). The rendered page reads "before the nightly backup", so nothing on screen shows that the source splits the phrase. Only two trailing spaces or a backslash make a visible hard line break (§6.7).

**YAML folds the break back into a space when it parses.** A line break inside a plain, single-quoted or double-quoted scalar, or inside a folded block scalar (`>`), becomes one space when the value is loaded (YAML 1.2.2 §6.5, Line Folding). A program that reads the frontmatter gets the whole sentence back, so checks on the parsed value pass while a text search on the file fails. In our test, every wrapped value loaded back equal to the original.

**YAML writers wrap at 80 columns by default.** PyYAML 6.0.4 wraps at a best width of 80 unless you pass `width`. js-yaml 5.5.0 and the `yaml` package 2.9.1 both default `lineWidth` to 80. A tool that loads frontmatter, changes one key and writes the block back can wrap every long description on the way.

**The miss is silent.** grep exits with status 1 when nothing matched, whether the phrase is absent or split. The search tool our test agent used reported "No files found" in both cases. Nothing in the output says that the file has the words with a newline between them.

The chance of a split grows with the length of the phrase. At 80 columns, about 6.4% of the gaps between words in our prose were line breaks. A phrase of k words has k − 1 gaps, so (k − 1) × 6.4% came close to what we measured, for example about 45% for 8 words against 46% to 49% measured. We found this rule of thumb after the measurement, not before.

## What we measured

We took up to 2,000 phrases of each length from the original pages and counted how many no longer matched on their own page after wrapping.

| Copy | 5-word phrases lost | 8-word phrases lost |
|---|---|---|
| Wrapped at 72 columns | 32% | 53–57% |
| Wrapped at 80 columns | 27–29% | 46–49% |
| Wrapped at 100 columns | 21–23% | 36–37% |
| One sentence per line | 18% | 33% |
| Run through Prettier without wrapping (control) | 0.1% | 0.1% |

The ranges cover Prettier 3.4.2 with `proseWrap: "always"`, Python's `textwrap` and GNU `fmt`. With one sentence per line, every lost phrase crossed the end of a sentence. No phrase inside one sentence was lost.

| Frontmatter written by | Descriptions on more than one line (of 155) | 5-word phrases lost from descriptions |
|---|---|---|
| PyYAML, default settings | 155 | 25% |
| js-yaml, default settings | 155 | 26% |
| `yaml` package, default settings | 155 | 30% |
| Prettier with `proseWrap: "always"` | 155 | 26% |
| Any of the three libraries with line width turned off | 0 | 0% |

| Agent test | Runs | Wrapped occurrences missed |
|---|---|---|
| Every question set had a phrase with no plain match | 30 on the wrapped copy, 30 on the original | 0 on either |
| Every phrase had a plain match on at least one page | 9 on the wrapped copy, 9 on the original | 21 of 27 on the wrapped copy, 0 on the original |

## What we did

**Keep one paragraph, or one sentence, per line.** One paragraph per line loses nothing to search. One sentence per line loses only phrases that span two sentences, and it keeps diffs small, which the next section covers.

**Turn off line wrapping wherever a program writes YAML or Markdown.** Prettier's default, `proseWrap: "preserve"`, leaves your line breaks alone.

```python
yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=float("inf"))  # PyYAML
```

```js
jsyaml.dump(data, { lineWidth: -1 })        // js-yaml
YAML.stringify(data, { lineWidth: 0 })      // yaml package
```

**When you cannot change the files, search across lines on purpose.** Escape the phrase, join its words with `\s+`, and run ripgrep with `-U`. On phrases that wrapping had hidden, this found 557 of 558 in the Prettier copy and 531 of 544 in the `textwrap` copy, and it matched no extra files. The misses in the `textwrap` copy were words broken after a hyphen.

```python
import re, subprocess
pattern = r"\s+".join(re.escape(w) for w in phrase.split())
subprocess.run(["rg", "-U", "-l", pattern, "docs/"])
```

Skipping the escape step causes errors. About a third of the hidden phrases contained characters such as `.`, `(` or `*`, and the unescaped pattern failed or matched the wrong text in 65 of 558 cases. GNU `grep -z` found as many as ripgrep, but it printed the whole file, and every match was reported as line 1.

## What it cost, and when not to do this

Long lines make diffs coarse. When you add one word, a line-based diff shows the whole paragraph, 729 bytes at the median in our pages, against 310 to 390 bytes for the 80-column copies. `git diff --word-diff` shows the changed word, and one sentence per line brought the median down to 212 bytes. Wrapped prose has its own diff cost, though: after a one-word edit, 80% to 86% of 80-column paragraphs re-flowed more than two lines, up to 43 lines.

Not every wrapping tool is safe for Markdown. Python's `textwrap` at 80 columns broke 331 lines after a hyphen inside a word and 284 lines inside link destinations, which CommonMark does not allow (§6.3), so those links broke. Prettier did neither.

One-paragraph lines need soft wrap turned on in the editor, and they are harder to read in a terminal pager.

You can leave wrapped prose alone if your documents are searched only after rendering, or only through an index that collapses whitespace. Then the line breaks never reach the search. If a large set is already wrapped, unwrapping it is one big diff on every paragraph. Searching across lines may cost less than that rewrite.

## How we know

This is `measured`, on one bundle, this guide's own English pages, in one run per measurement. Phrases came from about 3,400 paragraphs and list items, with up to 2,000 phrases per length and per copy and one random seed. We checked 200 phrases per copy against GNU grep 3.11 and found no disagreement. The frontmatter test covered 155 pages. The diff test added one word at 500 places.

The agent test used one model at a low reasoning effort, with only file-reading and search tools. The first test, 15 runs per copy with the pass and fail thresholds written before running, found no difference, and 15 more runs per copy with a plainer prompt found none either. We designed the second test, 9 runs per copy on three question sets, after seeing that result, so treat it as exploratory.

We did not test the find command of editors, search over embeddings, or languages that do not put spaces between words. Tool versions: GNU grep 3.11, ripgrep 14.1.1, GNU coreutils 9.4, Prettier 3.4.2, PyYAML 6.0.4, js-yaml 5.5.0, `yaml` 2.9.1.

See also [OKF and search](../compare/okf-and-search.md), and [add keys without breaking existing ones](../frontmatter/add-keys-without-breaking-existing-ones.md) for why a tool should not re-serialize frontmatter it did not change. [A Markdown body in a JSON string](../compare/markdown-body-in-json-or-yaml.md) covers the opposite case, where a whole document sits on one line.
