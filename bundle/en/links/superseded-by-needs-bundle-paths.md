---
type: Pitfall
title: Write superseded_by relative to the page, not to the repository
description: We wrote superseded_by as paths from the repository root, so OKF tools resolved them from the page's own directory and could not find the successor. Write the path relative to the page, or from the bundle root with a leading slash.
tags: [links, lifecycle, paths]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Write superseded_by relative to the page, not to the repository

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

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) lists `superseded_by` as a path field (OKF v0.3 §6.2) and resolves every in-bundle path the same way: a value with a scheme is an absolute URL, a value starting with `/` is resolved from the bundle root, and anything else is resolved from the directory of the file that contains it (OKF v0.3 §6). Our value had no leading slash, so a tool looked for `docs/decisions/docs/decisions/0042-cache-by-route.md`.

The specification does allow a fallback to the bundle root for such values, but only in bundles that declare `okf_version` 0.2 or earlier, or declare no version (OKF v0.3 §6.2). Ours declared `"0.3"`, so the fallback did not apply. Resolving these paths from the file's directory is one of the two breaking changes from v0.2 to v0.3 (OKF v0.3 §13.1).

We found this when we ran the official validator over our bundles: 14 bundles, no errors, and 10 warnings that the successor did not exist. All 10 were this mistake. One of them hid a second problem: the record it named had never existed under that file name. The successor had a different name, and nobody had noticed the broken pointer.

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

Experienced. The count comes from one run of the official validator over our 14 bundles, which produced 10 warnings, all from `superseded_by` values written from the repository root.
