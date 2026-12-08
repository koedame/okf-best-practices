---
type: Pitfall
title: A second bundle for the same project drifts apart from the first unless you decide how they relate
description: When a project already has a bundle, or text that works like one, a second bundle added beside it ends up with no links to the first and IDs that collide with it. In one project a check for leaked private IDs fired on 35 public files because examples in the public text used the same ID shape as the private bundle.
tags: [adoption, scope, identifiers]
x-okfbp-nav-title: "Two bundles for one project"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A second bundle for the same project drifts apart from the first unless you decide how they relate

Some projects end up with two bundles: one that is the project's own content, and one added later to track its development. If nobody decides how the two relate, they do not link to each other, readers cannot tell which one is current, and IDs in one are mistaken for IDs in the other. Decide three things when you add the second one: what each holds, whether and how they point at each other, and how their IDs differ.

## What happened

Among about 20 project bundles that use one traceability tool, five projects had a second body of documents next to their development bundle. Three of them took the forms below; the other two are at the end of this section.

**The product is itself an OKF bundle.** One project's public repository is a bundle: 75 files with a log and some documents that carry `verified`. When it moved to OKF v0.3, the log recorded which breaking changes applied and what the validator reported. The project's private development bundle, created later in a batch, has 4 documents, no log and no `verified`, and its only human change was one line in a legal note. There are 0 links between the two, and neither mentions the other. The development bundle's configuration says that nothing is placed in the repository, which is true of the tool's documents but says nothing about the bundle that the repository is.

**The repository is itself a set of rules.** Another project's repository is a body of development rules in prose. Its development bundle holds notes pulled out of tickets about how those rules are run. Since the bundle was created, the rules gained four additions; the bundle changed 0 times. The notes have no link to the rule text and name no file in it, so no check noticed, and only reading both side by side shows which is newer.

**Public articles and a private development bundle.** A third project publishes a guide as a bundle in a public repository and keeps its requirements, decisions and test designs in a private bundle. It decided early that the public bundle holds articles only and must not point to the private one. Two things followed:

- **Examples that look like real IDs.** The tool has a check that reports public files naming private bundle IDs. It reported 35 public files. The guide's examples used IDs in the same shape as the private bundle's, a type prefix and four digits, and as far as we checked every one was a false positive.
- **Tests that cannot be tied.** The tool does not tie across repositories, so the public repository's 10 test files, about 230 tests, are tied to no test design in the private bundle.

**IDs that the code already used.** Two more projects keep their code public and their bundle private. In one, the repository already numbered its own decision records with the same prefix the tool uses for decisions, and the application numbered its questions with the same shape as the tool's open questions. The bundle took a different prefix for decisions, and the leak check was turned off for that bundle, with the reason written as a comment in its configuration. The same repository also keeps about 430 domain-knowledge entries in its own data format outside the bundle. In the other project, the decision prefix was changed in the same way, user-facing documents stayed in the public repository, and the leak check stays on.

## What it costs, and how to avoid it

- **Two places that each look complete.** A reader who finds one bundle has no sign that the other exists.
- **A check that stops being trusted.** A check that fires 35 times on examples teaches people to ignore it, and a check turned off catches nothing at all.
- **Coverage that stops at the repository boundary.** Tests on one side cannot be tied to designs on the other.

To avoid it:

- **Write down what each bundle holds**, in the root `index.md` of both, in one sentence each, and name the other bundle there if both are private. If one side is public and must not name the private one, write the relationship on the private side only.
- **Make example IDs impossible to mistake for real ones.** In public text, use a prefix your bundles will never use, or a number shape they do not use, so that a leak check can stay on.
- **Choose bundle prefixes after listing the numbers the code already uses.** Search the code for every `PREFIX-number` shape before you configure the tool. Changing a prefix later rewrites every ID in the bundle. See [While the originals stay, point to records cited by number instead of copying them](dont-copy-what-is-already-cited.md).
- **If the product is a bundle, ask whether you need the second one.** For a project whose repository already holds its knowledge as a bundle, a development bundle made of notes adds little. If you keep both, link the notes to the files they discuss.

Not fixed yet in the first two projects: the two bundles still have no links to each other, and the notes still sit beside rules that moved on.

## How we know

Experienced. We counted files, links, IDs and commits in the five projects' bundles and repositories, and ran the official validator and the traceability tool's checker on copies, about a week after most of the development bundles were created. The 35 false positives come from the checker's output; we checked that the IDs it reported were examples in the guide, and did not look for a real leak among them by other means. The count of about 430 domain entries is a count of ID lines in those data files; we did not compare their content with the bundle. We did not measure whether anyone looked in the wrong bundle.
