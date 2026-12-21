---
type: Practice
title: "OKF .okf.md suffix: it helps only while it agrees with the frontmatter"
description: "Whether to name OKF concepts x.okf.md. It is valid and halved an agent's tool calls when it did not know the concept rule, but agents trusted the name. With two wrong names, all 6 runs got the list wrong, and no tool we ran flagged them. Keep plain .md unless you also check that names and type agree."
tags: [adoption, naming, paths, checks]
x-okfbp-nav-title: "The .okf.md suffix"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF .okf.md suffix: it helps only while it agrees with the frontmatter

Naming concept files `x.okf.md` instead of `x.md` is valid OKF, and it lets a tool or an agent list concepts without opening files. It does not replace reading the frontmatter, and an agent believes the name over the file. Use the suffix only together with a check that every name agrees with its `type`.

## What happened

The idea is attractive. In a repository where most Markdown is not OKF, a reader cannot tell a concept from a README without opening it. A suffix would make that visible in a file listing, in a glob, and in a code review.

We tested the idea before using it. We checked which tools accept the suffix, how well cheaper tests already find concepts in a real repository, what a rename costs, and how LLM coding agents behave with and without the suffix. We did not adopt it for this site, whose bundle keeps plain `.md`.

## What the specification and the tools do with the suffix

A file is a concept when its name ends in `.md`, it is not `index.md` or `log.md`, and its frontmatter has a non-empty `type` ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). `x.okf.md` ends in `.md`, so it qualifies. The suffix adds no meaning in the specification.

It does change the ID. A concept's ID is its path with the `.md` suffix removed (OKF v0.3 §2), so `tables/orders.okf.md` has the ID `tables/orders.okf`. A site that builds URLs from IDs publishes `/tables/orders.okf/`.

The name decides before the frontmatter does. A file whose name does not end in `.md` is never a concept, whatever its frontmatter says (OKF v0.3 §3.2). An [issue in the OKF repository](https://github.com/open-knowledge-format/open-knowledge-format/issues/42) reports a documentation set of 830 files, 802 of them `.mdx`. The official validator passed a bundle whose only page was `.mdx` as conformant, with zero concepts.

One more thing to weigh is a [proposal in the same repository](https://github.com/open-knowledge-format/open-knowledge-format/issues/41) for a one-file package of a whole bundle, with the extension `.okf`. If it is accepted, `x.okf.md` would be one concept and `x.okf` a packed bundle.

## What we do

We keep `.md` and find concepts by reading the frontmatter. If you want the suffix, for example in a new bundle inside a repository full of other Markdown, add a check that fails when a name and its frontmatter disagree:

```python
for f in markdown_files(bundle_root):          # skips dot-directories
    is_concept = (f.name not in ("index.md", "log.md")
                  and has_nonempty_type(read_frontmatter(f)))
    named_concept = f.name.endswith(".okf.md")
    if is_concept != named_concept:
        fail(f"{f}: name says concept={named_concept}, frontmatter says {is_concept}")
```

The check also catches `index.okf.md` and `log.okf.md`. Those are not reserved names, so the suffix turns a reserved file into an ordinary file without a type.

## Cost, and when not to do it

- **A rename touches every link.** In a copy of this site's bundle, about 150 English concepts in five languages, renaming meant rewriting about 3,300 links and about 600 translation keys. Skipping the rewrite produced about 5,300 errors in our checker.
- **IDs and URLs change.** All of the site's about 770 page URLs changed. Old URLs break unless you add redirects. Moving a concept also calls for a deprecated stub at the old path (OKF v0.3 §5.4), which is one stub per renamed page.
- **Paths outside the bundle break.** Scripts, rules and other documents that name a concept by path need the new name too. In one of our repositories, files outside the bundles mentioned concept paths about 15,000 times. Link rewriters do not touch those.
- **Counting still opens files.** Counting concepts by `type` needs the frontmatter, so the suffix saved about 6% of the bytes read, and no measurable time.
- **A wrong name is silent.** No tool we ran compares the name with `type`.

Do not rename an existing bundle for this. In a clean bundle the suffix adds nothing: excluding `index.md` and `log.md` already gave the exact concept list for this site. Consider it only where concepts sit among many other Markdown files and a name/type check runs on every change.

## How we know

All of this is measured, on one team's repositories and on a made-up repository; your numbers may differ.

- **Acceptance.** The official validator, the official concept scanner, our checker and the site build all accepted renamed bundles with 0 new errors and 0 lost concepts. All IDs gained `.okf`.
- **Cheaper tests.** In a repository with about 7,500 tracked Markdown files, about 4,900 were concepts. Treating a file as a concept when its frontmatter block has a `type:` line, without parsing YAML, was wrong for 1 file: one with invalid YAML. Reading all frontmatter took about 0.06 seconds on a warm cache. Parsing the YAML took about 6 seconds, with or without the suffix.
- **Agents.** An LLM coding agent wrote and ran a script that listed the concepts of a made-up repository and counted them by type. The repository had about 40 Markdown files, 20 concepts and 20 traps. We ran 42 runs in 7 conditions.

| Condition | Exact concept list | Median tool calls |
|---|---|---|
| Concept rule given, all `.md` | 6 of 6 | 2 |
| Concept rule given, `.okf.md` explained | 6 of 6 | 2 |
| Concept rule given, `.okf.md` not explained | 6 of 6 | 2 |
| Concept rule given, two names wrong | 6 of 6 | 2 |
| Rule not given, all `.md` | 6 of 6 | 4.5 |
| Rule not given, `.okf.md` explained | 6 of 6 | 2 |
| Rule not given, two names wrong | 0 of 6 | 4 |

With the concept rule in the prompt, the suffix changed nothing. Without it, the suffix halved tool calls, time and input tokens, but did not raise accuracy. When one concept kept `.md` and one typeless file was named `.okf.md`, every run trusted the names: all 6 missed the concept and 1 also listed the typeless file. We added the conditions without the rule after the first 24 runs, and fixed the pass line before running them.

- **Wrong names in tools.** A typeless `.okf.md` file left the validator's output unchanged. A concept left as `.md` showed up only through broken links, not through its name.

Migrating without renaming is covered in [Keep file names and locations when you migrate](keep-paths-stable.md). Why a typeless `.md` is allowed in a bundle is in [Migrated and unmigrated pages can share a bundle](mixed-bundles-are-valid.md).
