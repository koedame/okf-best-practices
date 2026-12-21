---
type: Practice
title: "OKF index reachability: check that every concept is reachable from an index, and print the missing line"
description: "How to check that every OKF page is listed in an index.md: the specification does not require an index, but a page no index links to is a page readers do not find. Make reachability from the root index a check, and have the check print the exact line to add and the index file to add it to."
tags: [index, checks, agents]
x-okfbp-nav-title: "Every concept reachable from an index"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF index reachability: check that every concept is reachable from an index, and print the missing line

A reader who starts at a bundle's root `index.md` sees only the pages the indexes link to. We made "every concept is reachable from the root index" a check. When a page is not reachable, the check prints the line that fixes it, so the writer copies it instead of composing it.

## What the specification leaves to you

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) makes indexes optional. An `index.md` MAY sit at any level of the bundle, and a producer may generate it (OKF v0.3 §8). A consumer MUST NOT reject a bundle because an `index.md` is missing, and may build one itself (OKF v0.3 §8, §11). So reachability is not a conformance rule. It is a rule you add because your readers, people and agents, start from the index.

## What happened

Many of our pages are written or edited by coding agents. The mistakes that kept appearing were small and mechanical: a new page with no line in any index, a `type` outside our vocabulary, a relative path written from the wrong directory. We had written the rule down ("add the page to the index"). Written rules are not always read at the moment they matter, and a missing index line breaks nothing visible, so nobody noticed until someone looked for the page.

Before the check, our how-to pages had no index file. The entry point was a reference table in the always-loaded instructions. Of about 150 how-to pages, about 60 were named in that table, and 5 (3%) were named in no other file at all. A reader could find those 5 only by searching for them.

## What we did

The checker starts at the bundle's root `index.md`, follows the links in index files, and marks every concept it reaches. For each concept it does not reach, it finds the nearest `index.md` by walking up from the page's directory, and prints the line to add there. The line is built from the page's own `title` and `description`, in the form the specification gives for index items (OKF v0.3 §8).

```text
cards/retry-with-jitter.md: not reachable from index.md. Add this line to cards/index.md:
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay so that clients that failed together do not retry together.
```

In pseudo-code:

```python
reached = follow_index_links(bundle / "index.md")    # root index, then each index it links to
for page in concepts(bundle):
    if page in reached:
        continue
    index = nearest_index(page)                       # first index.md walking up from the page
    target = relpath(page, index.parent)
    print(f"{page}: not reachable from index.md. Add this line to {index}:")
    print(f"* [{page.title}]({target}) - {page.description}")
```

The nearest index matters in a large bundle. A card belongs in the cards index, not in the root index next to the section headings. Printing the destination removes the second decision the writer would otherwise get wrong.

The same check fails on the other index problems we saw:

- a link in an index that points to a file that does not exist
- a bundle with no root `index.md`
- a root `index.md` without `okf_version`, which the specification says producers SHOULD include (OKF v0.3 §8.1)
- an `index.md` below the root that has frontmatter, which the specification reserves for the root (OKF v0.3 §8)

Since the check began, about 100 pages have been added to the checked bundles by hand, in about 85 commits. A further batch of about 130 generated pages arrived in one commit; we count it apart.

- 95 of the hand-added pages (98%) were linked from an index in the same commit that added them, all from the nearest index, as the check asks.
- The other 2 were linked by the next commit, less than a minute later.
- 66 of those 95 index lines (69%) were exactly the line the check prints. In the other 29, the writer had shortened or reworded the description (18), the title (1), or both (10). Those lines still pass, since the check asks for a link, not for the printed wording.

Today the check reports no unreachable page in any checked bundle.

The rule that writers follow when the check stops them is a table with the same messages and fixes, so the check and the text never disagree. See [let the checker write the line](../agents/let-the-checker-write-the-line.md) and [enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md).

## What it costs, and when not to do it

Every new page costs one index line, and every removed page one deletion. The check reads every page in every bundle, so its speed matters once you have thousands of files; see [make the checker fast](../checks/make-the-checker-fast.md). The printed line is only as good as the page's `description`, which is one reason we require it; see [require title and description](../frontmatter/require-three-keys.md).

If you generate your indexes from frontmatter, which the specification allows (OKF v0.3 §8), every page is reachable by construction and you do not need this check. Generate instead.

## How we know

We measured this in the version history of one repository kept by a small team.

- Before: the how-to pages at the version immediately before the check, about 150, and whether each one's file name appeared in the entry table or in any other Markdown file. One count.
- After: every page added to a checked bundle since the check began, about 230, and whether the same commit added an index line that links it. We treated "some index file in the bundle links the page" as reachable and did not follow the chain of indexes from the root. We compared each index line with the line the check would print for that commit. One pass over the history.

We could not count how often the check stopped a writer before a commit. The check runs before a change is committed, and those runs leave no record. So the numbers show the result with the check in place, not how many mistakes it caught. The "before" numbers come from a different arrangement, a table instead of index files, so they are not a controlled comparison. We have not measured whether readers find pages more often. The other mistakes listed above, such as a type outside the vocabulary, are not counted on this page.
