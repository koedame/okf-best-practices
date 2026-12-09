---
type: Practice
title: Use one bundle for a product that spans repositories, write each shared agreement once, and keep results per repository
description: When a client and a server live in separate repositories, the requirements are still one set. Keep one bundle outside both repositories, describe each interface between them in one document, mark parallel implementations with a shared upstream, and keep test mappings and results separate for each repository.
tags: [adoption, repositories, traceability]
x-okfbp-nav-title: "One bundle across repositories"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Use one bundle for a product that spans repositories, write each shared agreement once, and keep results per repository

A product whose client and server are separate repositories has one set of needs and requirements, not two. If each repository gets its own bundle, the agreement between them is written twice and the two copies drift. Keep a single bundle, put the agreement in one place, and keep what depends on a repository's own history (test mappings, results, staleness) apart for each repository.

## What we decided

We reasoned about two problems and chose a layout to avoid both. We have not seen either one happen, so this page is an argument, not a measurement.

- **Duplicated agreements.** The message format between a client and a server matters to both. Written into each repository's documents, it would exist in two versions that nobody compares.
- **One repository's history marking the other's results stale.** Our traceability tool decides that a test result is out of date by looking at later commits. If results from two repositories were judged against one history, a commit in the client would make the server's results look old.

The layout:

```
product-docs/                 the bundle's own repository (or folder)
  trace.yaml                  configuration: points at the code repositories
  docs/
    index.md                  bundle root (OKF v0.3 §8.1)
    interfaces/               one document per agreement between repositories
    ...
client-repo/                  code only; no files of our tool inside
server-repo/                  code only
```

The configuration names the code repositories as siblings of the bundle:

```yaml
code_root: ../repos
repos: [client-repo, server-repo]
```

- **One bundle, in its own repository or folder.** Neither code repository holds files of the tool. Documents that need to describe both sides have a natural home.
- **One interface document per shared agreement.** Each side's design document links to it, and an agreement is not copied into either. In our tool, the interface document is marked as having a parallel on each side (`parity: true`), and the impact command then lists the other side when one side changes.
- **Per-repository test mappings and results.** The command that maps tests to designs and the adapters that read test results each take a repository argument. A result file belongs to one repository, and its staleness is judged against that repository's history only.
- **Parallel implementations share an upstream.** When the same behavior is implemented twice, for example in two UI frameworks, mark the shared specification or requirement. A change to it then points at every implementation.

## What it costs, and when not to do this

- **A third place.** Someone has to own the bundle repository, and a change to an agreement needs a commit there and commits in the code repositories.
- **Nothing in a code repository's change reminds its author to update the bundle.** The documents sit elsewhere, so the link has to come from the tool's checks, not from the pull request.
- **Unused features.** We found no bundle that actually used the parallel mark, and we did not run the impact listing or per-repository result files in practice. Check on a small copy that your tool does what its documentation says before you rely on it.
- **Not worth it for a single repository, or for repositories that share nothing.** The opposite situation, two bundles for one project, has its own problems; see [A second bundle for the same project drifts apart from the first unless you decide how they relate](two-bundles-for-one-project.md).

## How we know

Reasoned. We chose this layout from what the tool's guide says and from how its staleness check works, and one multi-repository product in our own work uses it: a client and a server share one bundle, which points at both repositories. We did not measure whether it prevented missed changes, and we did not count the cost of the extra repository. A different set of tools may need a different split.
