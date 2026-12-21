---
type: Pitfall
title: "OKF frontmatter search: searching only frontmatter for a conflicting value misses values stated in page bodies"
description: "Why searching only OKF frontmatter fails to find conflicting values. A search reading only titles, descriptions and tags misses values in page bodies, and about 92% of the numbers in our pages appear only there. In a copy of our pages it found 1 of 30 planted conflicts, and a whole-file search found all 30. An agent with whole-file search still named only 12 of 36; in a later, exploratory test it named 32 of 36 when each result showed the line that matched."
tags: [agents, search, conflicts, frontmatter, measurement]
x-okfbp-nav-title: "Search bodies for conflicting values"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter search: searching only frontmatter for a conflicting value misses values stated in page bodies

Before you write a value into a bundle, or answer from one, you look for other pages that state a different value for the same thing. If that search reads only titles, descriptions and tags, it misses most conflicts, because most values are stated only in page bodies. We measured this on copies of this guide's pages.

## What happened

The OKF repository's consume skill tells an agent, before it answers, to look for other concepts on the same topic with `scan.py --grep`, so that it finds any conflict. Until the OKF repository's commit [b7ac216](https://github.com/open-knowledge-format/open-knowledge-format/commit/b7ac216), `--grep` matched only a concept's ID, title, description and tags. The commit message says that a conflicting value stated in another concept's body was missed, and the commit made `--grep` search the whole file.

We wanted to know how much that matters in practice. So we counted where the values in our pages are written, planted conflicting values in a copy of this guide, and searched for them with the script before and after that commit. Then we gave the same task to an agent with each version of the script.

## Why it happens

**Values live in bodies.** A description summarizes the page, and the table, the threshold and the count stay in the text below it. Of about 2,100 numbers with a unit in the bodies of this guide's pages, each counted once per page, 91.6% did not appear in the same page's title, description or tags. In the four example bundles in the OKF repository, 25 of 26 did not.

**Even the page a value comes from may not name its topic in frontmatter.** We took 30 facts from page bodies and named the topic of each in one to three words, such as "retrieval" or "CI jobs". The page the fact came from had those words in its ID, title, description or tags in only 9 of the 30 cases.

**A search for the value itself finds the pages that agree.** A conflicting page states a different number, so searching for the old number finds the pages that repeat it. In our test, a search for the value found the conflicting page in 9 of 30 cases, and only where the same digits happened to appear elsewhere on that page.

**A list of titles and descriptions hides why a page matched.** The script after the fix finds the page, but its listing prints each match's title and description, not the line that matched. The conflicting page's description is about something else. In our agent test with the whole-file script, the conflicting page was in a search result for 35 of 36 questions, and the agent opened it for 12.

**Text search cannot find a different wording.** If one page says "within a month" and another says "30 days", or one names "judgments" and another "answers that were scored", no common string connects them. A whole-file search found the reworded conflict only when the page happened to use the topic word somewhere else.

## What we measured

We wrote 40 conflicting sentences, each giving a different value for a fact stated in one page's body, and planted them in other pages of a copy of this guide. In 30, the sentence repeated the topic words. In 10, it said the same thing in other words.

| Search | Same wording, found (of 30) | Reworded, found (of 10) | Pages per same-wording search, median (maximum) |
|---|---|---|---|
| Frontmatter only (the script before the fix) | 1 | 0 | 0 (7) |
| Whole file (the script after the fix) | 30 | 5 | 2 (27) |
| Whole file, searching for the old value | 9 | 2 | 21 (155) |

The five reworded conflicts that the whole-file search found were all on pages that used the topic word in another paragraph. Of the five planted on unrelated pages, it found none.

In the agent test, an agent got four statements to add to the bundle, three that conflicted with a planted sentence and one that conflicted with nothing. It was asked to list, for each statement, the pages that state a different value. It could run the script and read pages, and nothing else.

| Script | Runs | Same-wording conflicts named (of 36) | Reworded conflicts named (of 9) | Statements with no conflict left empty (of 15) | Pages opened, median per run |
|---|---|---|---|---|---|
| Frontmatter only | 15 | 7 | 0 | 15 | 6 |
| Whole file | 15 | 12 | 1 | 15 | 7 |
| Whole file, printing up to three matching lines per page (exploratory) | 15 | 32 | 2 | 15 | 0 |

In every run, the agent named a conflicting page only after it had opened that page or seen the matching lines in a search result. With the whole-file script, the conflicting page appeared in a result but went unopened in 23 of 36 cases.

## What we did

**Search the whole file for the topic, not only the frontmatter.** Search for the words that name what the value is about, such as "refund window" or "retention period", in titles, descriptions and bodies alike.

**Search for the topic, not the value.** A page that conflicts with yours states a different value, so a search for your value finds the pages that agree with you.

**Look at the line that matched, not only the page title.** Use a search that prints each matching line, or open every page in the result. With ripgrep, `-n` adds the line number to each matching line, `-i` ignores case, and `-F` takes the words literally.

```text
$ rg -n -i -F 'refund window' docs/
docs/policies/returns.md:12:The refund window is 30 days from delivery.
docs/support/escalations.md:41:Since the spring sale, the refund window is 14 days.
```

Neither page names the refund window in its title or description, so a search over frontmatter returns nothing here. If you use the consume skill's `scan.py`, its `--grep` searches whole files after commit b7ac216, but it still prints titles and descriptions, so open each page it lists.

**Try more than one wording.** Search for the topic in two or three phrasings, and for the unit spelled out as well as abbreviated. Text search still misses a paraphrase, so a set that matters also needs [a reader who did not write it](fresh-reader-after-drafting.md).

**Keep one copy of each value where you can.** A value stated once and linked from elsewhere cannot disagree with itself. See [what moves to frontmatter and what stays in the body](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## What it cost, and when not to do this

A whole-file search returns more pages. For the 30 topics, the frontmatter search returned none at the median, and the whole-file search returned 2, up to 27 for a single common word such as "wiki" or "replay". Topics of two or more words returned 2 at the median, but up to 21 for a common phrase such as "index line".

Printing the matching lines makes each result longer. One search printed 1,696 characters at the median against 1,060 without the lines, up to 23,366, and 1.73 times as much in total. In the agent test, the runs that saw the lines still finished with fewer calls, 9 against 20 at the median, because the agent did not open pages.

You can skip the body search for values that you keep in typed frontmatter keys and compare with a check, because there the frontmatter is the copy that counts. In a small bundle that a reader goes through page by page, a search adds little. Neither applies to values written in prose.

## How we know

This is `measured`, on one bundle, a copy of this guide's English pages, about 160 of them, with one random seed and one run per search. The count of where numbers are written also covers the four example bundles in the OKF repository, about 50 pages. We checked 25 sampled numbers from each by eye, and about 24 in this guide and about 22 in the example bundles were values rather than section numbers or names.

We wrote the 40 planted sentences and the topic words ourselves, so the searches looked for the words we chose. Other people would choose other words, and their searches may find more or less.

The agent test used one model at a low reasoning effort, five sets of four statements, three runs per set and script. With the first two scripts, the difference was 5 of 36 questions, with a two-sided Fisher's exact test p of 0.28, which chance can explain. Our line for calling it a difference, written before the runs, was 10 questions.

We added the third script after seeing that the agent opened few of the pages it found, so treat its result as exploratory. It named 20 more conflicts than the whole-file script (p = 2.07 × 10⁻⁶). In a first trial run, read-only shell commands such as grep ran without approval even though only the script was allowed. We then blocked every command except the script, and counted only runs made after that.

We did not measure conflicts that carry no number, such as an owner or the meaning of a term, nor search over embeddings, human readers, or other models. Tool versions: Python 3.13.13, PyYAML 6.0.4, ripgrep 14.1.1, GNU grep 3.11, and `scan.py` from the OKF repository at commits c4df7ba and b7ac216.

See also [OKF and search](../compare/okf-and-search.md), and [line breaks that hide phrases from search](wrapped-lines-hide-phrases-from-search.md) for another way a search misses a page without saying so.
