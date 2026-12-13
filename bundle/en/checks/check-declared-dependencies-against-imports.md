---
type: Practice
title: Check the dependency directions in the design against the imports in the code, and say which languages were not read
description: An agent that has not seen the design copies the imports already in a file, so one import that breaks the intended direction spreads. Compare the dependencies a design declares with the imports the code makes, allow an exception only with a reason, and report the languages and cases the check cannot read.
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "Declared dependencies vs imports"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# Check the dependency directions in the design against the imports in the code, and say which languages were not read

A design says which component may depend on which. The code can say otherwise with one import line. Compare the two, accept an exception only when it comes with a reason, and report what the comparison could not read.

This page is measured. We added wrong-direction imports to a copy of a real codebase, and the comparison found all of them. Without it, nothing reported them. We also asked an LLM agent to extend a file that already had one wrong import. The numbers are under "What we measured".

## What happened

An agent writes a new import by copying one that is already in the file or its neighbors. If one import goes the wrong way, the next ones follow it. By the time a person notices, the direction in the design is a drawing that the code does not obey. We measured this, and the design document decided it: an agent that saw the design avoided the copy, and an agent that did not see it copied every time.

Links between pages do not settle this. A link only says that one page mentions another (see [Links are not dependencies](../links/links-are-not-dependencies.md)). The dependency direction needs its own declaration, and a check that reads the code.

## What we did

A bundle opts in by adding a `dependencies` section to the checker's configuration. Components in the design pages declare what they depend on. The checker reads the imports in each component's code and maps them to components.

```text
for each import in the code of component A that resolves to component B:
    if B is not among A's declared dependencies:
        error  undeclared-dependency  A -> B
```

An import with no declared dependency behind it is an error. The checker runs when a file is written, in the lint run and at the gates before a change enters the main branch.

**An exception needs a reason.** To break the direction on purpose, add an entry that names both sides and says why.

```yaml
dependencies:
  allow:
    - { from: component-a, to: component-e, why: "The migration step needs a check that lives in e" }
```

An entry with no `why` is itself an error. The reason is read by the next person who wonders why a direction is broken.

**Say what was not read.** The checker reads imports in Python, JavaScript and TypeScript, Rust, Go, Java and Kotlin. Other languages are not read. For them the checker prints how many files it did not read, as an informational finding. A pass then means "the readable files agree", and the report does not call it more.

It also does not see:

- an import target built at run time,
- a declared dependency that nothing imports, so an unused declaration stays silent,
- a call between components that does not go through an import.

## What it costs, and when not to use it

- **You must map code to components** and keep the declared dependencies current. Without that map the check reads nothing. See [A rule with nothing to check reports zero errors, and that is not a pass](zero-subjects-is-not-a-pass.md).
- **A missing language is a gap.** Where the code is in a language the checker cannot read, this check protects nothing.
- **It is opt-in.** A bundle that does not add the section is not checked, and that is deliberate. See [Apply a new rule to new pages, not to every page you already have](dont-apply-new-rules-retroactively.md).

## What we measured

**Does the comparison find wrong imports?** We took a copy of our traceability tool's own code, which has about 200 code files and a declared dependency section. We added 10 imports that break a declared direction and 2 that follow one. We then ran the tool's check three times in each condition.

| Condition | Wrong imports found | Correct imports flagged |
|---|---|---|
| Dependency section present | 10 of 10, in all 3 runs | 0 |
| Dependency section removed | 0 of 10, in all 3 runs | 0 |
| An exception with no reason added for one of the broken directions | 10 of 10 | 0 |

With the section removed, the check still reported that the changed files differed from their confirmed versions, but nothing about direction. The exception with no reason did not let its import through, and was reported as an error itself. In every run with the section present, the check also said it had not read two CSS files and two HTML files. With the section removed, that line disappeared too.

**Does an agent copy a wrong import?** We gave an LLM agent with no tools a small package with three layers and asked it to add a function that writes an order to a file. Each condition ran 12 times.

| What the agent saw | New code imported the file-writing helper across the layer |
|---|---|
| The design, and an existing function that already imports the reading helper across the layer | 0 of 12 |
| The design, and an existing function that opens the file directly | 0 of 12 |
| The same code as the first row, without the design | 12 of 12 |

With the design in view, every run noted in a comment that the existing import breaks the design, and wrote the file without it. None of the 12 removed the existing wrong import. Without the design, every run extended the wrong import to bring in the writing helper as well. The third condition was added after the first two had run.

## How we know

Measured on one copy of one codebase and one small made-up package, with one model. The injected imports are ours; we did not count wrong imports in the history of a real project. We did not confirm that the check ever caught a violation that a person then fixed. We cannot say how much rework it prevents. The exception on file in the tool's own bundle was added in the same change as the check. Two other bundles turned the check on with an empty section.

See also [Enforce the format with a check, not only a written rule](enforce-with-checks-not-prose.md).
