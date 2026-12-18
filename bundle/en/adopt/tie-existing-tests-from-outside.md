---
type: Practice
title: "Tie existing tests from the outside: 858 ties from 133 documents reached 565 of 877 test files without renaming a test, and 1 had gone stale"
description: In one codebase that already had tests, 133 test design documents tied 858 test locations, covering 565 of 877 test files, without renaming a test, and 1 location had gone stale. We expected renamed tests to break what other tools read, but only 1 of 167 tied test names is cited anywhere else. Keep existing house rules and numbers, and write down why.
tags: [adoption, brownfield, tests, identifiers]
x-okfbp-nav-title: "Tie existing tests from the outside"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# Tie existing tests from the outside: 858 ties from 133 documents reached 565 of 877 test files without renaming a test, and 1 had gone stale

A codebase that is new to OKF already has tests, contribution rules and numbered records. The documents arrive later and must fit around them. Change the bundle and the tooling, not what was there: tie tests to documents from the documents' side, keep your IDs and folders away from the ones in use, and when a rule of the repository and a rule of the bundle disagree, follow the repository and record the reason.

The title is measured: we counted the ties in one repository and checked each one against the current tests. The choices below were made before we had any numbers. Letting the existing rule win a clash is a judgment, not something we counted.

## What we expected

We saw four collisions coming before the first document was written, and arranged to avoid them. None of them had happened to us when we wrote this page. For the first one we later counted what renaming would have touched, and for the second we tried it on a copy; both are further down this page.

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

## What we counted

We counted the ties in the repository this page draws on, from the test design documents' frontmatter and the current tests.

- **The ties held without touching a test.** 133 test design documents list 858 test locations. 178 name a test function and 680 name only a file. Together they reach 565 of the 877 test files in the test folder. Not one test was renamed to make this work.
- **Locations went stale less than we feared.** Of the 858 locations, 0 point at a missing file, and 1 names a test function that its file no longer contains.
- **Renaming would have broken less than we expected.** The 178 named locations cover 167 test functions. Outside their own files and the bundle, the repository cites 1 of those names, in one research note. No script, CI configuration or procedure reads them. The expectation that renamed tests break what other tools read did not hold here.
- **Renaming files would have broken more.** If the IDs had gone into file names instead, about 350 files outside the tests and the bundle name a tied test file by its path: code, procedures, hooks and decision records.

## What it costs, and when not to do this

- **Weaker links.** A location can go stale when a test file is renamed, which an ID in the test name would survive. Check the links, as you check any others.
- **Gaps in the traceability.** The tool sees only tied tests. In the repository this page draws on, 312 of 877 test files are tied to no test design. We have not read them, so we do not know how many check a requirement that nobody wrote down.
- **Not needed in a new repository.** If tests and documents start together, put the IDs in the tests from the first commit.

## How we know

Measured, for the claim in the title. We read the test locations from the frontmatter of every test design document in one repository's bundle, checked each against the files and function names at the current commit, and searched the rest of the repository for the tied test names and file paths. Our own measurement notes were left out of the search. The traceability tool's own status count differs a little: it reports 510 of 849 test files tied, because it counts test files by its own rules. One repository on one day; your numbers will differ.

What stays unmeasured: we reasoned about the clashes before adding any documents and set the choices above to avoid them. We did not rename any tests, so we have no figure for the time it would take or for agreeing it with the owners of the tests. Few locations may have gone stale because the tool reports missing tests and people fix them; we did not count those fixes in the history. Only 34 test files contain any string in the shape of a bundle ID, and several of those are test data, not ties; we did not sort them all.

The reused prefix we did try, on a throwaway copy: with the old decision prefix turned on and the records copied in, the tool read 114 existing mentions in 59 documents as naming its own copies. Details are on the page linked below. For the numbering and path side of the same problem, see [While the originals stay, point to records cited by number instead of copying them](dont-copy-what-is-already-cited.md) and [Keep file names and locations when you migrate](keep-paths-stable.md).
