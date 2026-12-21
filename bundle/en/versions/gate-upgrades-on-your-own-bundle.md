---
type: Practice
title: "OKF tool upgrade gate: about 330 tool releases replayed on our main bundle added 0 new errors"
description: "How to gate OKF tool upgrades on your own bundle: an automated job installs each release of a documentation tool only if its tests pass and its checker adds no error on our main bundle. Replaying about 330 releases on that bundle, each against the release before it, found 0 new errors and 0 new drift. The 9 stops in a week of run records all came from the gate's own copy of our setup."
tags: [versions, tools, automation]
x-okfbp-nav-title: "Gate upgrades on your own bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF tool upgrade gate: about 330 tool releases replayed on our main bundle added 0 new errors

We gate each release of a documentation tool on its own tests and on our main bundle. When we replayed about 330 of its releases on that bundle, each against the release before it, none added an error or a fingerprint drift. Every stop the bundle check made came from the gate itself. We still run the check, and this page says what it costs and what it does not catch.

## What happened

Our traceability tool reads and writes the frontmatter of our documentation and checks it. When we first set up the gate, it sometimes released several versions in one day; on one day there were three. The pace then rose. When we counted its change log later, it had published about 260 versions in 16 days, with a release on every one of those days: a median of 13 a day and at most 50. Copying each release in by hand left us behind. Taking every release automatically had its own risk: the tool's main branch had at least one commit that was pushed with a failing test.

## What we did

A scheduled job checks for a new release every 15 minutes and installs it only if it passes two gates. The second gate is narrower than an earlier version of this page said: the new release's checker runs on our main bundle only, and it stops the release only when it reports an error that the installed release does not. An error that is already there passes.

```text
every 15 minutes:
    new = latest release of the tool
    if new == installed: stop

    run the tool's own test suite, with no secrets in the environment
        if any test fails: skip this release

    run the installed and the new release's checker on the main bundle
        if the new one reports an error the installed one does not:
            skip this release
        (errors both releases report do not stop it)

    if the release changes how fingerprints are computed:
        open a migration task; skip this release until the task is done

    install the release
    for every other bundle:
        run the tool's upgrade step
        if it fails or adds checker errors: leave that bundle out of this commit
    log how many tests were skipped
```

Two details matter:

- **Skipped tests do not gate.** Some of the tool's tests skip when something they need is not installed, such as a browser for end-to-end tests or an external validator. In one release, six tests skipped. Skips pass silently, so the job writes their count to its log, where a sudden rise is visible.
- **A fingerprint change needs a person or a task.** If a release computes fingerprints differently, every stored fingerprint would look stale at once. Those releases wait until someone migrates the documents.

### What the gate actually stopped

The job later started writing one line per run. Over about a week it ran about 260 times and saw 80 releases. It stopped 7 releases because the tool's own tests failed, and 9 releases (11%) at the bundle check, after their tests had passed.

None of the 9 stopped because our documents had a new error. Each time, the new release could not produce a result at all, and the cause was the gate, not the bundle:

- **Once, the gate passed the bundle by a path outside its scratch directory.** A new check in the release worked out paths relative to that directory and crashed. Copying the bundle inside the directory fixed it, and the same release went in about 45 minutes later.
- **Once, the gate put the results directory outside the scratch directory.** A release began refusing any configuration that writes outside the project root, which closes a way for someone else's configuration to overwrite files. Our real configuration writes inside the root and was never refused. Eight releases waited about 14 hours, until the gate's copy was changed.

So in that week, the bundle check told us more about the gate than about the tool. Run the new release on your bundle exactly as you run it every day, with the same layout and the same configuration. A copy that differs only in where things live tests your copy.

### What a replay of every release found

We then replayed every release the job installed, about 240, and about 90 more that it skipped because a later one arrived first. For each, we ran the release before it and the release itself on the main bundle as it stood at that moment, in the real layout. We compared the errors and the fingerprint drift each reported.

No release added an error or a drift. That includes the 9 releases stopped in the week above: in the real layout, each gave the same findings as the release before it. Even a release about 150 versions newer added no error on an early state of the bundle. The tool's new checks did not reach our main bundle as errors, so the gate had nothing to stop there.

### Make sure the job sees every bundle

This part did happen to us. The job updated the bundles in one part of our repository, but bundles kept elsewhere were not in its list. One of them stayed on a version many releases old before anyone noticed.

We now find bundles in one function, which both the updater and our traceability report use, so the two cannot disagree about what exists. When the tool's version goes up, the job runs the tool's upgrade on every bundle and puts the result in the same commit.

