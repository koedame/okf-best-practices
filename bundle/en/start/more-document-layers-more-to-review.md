---
type: Concept
title: "OKF document layers: each added document layer adds review work, so pick the number of layers you can review"
description: "How many document layers should an OKF bundle have? In one project, going from three to five layers raised the documents' size relative to the code from 40% to 72% in two recounts, about 1.8 times. A health check flags documents longer than the code. Choose layers by what you can review, and drop layers that only copy the implementation."
tags: [start, layers, review]
x-okfbp-nav-title: "More document layers, more to review"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF document layers: each added document layer adds review work, so pick the number of layers you can review

Every layer of documents you add (needs, requirements, architecture and so on) is more text that somebody has to read and keep true. The amount of text grows faster than the code does. Decide the number of layers by what your reviewers can carry.

## What we counted

In one project of ours, the documents were once kept at three layers and later at five. We recounted both versions from version history. The count is every line of Markdown under the documents directory, divided by the lines of code the project's scripts and assets contain.

| Layers | Document lines | Code lines | Documents relative to code |
|---|---|---|---|
| 3 | about 1,570 | about 3,880 | 40% |
| 5 | about 2,840 | about 3,930 | 72% (56% with blank lines removed) |

The code was almost the same size at both points, and the documents grew about 1.8 times. Our earlier record of this change said 45% and 81%. We could not reproduce those two values: the record does not say how lines were counted or which snapshot was used. The growth factor of about 1.8 did reproduce, so we use our recounts.

Later, the same project's documents stood at 23% of the code. That count differs: it uses body lines only (no frontmatter, no traceability section, no blank lines, no deprecated documents), about 12,000 lines against about 54,000 lines of code. A second bundle with four layers and 224 documents came to 39% on the same method, about 4,600 lines against about 11,800.

Do not compare the 40% and 72% values with the 23% and 39% values. The counting methods differ.

## What we did

We treat the number of layers as something to choose and to defend, not as a given.

- Write down, for each layer, why you keep it or drop it.
- Count the ratio, and read it as a signal. Our health check reports "documents are longer than the code" when the ratio passes 1.0. The threshold is the tool author's starting point. It has not been validated as a standard.
- When the ratio is high, cut text that copies the implementation. Keep what describes behavior.

## What it costs, and when not to do this

- **A ratio is blunt.** It does not know which lines are worth reading. Two documents with the same length can differ by a lot in value.
- **Most of our bundles cannot show it.** Only one of 22 declared where its code is, so the check does nothing for the others.
- **Fewer layers is not the goal.** If your reviewers can carry five layers, keep five. The point is to know what you committed to.

## How we know

The counts are measured from version history of one project at two points in time, plus one other bundle. This is not a controlled comparison: the two snapshots are different points in one project's history, and other things changed. The ratio shows how much text there is, not how much of it gets read. Your project will give different numbers.
