---
type: Practice
title: Tie existing tests, conventions and numbers from the outside, and let the existing one win a clash
description: In a codebase that already has tests, house rules and numbered records, do not rewrite them to fit the documents. Point to tests by location from the documents, use a separate folder and a different ID prefix for the bundle, and when the two clash, keep what was there and write down why.
tags: [adoption, brownfield, tests, identifiers]
x-okfbp-nav-title: "Tie existing tests from the outside"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Tie existing tests, conventions and numbers from the outside, and let the existing one win a clash

A codebase that is new to OKF already has tests, contribution rules and numbered records. The documents arrive later and must fit around them. Change the bundle and the tooling, not what was there: tie tests to documents from the documents' side, keep your IDs and folders away from the ones in use, and when a rule of the repository and a rule of the bundle disagree, follow the repository and record the reason.

## What we expected

We saw four collisions coming before the first document was written, and arranged to avoid them. None of them had happened to us when we wrote this page, so we cannot say what each would have cost.

- **Rewriting tests to carry IDs.** Adding a requirement ID to every test name or file edits code that other people own and other tools read.
- **An ID prefix that already means something.** Records in the code base were cited as `DEC-0017`-style numbers in comments and commit messages. A second kind of record with the same prefix would give one string two meanings.
- **A repository rule that disagrees with a bundle rule.** A contribution guide or an agent instruction file already says how to name, place and review things.
- **Mixing the bundle into a folder with other rules.** Documents that describe the system and notes that govern the repository have different owners, and a shared folder blurs which is which.

## What we did

- **Leave the tests alone and tie them from the document.** A test design in the bundle points at the test by its location. Where the test is hard to touch, keep the IDs in a mapping file outside the tests, or, if a tag is unavoidable, in a comment. Do not rename tests.
- **Read the unconnected tests as a list of leads.** A test that no document points at may check a requirement nobody wrote down. Treat the list as questions for a person.
- **Classify the level by what the test calls.** A test that calls an interface directly is a function test. If a whole level has no test at all, such as no system tests, leave the gap visible instead of relabeling tests to fill it.
- **Keep the bundle in its own folder.** Ours sits in a dedicated directory, apart from the repository's own documents.
- **Do not reuse a prefix.** Our configuration has no entry for decision records, with a comment saying why: the repository's numbered records are the source of truth for decisions.
- **When a house rule and a bundle rule clash, the house rule wins.** Write the reason next to the choice, in the configuration or in a decision record.

The configuration comment is the cheapest part:

```yaml
bundle: docs/knowledge      # separate from the repository's own docs/
types:
  # no "decision" type: decisions are numbered DEC-nnnn in docs/records/,
  # cited from code and commits. That folder stays the source of truth.
```

## What it costs, and when not to do this

- **Weaker links.** A location can go stale when a test file is renamed, which an ID in the test name would survive. Check the links, as you check any others.
- **Gaps in the traceability.** The tool sees only tied tests. In the bundle of the repository this page draws on, 339 of 849 test files are tied to no test design. We have not read them, so we do not know how many check a requirement that nobody wrote down.
- **Not needed in a new repository.** If tests and documents start together, put the IDs in the tests from the first commit.

## How we know

Anticipated. We reasoned about these clashes before adding any documents and set the choices above to avoid them. We did not run the alternative of renaming tests, so we cannot say how much it would have cost.

Two parts we measured later. Tying from the outside works at this size: 133 test design documents carry about 860 test locations, and they tie 510 of 849 test files without a test being renamed. Only 34 test files contain any string in the shape of a bundle ID, and several of those are test data, not ties; we did not sort them all. The reused prefix we did try, on a throwaway copy: with the old decision prefix turned on and the records copied in, the tool read 114 existing mentions in 59 documents as naming its own copies. Details are on the page linked below. The counts come from our tool's status output on one day. For the numbering and path side of the same problem, see [While the originals stay, point to records cited by number instead of copying them](dont-copy-what-is-already-cited.md) and [Keep file names and locations when you migrate](keep-paths-stable.md).
