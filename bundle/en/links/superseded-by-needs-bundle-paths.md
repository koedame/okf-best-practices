---
type: Pitfall
title: "OKF superseded_by: write superseded_by relative to the page, not to the repository"
description: "How to write the OKF superseded_by path: we wrote it as paths from the repository root, so OKF tools resolved them from the page's own directory and could not find the successor. Write the path relative to the page, or from the bundle root with a leading slash."
tags: [links, lifecycle, paths]
x-okfbp-nav-title: "superseded_by paths"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF superseded_by: write superseded_by relative to the page, not to the repository

`superseded_by` is a path, and the specification resolves it like any other path in a bundle. A path written from the repository root looks right to a person browsing the repository and points nowhere for an OKF tool.

## What happened

Our decision records live in a folder that is one bundle inside a larger repository. When a decision was replaced, we marked the old record `status: deprecated` and pointed `superseded_by` at the new one. We wrote the path the way we would type it at the repository root:

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: docs/decisions/0042-cache-by-route.md   # from the repository root
---
```

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) lists `superseded_by` as a path field (OKF v0.3 §6.2) and resolves every in-bundle path the same way (OKF v0.3 §6). A value with a scheme is an absolute URL, a value starting with `/` is resolved from the bundle root, and anything else is resolved from the directory of the file that contains it. Our value had no leading slash, so a tool looked for `docs/decisions/docs/decisions/0042-cache-by-route.md`.

The specification has a fallback for older bundles: if a bundle declares `okf_version` 0.2 or earlier, or no version, a consumer MAY try such a value from the bundle root (OKF v0.3 §6.2). It would not have saved us. The fallback starts at the bundle root, not at the repository root, so it looks for `docs/decisions/docs/decisions/0042-cache-by-route.md` too. We tried it: with the bundle's `okf_version` changed to `"0.2"`, the validator reported the same warning. Resolving bare paths from the file's directory is one of the two breaking changes from v0.2 to v0.3 (OKF v0.3 §13.1), but the mistake is older than that change.

We found this when we ran the official validator over our bundles: 14 bundles, no errors, and 10 warnings that the successor did not exist. All 10 were this mistake. The decision-record bundle had about 210 records and 11 `superseded_by` values; 10 of the 11 were written from the repository root, and the one written relative to the page was the only one a tool could follow. Of the 10, nine named a file that did exist when read from the repository root, one of them a page in a neighboring bundle. The tenth hid a second problem: the record it named had never existed under that file name. The successor had a different name, and nobody had noticed the broken pointer.

## What we did

We rewrote each value relative to the page:

```yaml
---
type: Decision
title: Cache every response for five minutes
status: deprecated
superseded_by: 0042-cache-by-route.md
---
```

`/decisions/0042-cache-by-route.md` (from the bundle root) is also valid. Consumers must resolve both forms (OKF v0.3 §6).

We then made our own checker fail on it, with the fix in the message, instead of adding a note to the writing guide:

```text
decisions/0014-cache-everything.md: superseded_by docs/decisions/0042-cache-by-route.md does not exist.
Write it relative to this page: `0042-cache-by-route.md` (OKF v0.3 §6.2)
```

The checker tries the value from the repository root as well. If the file exists there, it prints the relative path to write. If it does not exist anywhere, it says to write the successor's path relative to the page or from the bundle root. We also fixed the comment in the decision-record template that had taught the wrong form.

### When only part of a decision is replaced

The specification gives `superseded_by` one path and gives it meaning only when `status` is `deprecated` (OKF v0.3 §5.4). A record whose decisions are only partly replaced is still current. We leave its status alone and say in the description and the body which parts stand:

```yaml
description: Responses are cached per route. Decision 1 is replaced by 0058-cache-per-tenant.md; decisions 2 and 3 stand.
```

A record that is replaced as a whole gets `status: deprecated` and `superseded_by`. We do not delete it, so the history of the decision stays readable and old references still land somewhere.

## What it costs, and when not to do it

The rewrite was a handful of lines. The check costs one path lookup per deprecated page.

If your bundle is the whole repository, the repository root and the bundle root are the same, and a leading `/` gives you root-based paths that OKF tools resolve correctly. The mistake is writing a root-based path without the slash.

## How we know

Measured, on one set of bundles. We reran the official v0.3 validator on the repository as it was before and after the fix: 14 bundles and 0 errors both times, 10 warnings before and none after. We then read every `superseded_by` value in the decision records and resolved it both ways, from the page and from the repository root, which gave the split above (11 values, 10 written from the root, 9 of those resolvable from the root, 1 resolvable nowhere). To check the fix and the fallback, we put one root-based value back into a copy of the bundle: our checker failed with the relative path to write, the validator warned, and declaring `okf_version` 0.2 did not remove the warning. These are deterministic checks run once each. The share of root-based values is ours; a team that always writes paths from the page will see none.
