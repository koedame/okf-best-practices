---
type: Pitfall
title: "OKF x- keys: generic tools ignore your extension keys"
description: "Why OKF viewers and graph tools do not show relationships stored in x- keys: a generic OKF tool keeps your x- keys but does not read them as relationships, so links stored only in frontmatter are invisible. Generate the same relationships into the body as ordinary Markdown links."
x-okfbp-nav-title: "Generic tools ignore your extension keys"
tags: [extensions, links, interoperability]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF x- keys: generic tools ignore your extension keys

If your tool stores relationships in an extension key, every other OKF tool will see your pages as unconnected. The specification makes other tools keep your keys, not understand them. Put the relationships in the body as well, as ordinary Markdown links that your tool writes.

This follows from the specification, and we checked it: five tools that build links or a graph from OKF pages found none of the relationships kept only in an extension key, and all of them found the same relationships once they were written into the body.

## What the specification promises, and what it does not

The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) reserves the `x-` prefix for producers: future versions will not define keys that start with `x-`, and producers should name their keys `x-<producer>-<name>` (OKF v0.3 §4.1). Consumers must not reject unknown keys, and a producer that changes an existing file must keep them (OKF v0.3 §4.1, §11).

That is a promise to carry your data safely. It is not a promise to interpret it. The bundle graph is defined as links to concepts inside the bundle plus the edges given by named path fields such as `resource`, `sources[].resource` and `superseded_by` (OKF v0.3 §6.2, §6.4). An extension key is not one of those. A link is untyped (OKF v0.3 §2), and typed relations are listed as considered and deferred (OKF v0.3 §12.2).

## What this meant for us

Our traceability tool records that a design derives from a requirement and that a test verifies it. Those relations have types, and the body's links cannot carry a type, so the tool keeps them in an extension key:

```yaml
---
type: Design
title: Order export module
description: Which module writes the nightly order export, and which requirements it serves.
x-acme-id: DES-0007
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: derived-from
    target: REQ-0014
---
```

A generic viewer reading this bundle draws `DES-0007` with no edges. An agent that only follows links from page to page never reaches the requirements. An agent that can search may still find them, because the IDs appear on the requirement pages too, but it needs an extra step to get there. The information is in the file, and only our own tool reads it as a relationship.

A validator does not help either. When we put a path to a page that does not exist into an extension key, the official validator said nothing. The same broken target written as a body link was reported.

## What we did: generate the links into the body

The tool writes the same relationships at the end of the body, between two markers, as plain Markdown links with relative paths:

```markdown
<!-- acme-generated-links: start -->
## Related pages

- Derives from: [REQ-0012 Export runs nightly](../requirements/REQ-0012.md)
- Derives from: [REQ-0014 Export is idempotent](../requirements/REQ-0014.md)
- Verified by: [TEST-0031 Export twice, compare](../tests/TEST-0031.md)
<!-- acme-generated-links: end -->
```

Three rules keep this safe:

1. **The frontmatter is the source; the block is output.** People and agents never edit between the markers. The tool rewrites the block from the extension key on every build.
2. **The block is left out of the page's fingerprint.** Regenerating it must not make the page look changed and send its dependents back for review. See [fingerprint normalized content](../extensions/fingerprint-normalized-content.md).
3. **The block uses the specification's link form.** `[text](target)` with a path relative to the page (OKF v0.3 §6, §6.1). A `[[wikilink]]` is not a link under the specification and would not help.

The relation type survives as words in the link line. A generic tool sees an untyped edge, which is all the specification defines; a person reading the page sees the type.

## What it costs, and when not to do it

- **Duplication.** The same fact lives in two places. Generating one from the other removes the risk of drift, but only if nobody hand-edits the block. If your tool cannot regenerate on every build, the copies will drift.
- **Longer pages and noisier diffs.** Every change to a relationship shows up twice in review: once in frontmatter, once in the body.
- **Skip it when nothing else reads the bundle.** If only your own tool will ever open these files, the body block buys nothing. Add it when you publish the bundle, hand it to agents that follow links, or use an OKF viewer.

The same reasoning applies to other data you keep in extension keys. A hash in `x-acme-sha256` is checked by your checker and by nothing else; another tool treats the matching `sources` entry as an ordinary reference. That is fine, as long as you do not expect the other tool to notice the hash is wrong. The wider list of what frontmatter cannot do by itself is on [what frontmatter alone could not do](what-yaml-alone-cannot-do.md).

## How we know

The argument starts from the specification's definitions of links, path fields and the bundle graph (OKF v0.3 §2, §4.1, §6.2, §6.4). We then measured it on two small test bundles. In the first, a design page's relationships to three other pages were kept only in extension keys, once as IDs and once as relative paths. The second was the same, plus a generated block of body links. We ran eight tools over both: the graph builder of the reference viewer, the official validator, the reference scanner and the reference document model from the specification's repository, and four common Markdown parsers, in JavaScript and Python. Each tool is deterministic, so we ran each once.

- The five tools that produce links or graph edges found 0 of 3 relationships in the first bundle and 3 of 3 in the second.
- The validator ignored a broken path inside the extension key and reported a broken body link.
- The scanner reported neither kind of relationship. The document model kept all three extension keys, unchanged, through a read and write.

We also asked a language-model agent with file and search tools, five times for each bundle, which requirements the design derives from. It answered correctly every time in both bundles. Without the body block it used about two tool calls on average; with it, about one. So "never reaches" holds for agents that only follow links, not for agents that search. We did not test other OKF tools, large bundles, or bundles where the IDs appear nowhere else. A tool that knows your producer's keys could read them. Check the tools you depend on.
