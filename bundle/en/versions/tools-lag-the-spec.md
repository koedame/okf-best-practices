---
type: Pitfall
title: "OKF v0.3 tool support: most OKF tools lag the current specification version"
description: "Which OKF specification version tools support: when we surveyed about 40 OKF tools about ten days after v0.3 dropped its draft label, most validators, servers and libraries still targeted v0.2. Before pointing a tool at your bundle, check which version it reads and writes."
tags: [versions, tools, ecosystem]
x-okfbp-nav-title: "Tools lag the spec"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF v0.3 tool support: most OKF tools lag the current specification version

A tool that says it supports OKF may support an earlier version. Shortly after v0.3, most of the tools we found were still written for v0.2. Find out which version a tool targets before you run it on your bundle.

## What happened

About ten days after v0.3 dropped its draft label in November 2026, we surveyed about 40 OKF tools, grouped by role: validators, generators and converters, viewers, servers that expose bundles to agents, and libraries.

- Only a few claimed v0.3: the agent skills in the specification's own repository, its validator, and one compiler.
- Most validators, servers and libraries still targeted v0.2. Of the 37 tools in our survey record, 25 stated a version: 21 said v0.2 (84%), 2 said v0.1, and 2 said v0.3. Among validators that stated a version, 7 of 8 said v0.2.
- At least one tool still wrote `okf_version: "0.2"` into the bundles it produced.
- A third-party catalog of OKF tools said there was no official agent skill. The specification's repository had two. Catalogs lag as well.

None of this is a failing of any one project. The specification changed twice before 1.0, with breaking changes each time (see [Breaking changes in two upgrades](four-breaking-changes-in-two-upgrades.md)), and tools follow at their own pace.

## Why the version matters

A tool written for v0.2 can misread a v0.3 bundle without reporting an error:

- **Path fields.** In v0.3, a path without a leading `/` resolves from the directory of the file that contains it (OKF v0.3 §13.1). A v0.2 tool may resolve it from the bundle root, and report a link as broken or follow it to the wrong page.
- **Trust tiers.** In v0.3, only verifications at or after `generated.at` count (OKF v0.3 §5.3). A v0.2 tool may still show a page as human-reviewed after it was rewritten.
- **New keys.** `superseded_by` and the bundle-root `title`, `description` and `license` are new in v0.3 (OKF v0.3 §13.3). A consumer must not reject unknown keys (OKF v0.3 §4.1), but an older tool will not act on them.

## What to check before you use a tool

1. **The version it claims.** Look in the README, the changelog and the test fixtures. Compare the date of its last release with the date of the specification version you use.
2. **What it writes.** If the tool produces or rewrites files, see which `okf_version` it emits, and whether it keeps keys it does not know. A producer that changes an existing file must keep unknown keys (OKF v0.3 §4.1).
3. **How it behaves on the breaking changes.** Run it on a small bundle that contains a path field without a leading `/` and a page whose `verified` time is older than its `generated.at`, and look at what it reports. We did not build such a fixture ourselves; it follows from the two v0.3 breaking changes.
4. **What it can touch.** Read what it needs to run: network access, write access, dependencies.
5. **Catalog claims.** Confirm against the tool's own repository.

```text
tool:            <name>
claims version:  0.2          (README; last release before v0.3)
writes:          okf_version "0.2"; drops unknown keys: not checked
relative paths:  not checked
decision:        not now; recheck when it claims 0.3
```

## What we did

We adopted one tool: the validator in the specification's repository. Before running it, we read its whole source. It depends on a YAML parser and nothing else, only reads files, and touches neither the network nor the disk for writing. We use it as a floor, alongside our own checker (see [The official validator is a floor](../checks/the-official-validator-is-a-floor.md)).

We did not adopt any other tool for now. For search and server tools in particular, we will check v0.3 support at the time we need one.

## What it costs, and when it matters less

The checks take time per tool, and we may have passed over tools that would have worked. If your bundle uses only `type`, `title` and `description`, with no path fields and no verifications, a v0.2 tool may read it correctly. Test it on your bundle rather than assuming.

## How we know

This is `measured`, in a narrow sense. We surveyed about 40 tools once, about ten days after v0.3 dropped its draft label, by reading their documentation and, for the one we adopted, its full source. The counts above come from the version column of that survey record: the version each tool's own documentation, or a catalog, claimed at the time. We did not run each tool on a v0.3 bundle, so a tool that claims v0.2 may still handle some v0.3 bundles, and one that claims v0.3 may not handle all of them. Tools change quickly; the state of any given tool today may differ.
