---
type: Practice
title: Take a new tool version only if it passes on your own bundle
description: A documentation tool we depend on sometimes ships several versions in a day. An automated job installs a new version only after the tool's own tests pass and its checker raises no errors on our documents; versions that change how fingerprints are computed wait for a migration.
tags: [versions, tools, automation]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Take a new tool version only if it passes on your own bundle

When a tool that reads and writes your documentation releases often, test each new version against your own documents before it replaces the old one. Its own test suite tells you it works on its examples. Only your bundle tells you it works on yours.

## What happened

Our traceability tool reads and writes the frontmatter of our documentation and checks it. When we first set up the gate, it sometimes released several versions in one day; on one day there were three. The pace then rose. When we counted its change log later, it had published about 260 versions in 16 days, with a release on every one of those days: a median of 13 a day and at most 50. Copying each release in by hand left us behind. Taking every release automatically had its own risk: the tool's main branch had at least one commit that was pushed with a failing test.

## What we did

A scheduled job checks for a new release every 15 minutes and installs it only if it passes two gates:

```text
every 15 minutes:
    new = latest release of the tool
    if new == installed: stop

    run the tool's own test suite, with no secrets in the environment
        if any test fails: skip this release

    run the new release's checker on every bundle we own
        if it reports any error: skip this release

    if the release changes how fingerprints are computed:
        open a migration task; skip this release until the task is done

    install the release
    log how many tests were skipped
```

Two details matter:

- **Skipped tests do not gate.** Some of the tool's tests skip when something they need is not installed, such as a browser for end-to-end tests or an external validator. In one release, six tests skipped. Skips pass silently, so the job writes their count to its log, where a sudden rise is visible.
- **A fingerprint change needs a person or a task.** If a release computes fingerprints differently, every stored fingerprint would look stale at once. Those releases wait until someone migrates the documents.

### Make sure the job sees every bundle

This part did happen to us. The job updated the bundles in one part of our repository, but bundles kept elsewhere were not in its list. One of them stayed on a version many releases old before anyone noticed.

We now find bundles in one function, which both the updater and our traceability report use, so the two cannot disagree about what exists. When the tool's version goes up, the job runs the tool's upgrade on every bundle and puts the result in the same commit.

### The same gate for the specification

The same idea applies when you raise `okf_version` in your bundle-root index (OKF v0.3 §8.1): run a validator for the new version on your bundle, and fix what it reports in the same change. Before 1.0, a minor version may contain breaking changes (OKF v0.3 §12), so a version bump can change what your existing pages mean.

## What it costs, and when not to do it

The job costs CI time on every release. It can also hold back a release you want: if a new version adds a check that fails on an old page of yours, you get no update until you fix the page or the tool changes. Someone has to read the log when releases stop arriving.

If the tool releases rarely, read each release note and upgrade by hand. If the tool does not write to your documents and its checker is advisory, a failed upgrade costs little, and the gate may be more machinery than you need.

## How we know

The gate is `reasoned`: we designed it from the release pace and the failing commit we saw upstream, and we have not counted how many releases it held back. The bundle left behind by the updater is `experienced`: it happened once, and the single list of bundles is our fix.

Two parts are measured, once each, from records. The release pace above is a count of the tool's change-log headings. How the job took releases comes from the commits it made: about 170 installs, all but 4 on the day the version was released and those 4 on the next day. Most installs moved one version forward. About 40 moved two to eight versions at once, and about 90 of those versions were never installed on their own. The job does not keep a record of each run, so we cannot tell how many of those skips came from the gate and how many came from several releases landing within one 15-minute interval.
