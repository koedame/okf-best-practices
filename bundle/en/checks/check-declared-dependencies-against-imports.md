---
type: Practice
title: Check the dependency directions in the design against the imports in the code, and say which languages were not read
description: Agents copy the imports already in a file, so one import that breaks the intended direction spreads. Compare the dependencies a design declares with the imports the code makes, allow an exception only with a reason, and report the languages and cases the check cannot read.
tags: [checks, dependencies, imports, architecture]
x-okfbp-nav-title: "Declared dependencies vs imports"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Check the dependency directions in the design against the imports in the code, and say which languages were not read

A design says which component may depend on which. The code can say otherwise with one import line. Compare the two, accept an exception only when it comes with a reason, and report what the comparison could not read.

## What happened

An agent writes a new import by copying one that is already in the file or its neighbors. If one import goes the wrong way, the next ones follow it. By the time a person notices, the direction in the design is a drawing that the code does not obey.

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

## How we know

Reasoned. The check has one exception on file, in our traceability tool's own bundle, added in the same change as the check. Two other bundles turned the check on with an empty section. In the tool's own bundle the check reported no findings. We did not confirm that it ever caught a violation that a person then fixed, and we did not count violations. We cannot say that it prevents rework.

See also [Enforce the format with checks, not with a written rule](enforce-with-checks-not-prose.md).
