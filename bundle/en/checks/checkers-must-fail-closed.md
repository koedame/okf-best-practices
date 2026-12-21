---
type: Practice
title: "OKF checker fail-closed: when a checker cannot run, the answer is not \"pass\""
description: "Why an OKF checker should fail closed: if it depends on another tool, a config switch or a file it cannot read, every one of those failures should stop the merge, not count as \"nothing to report\". A checker that passes when it is broken looks exactly like a checker that found nothing."
tags: [checks, ci, reliability]
x-okfbp-nav-title: "Checkers must fail closed"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker fail-closed: when a checker cannot run, the answer is not "pass"

A check that cannot do its job should fail, not pass. If it calls another tool and that tool is missing, if the output is in a shape it does not recognize, if a setting switched the relevant rule off, or if a file it needs will not parse, report that as a problem and stop. Otherwise a broken checker and a clean bundle produce the same green result, and nobody can tell them apart.

This page is measured. We broke four real checkers in the same five ways. Two of them passed a file with invalid bytes, and their output was identical to a clean run. The numbers are under "What we measured".

## The specification makes the same choice

The specification applies this rule to staleness: a consumer MUST NOT treat a `stale_after` value it cannot interpret as fresh ([OKF v0.3 §5.5, §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). "I could not tell" is not allowed to mean "it is fine". A checker you write for your own rules should follow the same principle.

## What we did

Our checker for design pages delegates part of its work. It asks our traceability tool whether the code and configuration a page describes have changed since the page was last confirmed. That delegation can fail in several ways, and we listed each one:

- the traceability tool does not run (not installed, crashes, exits with an unexpected code),
- its output is not in the shape the checker expects (a new version changed the format),
- the project configuration has switched off the drift rule the checker relies on,
- the traceability tool's own configuration file does not parse.

In every case the checker does not conclude "the pages are caught up". It prints a line saying the delegated check is broken, and the landing step refuses to push. That one line stops the merge whether or not this change touched any described file, because nothing else can be trusted while it is there.

```text
check_design_pages():
    try:
        result = run("trace-tool lint --json")
    except ToolMissing or NonzeroUnexpected:
        return [BROKEN("traceability check did not run")]
    if not matches_expected_shape(result):
        return [BROKEN("traceability output has an unknown shape")]
    if config.disables("drift"):
        return [BROKEN("the drift rule is switched off; cannot tell if pages are current")]
    return problems_from(result)

land():
    problems = check_design_pages()
    if any(p.kind == BROKEN for p in problems):
        stop(exit=1)                       # regardless of which files changed
    if any(p.file in touched_files for p in problems):
        stop(exit=1)
```

Three of these cases have a test, named for the behavior: "when the traceability tool does not run, report it instead of treating the pages as caught up", and the same for an unknown output shape and a disabled rule.

## A smaller version of the same mistake

The checker's `stamp` command takes page paths as arguments. Someone typed `stamp --help`, and the command tried to open a page named `--help` and crashed. Nothing was harmed, but an argument the command did not understand had been taken as data.

The fix: `-h` and `--help` print usage and exit 0. An unknown command, or the wrong number of arguments, prints usage to standard error and exits 2. The aim was that unknown input is reported, not guessed at.

The fix is narrower than it sounds. When we tried it later, `stamp --some-unknown-flag` was still read as a page name. It did not pass: the command said no such page exists and exited 1. But the flag was again taken as data, which is the mistake the fix was meant to remove.

## Where this page stops

Failing closed covers a checker that cannot do its job. It does not cover a checker that runs, finds an error and reports it, while nothing reads the report. In about 20 project bundles next to our main bundle, the checker ran and printed errors, and an error still sat for more than three days in one bundle and about seven and a half days in another, because no test, issue or upgrade gate looked at those bundles' errors. That is a different failure with a different fix: see [Someone must read the result](someone-must-read-the-result.md).

## What it costs, and when not to do it

- **Every dependency becomes a way to block work.** If the traceability tool breaks, nobody can land changes until it is fixed. We accept that for design pages, because silently passing there means configuration drifts away from its documentation without anyone seeing it.
- **You have to name each failure mode.** "Catch everything and fail" is too coarse: the message must say which part broke so someone can fix it quickly.

Fail closed where a false "pass" is costly and the checker sits on a path that people trust. For an advisory report that nobody gates on, failing open with a visible warning is often the better trade, because a blocked workflow for an advisory check teaches people to bypass checks. See [Don't block unrelated work](dont-block-unrelated-work.md) for the other side.

## What we measured

We took four checkers that run on OKF bundles: the official validator published with the specification, the checker this guide runs on its own pages, our traceability tool's lint, and our checker for design pages. Each ran on a copy of a real bundle. We broke the copy one way at a time and ran each checker three times per break.

| Break | Silent passes |
|---|---|
| The bundle path is wrong | 0 of 4 checkers |
| One page cannot be read (no read permission) | 0 of 4 |
| One page ends with bytes that are not valid UTF-8 | 2 of 4 |
| One page has frontmatter that is not valid YAML | 0 of 4 |
| One page is a link to a file that does not exist | 0 of 4 |

A silent pass means exit code 0 and an output that either did not name the broken page or matched the clean run. Of 60 broken runs, 6 passed silently, and all 6 printed exactly what the clean run printed. The two that passed were the checker this guide runs on its own pages and our checker for design pages. The specification says each concept is a UTF-8 Markdown file, so the page was not valid, and both said "no problems".

The other 18 pairs of checker and break failed in all three runs, but not always by design: the official validator stopped on invalid UTF-8 with an unhandled exception. We also gave each checker an empty directory. Three failed; the official validator exited 0 and said "0 files checked" and "conformant", which a person reading the output can notice, but an exit code alone cannot.

## How we know

The rule itself was reasoned from the specification's handling of uninterpretable values and from what a silent pass would cost. What is measured is the failure it guards against: real checkers, including ours, passing input they could not read, with output identical to a clean run. We made the rule when we moved our design pages onto the traceability tool's fingerprints; we did not first see a silent pass happen. The `--help` crash did happen. The behavior is pinned by tests whose names state it; see [Test names as specification](test-names-as-specification.md).

This part was measured: whether our checker actually fails closed. On a throwaway copy of the repository we broke the delegation one way at a time and ran the check three times for each. The seven breaks were: the traceability tool cannot start, it crashes, it prints something that is not JSON, it prints JSON of an unknown shape, a finding is missing fields, the drift rule is switched off, and its configuration file does not parse. In all 21 runs the check printed the "delegated check is broken" line and exited nonzero; none passed. When the traceability tool's configuration file was deleted outright, the check did not say "broken", but it still failed: without that file the check could no longer see which page describes each configuration file, so it reported 9 configuration files as described by no page. We have not measured that a silent pass costs more than a blocked merge; that trade remains reasoned. We also have not counted how often invalid bytes reach a real bundle.

Two things from other bundles mark the edges of this page. In six small bundles, we replayed every commit that changed a document body and found errors the checker had reported correctly for days with nobody reading them; failing closed would not have helped, because the checker was not broken. In the largest project bundle, the script that reads test results from CI logs records any line it cannot read as "not run", not "passed". When the CI changed its output format, that choice prevented a false pass, but nothing reported the sudden drop in passing tests for four days ([A format change turned passing tests into "not run"](format-change-turned-passes-into-not-run.md)).
