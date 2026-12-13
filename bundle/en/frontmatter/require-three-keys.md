---
type: Practice
title: Require title and description, not only type
description: The specification requires only type, but an index line is built from a title and a description. Make all three keys mandatory in your own bundle and reject pages that lack them, with a different message for each way a page can fail.
tags: [frontmatter, index, checks]
x-okfbp-nav-title: "Require title, description, type"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Require title and description, not only type

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) requires one frontmatter key, `type`. We require three, `type`, `title` and `description`, because the index we wanted to read is made of titles and descriptions. This is a rule we chose and enforced. In a small lookup test, it mattered little where file names already say what a page is.

## What the specification asks for

The specification is explicit that `type` is enough: "`type` is the only key that is always required. A concept that has only `type` is fully conformant" (OKF v0.3 §4.1). `title`, `description`, `resource` and `tags` are optional (OKF v0.3 §4.1).

The same specification describes an index as a list of lines in the form `* [Title](url) - description`, and says each item SHOULD include the concept's `description` (OKF v0.3 §8). So the index it recommends needs two keys it does not require. If a page has no `description`, whoever writes its index line has to invent one, and an invented line is the kind of line that misleads readers.

We also picked these three because the breaking changes from v0.1 to v0.3 did not touch them. Those changes were to timestamps, citations, path resolution and trust tiers (OKF v0.3 §13.1, Appendix B.1).

## What we did

Every concept in our bundles carries this much frontmatter. `tags` stays optional.

![Only type is required by the specification; title and description are what each index line is built from.](require-three-keys.svg)

```markdown
---
type: Playbook
title: Rotate the signing key
description: Replace the signing key every 90 days and keep the old key valid for seven days so running clients can switch.
tags: [security, keys]
---
```

A checker we wrote rejects any page that breaks the rule. It separates the ways a page can fail, because each one has a different fix:

```text
how-to/rotate-keys.md: no frontmatter. Add type, title and description between --- lines at the top. type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/restore-backup.md: frontmatter has no type. Add a type line; type is one of: Overview, Concept, Playbook, Reference, Policy
how-to/old-notes.md: frontmatter is not a YAML mapping (line 3: mapping values are not allowed here)
how-to/purge-cache.md: frontmatter is missing description
```

A page with no frontmatter needs the whole block. A page with frontmatter but no `type` needs one line. A page whose YAML does not parse needs a syntax fix before anything else, and the specification requires frontmatter to parse as a YAML 1.2 mapping (OKF v0.3 §4). One generic "invalid frontmatter" message would send the writer looking in the wrong place.

We broke one page five ways, each on its own copy of a bundle, and ran both our checker and the official validator:

| What we broke | Official validator | Our checker |
|---|---|---|
| Removed the frontmatter | warning: not a concept | no frontmatter; add type, title and description |
| Removed `type` | warning: not a concept (the same) | frontmatter has no type |
| Broke the YAML | error: frontmatter does not parse | not a YAML mapping, with line and column |
| Removed `description` | nothing | frontmatter is missing description |
| Removed `title` | nothing | frontmatter is missing title |

The validator is right by the specification: the last two pages are conformant. It also gives the first two cases the same message, though one needs a whole block and the other needs one line. The checker's tests are named after these cases, so the tests double as the rule's specification; see [test names as specification](../checks/test-names-as-specification.md).

Some Markdown files are not concepts and should stay that way: a `README.md`, an instructions file for an agent. The specification lets them sit in a bundle without a `type` (OKF v0.3 §3.2). We list them in an exclusion table with a reason for each, so the checker skips them on purpose rather than by accident; see [exclusions need reasons](../adopt/exclusions-need-reasons.md).

## What it costs, and when not to do it

The main cost is the descriptions. Every page needs a sentence that someone wrote after reading it, and when we moved about 360 existing pages, we wrote those sentences one page at a time. See [write descriptions by reading](write-descriptions-by-reading.md).

This is a producer rule. Apply it to bundles you write. Do not apply it to bundles you read: a consumer MUST NOT reject a concept because an optional key is missing (OKF v0.3 §11). If your tool reads someone else's bundle, fall back to the file name when `title` is absent and to an empty description when `description` is absent.

We tested what a reader loses when the keys are missing. We built this guide's index of about 150 pages twice. One version had each page's title, path and description. The other had what a reader falls back to for a page with only `type`: the file name as the title, the path, and no description. Another writer, who saw neither index, wrote 25 questions from page bodies; 5 of those pages were left out of both indexes. An LLM reader named one page per question, three times per version.

| Index line | Right page (60 answers) |
|---|---|
| Title, path and description | 60 (100%) |
| File name and path only | 56 (93%) |

The fallback lost one question three times and another once, and the difference could be chance (p = 0.12). Our file names are shortened titles, so the fallback was a good one. Where names said little, descriptions mattered more. In an index of project bundles whose titles were code names, an LLM reader picked the right bundle 65% of the time without descriptions and 89% with them; see [write descriptions by reading](write-descriptions-by-reading.md).

Skip the rule if nobody reads your index, or if a generator writes your pages and their metadata together from a source that already holds a title and summary. In both cases the extra keys add work without adding a reader.

A bundle that a tool maintains carries much more than these three keys; what moves into its frontmatter and what stays in the body is on [Put what a tool compares in frontmatter and what a reader weighs in the body](what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## How we know

This is reasoned. We derived the rule from the specification's index format (OKF v0.3 §8) and enforced it with a check. We have not shown that the rule itself helps readers. In the lookup test above, a fallback index built from our file names did almost as well as the full one. We had written down before the runs that a gain under 10 points, or p of 0.05 or more, would not support the claim; the gain was 7 points, with p = 0.12. That test used one LLM model, about 150 index lines, 25 questions and three runs per version, scored by exact match. We did not test a bundle whose file names are numbers, dates or abbreviations. In a related test, putting pages into the OKF shape did not change how many questions an LLM agent answered correctly; see [structure did not raise accuracy](../agents/structure-did-not-raise-accuracy.md). What the rule gave us is an index that every page appears in with a sentence that describes it.

That part we counted. In our checked bundles, all of about 1,700 concept pages have a title and a description, and all of about 1,700 index lines to them carry a description. 96% of those lines repeat the page's description word for word. The other 4% were shortened or reworded when the line was written, so even with the key required, an index line can drift from its page. We found no large bundle without the rule to compare with: the traceability tool we use also requires both keys, so its pages have them too. The five failure messages above come from one run on copies.
