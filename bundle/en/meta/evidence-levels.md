---
type: Policy
title: "OKF evidence levels: every practice states one of four evidence levels, and no page claims a higher one than it has"
description: "How this OKF guide labels how well each claim is backed: each practice and pitfall is labeled measured, experienced, anticipated or reasoned, in its frontmatter and in its first lines. When the material sits between two levels, the page takes the weaker one."
tags: [meta, evidence]
x-okfbp-nav-title: "Evidence levels"
x-okfbp-okf-version: "0.3"
---

# OKF evidence levels: every practice states one of four evidence levels, and no page claims a higher one than it has

Each practice and pitfall in this guide tells you how strong its footing is: `measured`, `experienced`, `anticipated` or `reasoned`. The label is in the page's frontmatter and is repeated in words near the top, so a reader who opens only that page knows how far to trust it.

## The four levels

| Level | Meaning | How the page reads |
|---|---|---|
| `measured` | We ran it and counted. | "We measured…", followed by the number, what was counted, at what size, and how many times. |
| `experienced` | It happened to us, but we did not count it. | "This happened when…" |
| `anticipated` | We saw the problem coming and avoided it. We never paid the cost, so we cannot prove the cost. | "We expected… so we…" |
| `reasoned` | An argument from the specification or from first principles. | "The specification says… which implies…", with section numbers. |

The levels are ordered from strongest to weakest footing in what happened to us. `reasoned` is not a weak claim about the specification: a statement about what the [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) says is cited by section and can be checked against the text. It is weak only as evidence of what will happen in practice.

## Where the label appears

The label is an extension key in the frontmatter. Future OKF versions will not define keys that start with `x-`, and the specification asks producers to name their own keys `x-<producer>-<name>` (OKF v0.3 §4.1).

```markdown
---
type: Pitfall
title: Links are not dependencies
description: Treating every link between pages as a dependency multiplied our staleness warnings about 14 times. Keep links for reading and declare dependencies separately.
tags: [links, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---
```

- **Practice and Pitfall pages must carry a level.** These are the pages that tell you to do or avoid something.
- **Concept, Comparison and Playbook pages carry one when they make a claim about what works.** For example, a page on benefits and costs carries the level of the count in its title.
- **Overview, Reference and Policy pages usually do not carry one.** They describe the specification, define terms, or set rules for this guide. An Overview page that reports a count carries the level of that count.

The first lines of the body say the same thing in words, so the level survives when a page is read as plain text.

## Rules for assigning a level

**Do not promote a level.** An `anticipated` problem is not written as if it happened. An `experienced` event is not written with numbers we did not take.

**Take the weaker level when in doubt.** If the material behind a page sits between two levels, the page takes the weaker one. A page that combines a measured part and an unmeasured part takes the level of the claim in its title, and the body says which parts were measured.

**A measurement is one team's measurement.** A `measured` page states what was counted, at what size, and how many times, and says that your numbers may differ. It is not written as a law. Most pages come from one documentation set of about 3,000 files and from the repository of our own tool. Many pages also report tests in which an LLM agent did a task on a made-up bundle, and those pages say how many runs each condition had. Some pages also draw on about 20 project bundles that use the same tool, the largest about 1,400 documents and twelve with 4 to 11 documents each. That is still one team's measurement, and the "How we know" section of each page says which bundles a count comes from.

**Round sizes, keep ratios.** Counts that would identify a real system are rounded ("about 1,000 reference cards"). Percentages, ratios and timings are given as measured (54.2%, about 14 times, 4.0 to 4.9 seconds).

**State what was not measured.** If a comparison was never run, the page says so instead of implying a result. For example, the page comparing OKF with retrieval-augmented generation measured an index against keyword and embedding retrieval. It did not let the agent open pages after retrieval, and it did not measure its design statement that the two work at different layers. The page says both. See [OKF and RAG](../compare/okf-and-rag.md).

**Change the evidence, not the label.** A level goes up only when there is new evidence to report, and the page is rewritten to report it.

## Related pages

How pages are updated and translated is on [How this guide is maintained](how-this-guide-is-maintained.md). The voice these labels are written in is set by the [tone of voice](tone-of-voice.md).
