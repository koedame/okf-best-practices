---
type: Pitfall
title: A second bundle for the same project drifts apart from the first unless you decide how they relate
description: When a project already has a bundle, or text that works like one, a second bundle added beside it ends up with no links to the first and IDs that collide with it. A reader who finds only one gets no hint of the other. In one project a check for leaked private IDs fired on 50 public files because examples used the same IDs as the private bundle.
tags: [adoption, scope, identifiers]
x-okfbp-nav-title: "Two bundles for one project"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A second bundle for the same project drifts apart from the first unless you decide how they relate

Some projects end up with two bundles: one that is the project's own content, and one added later to track its development. If nobody decides how the two relate, they do not link to each other, a reader who finds one has no sign that the other exists, and IDs in one are mistaken for IDs in the other. Decide three things when you add the second one: what each holds, whether and how they point at each other, and how their IDs differ.

## What happened

Among about 20 project bundles that use one traceability tool, five projects had a second body of documents next to their development bundle. Three of them took the forms below; the other two are at the end of this section.

**The product is itself an OKF bundle.** One project's public repository is a bundle: 75 files with a log and some documents that carry `verified`. When it moved to OKF v0.3, the log recorded which breaking changes applied and what the validator reported. The project's private development bundle, created later in a batch, has 4 documents, no log and no `verified`, and its only human change was one line in a legal note. There are 0 links between the two, and neither mentions the other. The development bundle's configuration says that nothing is placed in the repository, which is true of the tool's documents but says nothing about the bundle that the repository is.

**The repository is itself a set of rules.** Another project's repository is a body of development rules in prose. Its development bundle holds notes pulled out of tickets about how those rules are run. Since the bundle was created, the rules gained seven additions. The bundle picked up one of them, when someone worked on the hooks and wrote that rule down as a requirement; the other six appear nowhere in it. The bundle's 16 documents have no link to the rule files, and only two name a rule file in passing, so no check noticed which side is newer.

**Public articles and a private development bundle.** A third project publishes a guide as a bundle in a public repository and keeps its requirements, decisions and test designs in a private bundle. It decided early that the public bundle holds articles only and must not point to the private one. Two things followed:

- **Examples that look like real IDs.** The tool has a check that reports public files naming private bundle IDs. It reports only exact IDs that exist in the bundle, not every string of the same shape. The guide's examples used IDs in the same shape as the private bundle's, a type prefix and four digits, and many of the numbers exist in the bundle. Without an allow-list, it reported 50 public files across five languages, and as far as we checked every one was a false positive. An allow-list of four example IDs brings it to 10; the examples keep adding new numbers.
- **Tests that cannot be tied.** The tool does not tie across repositories, so the public repository's 10 test files, about 230 tests, are tied to no test design in the private bundle.

**IDs that the code already used.** Two more projects keep their code public and their bundle private. In one, the repository already numbered its own decision records with the same prefix the tool uses for decisions, and the application numbered its questions with the same shape as the tool's open questions. The bundle took a different prefix for decisions, and the leak check was turned off for that bundle, with the reason written as a comment in its configuration. The same repository also keeps about 430 domain-knowledge entries in its own data format outside the bundle. In the other project, the decision prefix was changed in the same way, user-facing documents stayed in the public repository, and the leak check stays on.

## What it costs, and how to avoid it

- **Two places that each look complete.** A reader who finds one bundle has no sign that the other exists. When we gave an LLM agent only the older notes, it marked none of its 12 answers as possibly out of date. With one sentence in the notes' root `index.md` naming the other bundle as the source of truth, it marked all 12.
- **A check that stops being trusted.** A check that fires 50 times on examples teaches people to ignore it, and a check turned off catches nothing at all.
- **Coverage that stops at the repository boundary.** Tests on one side cannot be tied to designs on the other.

To avoid it:

- **Write down what each bundle holds**, in the root `index.md` of both, in one sentence each, and name the other bundle there if both are private. If one side is public and must not name the private one, write the relationship on the private side only.
- **Make example IDs impossible to mistake for real ones.** In public text, use a prefix your bundles will never use, or a number shape they do not use, so that a leak check can stay on. On a copy, replacing the about 80 example IDs with a prefix the bundle does not use took the check from 50 files to 1, and that one was an ID our replacement missed.
- **Choose bundle prefixes after listing the numbers the code already uses.** Search the code for every `PREFIX-number` shape before you configure the tool. Changing a prefix later rewrites every ID in the bundle. See [While the originals stay, point to records cited by number instead of copying them](dont-copy-what-is-already-cited.md).
- **If the product is a bundle, ask whether you need the second one.** For a project whose repository already holds its knowledge as a bundle, a development bundle made of notes adds little. If you keep both, link the notes to the files they discuss.

Not fixed yet in the first two projects: the two bundles still have no links to each other, and the notes still sit beside rules that moved on.

## How we know

Experienced. We counted files, links, IDs and commits in the five projects' bundles and repositories, and ran the official validator and the traceability tool's checker on copies, about a week after most of the development bundles were created. At that time the leak check reported 35 files; we checked that the IDs it reported were examples in the guide, and did not look for a real leak among them by other means. The count of about 430 domain entries is a count of ID lines in those data files; we did not compare their content with the bundle.

About two weeks later we measured three parts again. The title's claim, that two bundles drift apart unless someone decides how they relate, still rests on the history of one project: we did not compare it with a pair whose relationship was decided, so the level stays experienced.

- **Drift, recounted.** In the project whose repository is a set of rules, we counted commits on both sides since the bundle was created: seven rule additions, of which the bundle reflects one, and 0 links from the bundle to the rule files. The first count (four additions, 0 bundle changes) was out of date; the bundle had since gained hook requirements and test results.
- **Readers, with an LLM agent as the reader.** We wrote two small made-up bundles for one tool, current documentation and older development notes, that disagree on four facts. We asked an LLM agent to answer questions from them, with and without a sentence in each root `index.md` saying which one is the source of truth. With both bundles in front of it, the agent gave the current value in 24 of 24 answers in both conditions (6 runs each), and flagged the disagreement every time; the titles alone were enough. So the earlier statement that readers cannot tell which one is current did not hold when both were visible. With only the notes in front of it (3 runs per condition, 4 answers each), the agent flagged 0 of 12 answers as possibly out of date without the sentence, and 12 of 12 with it.
- **The leak check.** We ran the tool's checker on copies of the public guide and the private bundle three ways. As configured, it reported 10 files; without the allow-list of example IDs, 50. Without the allow-list, after we replaced every example ID that also exists in the bundle with a different prefix, it reported 1, an ID our replacement had missed. The checker reports only IDs that exist in the bundle, so a same-shape example is reported once the bundle reaches that number.

We did not measure whether people, rather than an agent, looked in the wrong bundle.
