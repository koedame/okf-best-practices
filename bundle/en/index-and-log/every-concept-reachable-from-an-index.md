---
type: Practice
title: Check that every concept is reachable from an index, and print the missing line
description: The specification does not require an index, but a page no index links to is a page readers do not find. Make reachability from the root index a check, and have the check print the exact line to add and the index file to add it to.
tags: [index, checks, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Check that every concept is reachable from an index, and print the missing line

A reader who starts at a bundle's root `index.md` sees only the pages the indexes link to. We made "every concept is reachable from the root index" a check. When a page is not reachable, the check prints the line that fixes it, so the writer copies it instead of composing it.

## What the specification leaves to you

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) makes indexes optional. An `index.md` MAY sit at any level of the bundle, and a producer may generate it (OKF v0.3 §8). A consumer MUST NOT reject a bundle because an `index.md` is missing, and may build one itself (OKF v0.3 §8, §11). So reachability is not a conformance rule. It is a rule you add because your readers, people and agents, start from the index.

## What happened

Many of our pages are written or edited by coding agents. The mistakes that kept appearing were small and mechanical: a new page with no line in any index, a `type` outside our vocabulary, a relative path written from the wrong directory. We had written the rule down ("add the page to the index"). Written rules are not always read at the moment they matter, and a missing index line breaks nothing visible, so nobody noticed until someone looked for the page.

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

The rule that writers follow when the check stops them is a table with the same messages and fixes, so the check and the text never disagree. See [let the checker write the line](../agents/let-the-checker-write-the-line.md) and [enforce with checks, not prose](../checks/enforce-with-checks-not-prose.md).

## What it costs, and when not to do it

Every new page costs one index line, and every removed page one deletion. The check reads every page in every bundle, so its speed matters once you have thousands of files; see [make the checker fast](../checks/make-the-checker-fast.md). The printed line is only as good as the page's `description`, which is one reason we require it; see [require title and description](../frontmatter/require-three-keys.md).

If you generate your indexes from frontmatter, which the specification allows (OKF v0.3 §8), every page is reachable by construction and you do not need this check. Generate instead.

## How we know

This is experienced. The mistakes above happened repeatedly when agents wrote pages, and after the check began printing the exact line, the fix became copying that line. We did not count how often each mistake occurred before or after the change.