Seeing every bundle is not the same as checking every bundle. The upgrade step reaches all of them; the checker gate reaches only the main bundle.

### What happened outside the gate

We later looked at about 20 project bundles that sit next to the main bundle and take the same automatic upgrades.

- **An error rode through 106 upgrades.** In a small bundle of 8 documents, a person corrected a page by hand and did not record a fresh hash. The checker has reported that page as an error ever since. We ran seven releases of the tool, from one older than the edit to the latest, on the page as it stands, and all seven report the error, so it has been there from the commit that introduced it, about seven and a half days. In that time the job installed 106 releases. None of them stopped, because none of them added the error.
- **A pre-existing error is invisible to this gate by design.** In one of twelve small bundles (4 to 11 documents each), a hand edit to a security record left the same kind of error. It was still there more than three days later, through every upgrade in between. Our test suite lints only the main bundle, so nothing else turned red either (see [Someone must read the result](../checks/someone-must-read-the-result.md)).
- **Warnings from upgrades were cleared afterwards, not gated.** A newer bundle of about 210 documents took 109 upgrades in nine days. One upgrade rewrote 133 of its documents, changing the version line and the extra data on links. Upgrades and changes to the documents upstream raised review warnings in batches of dozens, and people and agents read and cleared them after the release was already installed. No checker run on this bundle decided whether a release went in.

### The same gate for the specification

The same idea applies when you raise `okf_version` in your bundle-root index (OKF v0.3 §8.1): run a validator for the new version on your bundle, and fix what it reports in the same change. Before 1.0, a minor version may contain breaking changes (OKF v0.3 §12), so a version bump can change what your existing pages mean.

## What it costs, and when not to do it

The job costs CI time on every release. It can also hold back a release you want: if a new version adds a check that fails on an old page of yours, you get no update until you fix the page or the tool changes. Someone has to read the log when releases stop arriving. In our replay, that case never happened on the main bundle, and the only releases held back were held by mistakes in the gate.

Gating on new errors only is a trade. It keeps one old error from blocking every future release, but it also means the gate says nothing about errors you already have. If you take that trade, something else has to report existing errors, in every bundle, where a person sees them. Running the new release's checker on every bundle, as this page used to claim we did, costs a checker run per bundle per release and turns any one bundle's old error into a stop for all of them.

If the tool releases rarely, read each release note and upgrade by hand. If the tool does not write to your documents and its checker is advisory, a failed upgrade costs little, and the gate may be more machinery than you need.

## How we know

Measured, for the claim in the title. We replayed every automatic install from the commit history, about 245, on the state of our repository just before each one. We ran the installed release and the new release on the main bundle, in its real layout, and compared the errors and the fingerprint drift. When one install skipped releases, we also replayed each skipped release against the one before it. That covered about 330 releases.

About 240 installs and all about 90 skipped releases gave a result, and none added an error or a drift. Three of the newest releases could not run in our replay, because they need a compiled part we did not build. For a stretch of about 60 installs, the copy of the tool kept in our history could not start, so we took both releases from the tool's own repository instead.

To check that the comparison can see a difference at all, we ran four releases far older than the installed one on one state. Three of them reported between about 190 and about 350 errors that the installed release did not, so a change in findings does show up. We probed one early state and one late state before the main run and did not count them.

The installs had already passed the same check when they went in, so a result of 0 there mostly confirms the replay. The skipped releases never faced the check on their own, and they gave 0 too. We do not know whether every skipped release passed the tool's tests. This is one bundle, one tool and about three weeks of releases, so your numbers may differ.

What remains reasoning is the advice to gate at all. We designed the gate from the release pace and a failing commit we saw upstream, and the replay does not show it catching a problem with our documents. The bundle left behind by the updater is experience: it happened once, and the single list of bundles is our fix.

Several other parts are measured, once each, from records. The release pace above is a count of the tool's change-log headings. The week of run records gives about 260 runs, 80 releases seen, 7 stopped by the tool's tests and 9 by the bundle check. We read the reason for each of the bundle-check stops and traced both causes to the gate's copy of our setup. About 40 installs moved two to eight versions at once, and about 90 of those versions were never installed on their own.

What happened outside the gate is measured, once, in the project bundles. The 106 upgrades are commits in the small bundle's history, and the error's age comes from running seven tool releases on the page. The three-day error comes from replaying each commit that changed a document body in six small bundles and running the current checker on it. The 109 upgrades and the 133 rewritten documents are counts from the newer bundle's history. We did not count how long each warning raised by an upgrade waited before it was cleared.
