---
type: Practice
title: An agent skill for a moving specification keeps each version's text apart
description: Before 1.0, OKF may break between minor versions, so an agent can meet bundles written to different versions. An agent skill should keep each version's specification text apart and labeled with its version. In our test, a skill that blended two versions got 12 of 20 version-dependent questions right; skills that kept them apart got 20 of 20.
tags: [agents, skills, versions]
x-okfbp-nav-title: "A skill for a moving spec"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# An agent skill for a moving specification keeps each version's text apart

If you package OKF instructions for an agent as an agent skill (a packaged set of instructions an agent loads on demand), do not merge every version's rules into one text. Keep each version's specification apart and labeled with its version. One way is a file per version, with an entry file that decides which one applies to the bundle in front of the agent. In our test, labeled sections in one file worked as well.

## Why the version matters

The specification is not at 1.0. Before 1.0, a minor version may contain breaking changes, and each one must be listed in the changes section (OKF v0.3 §12). There were four between v0.1 and v0.3 (see [Four listed breaking changes in two upgrades, and one unlisted](../versions/four-breaking-changes-in-two-upgrades.md)).

A bundle may declare its version with `okf_version` in its bundle-root `index.md` (OKF v0.3 §8.1, §12), and consumers should read bundles of unknown versions on a best-effort basis rather than reject them (OKF v0.3 §12). So an agent can meet a v0.2 bundle and a v0.3 bundle in the same week. The same path field means different things in each: in v0.3, a path without a leading `/` resolves from the file's own directory (OKF v0.3 §13.1). An agent that blends both versions' rules will misread one of them.

## What we looked at

We analyzed a published agent skill for OKF. Its entry file was about 35 KB. It carried the specification text for v0.1, v0.2 and v0.3, a conversion guide, and shell scripts that check a bundle. Two choices in it were worth copying:

1. **Each version's specification text sits in its own reference file**, apart from the instructions.
2. **The writer's prohibitions are a numbered list of their own**, apart from the procedures: do not invent data, do not fake a human confirmation, do not delete keys you do not recognize.

The second matches rules our own traceability tool already followed. We did not adopt the skill, because our own checker and tooling already covered what it did.

## The layout

```text
okf-skill/
  SKILL.md                    entry file: when to use, version detection,
                              migration steps, prohibitions
  references/
    spec-v0.1.md
    spec-v0.2.md
    spec-v0.3.md
    migrate-v0.1-to-v0.2.md
    migrate-v0.2-to-v0.3.md
  checks/
    check-bundle.sh
```

A sketch of the entry file:

```markdown
## Which version

1. Read `okf_version` from the bundle-root `index.md`.
2. Load only `references/spec-v<version>.md`. Do not apply rules from other versions.
3. If `okf_version` is missing, treat the bundle as possibly older: a bare path
   that does not resolve from the file's directory may be tried from the bundle root.

## Upgrading a bundle

Follow `references/migrate-<from>-to-<to>.md`, then run the checker.

## Never

1. Write a fact the sources do not support.
2. Record a `human:` actor for a review that did not happen.
3. Remove or rewrite a key you do not recognize.
```

The fallback in step 3 is the specification's own: a path field value without a leading `/` that does not resolve may be tried from the bundle root, for bundles that declare 0.2 or earlier or declare no version (OKF v0.3 §6.2). The prohibitions also come from the specification: a producer that changes an existing file must keep unknown keys (OKF v0.3 §4.1), and content a person wrote or verified uses the `human:` scheme (OKF v0.3 §7).

## What we measured

We gave an agent seven small bundles. Each had one page with a `superseded_by` path, and the agent had to say which file it points to, or that it points nowhere. Five of the seven bundles were built so that the answer depends on the declared version. In a v0.3 bundle, `decisions/0002-b.md` written in `decisions/0001-a.md` resolves from that file's directory and finds nothing (OKF v0.3 §6). In a v0.2 bundle, or one with no version, it may be tried from the bundle root and found (OKF v0.3 §6.2).

The agent got the same rules in one of three skills:

| Skill | All questions | Version-dependent questions |
|---|---|---|
| Both versions' path rules blended into one list, no version labels | 18 of 28 | 12 of 20 |
| One file, one labeled section per version, no detection step | 28 of 28 | 20 of 20 |
| An entry file that detects the version, plus one reference file per version | 28 of 28 | 20 of 20 |

Each skill ran four times. With the blended skill, the agent resolved the two v0.3 paths from the bundle root in every run, and found a file that a v0.3 reader should not find. In two runs it also called a valid v0.3 path broken.

Keeping the versions apart removed every version mistake. Separate files did no better than labeled sections in one file. Our version texts were short, so this test does not show whether loading only one file helps when each version's text is long.

## What it costs, and when not to do it

Keeping every version's text makes the skill larger. Because the entry file loads only one reference file, the agent's context holds one version at a time. Each new version adds a specification file and a migration note, and the entry file changes only in its list of versions.

Once the specification reaches 1.0, minor versions contain only backward-compatible additions (OKF v0.3 §12). From then on, we read the latest 1.x text as covering bundles written to earlier 1.x versions, so a single reference file would be enough for those. If every bundle your agents touch declares the same version and you control all of them, one file is enough today.

## How we know

This is `measured` for the title's claim: we compared a blended skill with two ways of keeping versions apart, over 12 runs of 7 questions each, and scored the answers against a key written before the runs. The version-two rule text in the test was paraphrased from what the v0.3 specification says changed (OKF v0.3 §13.1), not copied from the v0.2 text. The layout above, with a file per version and an entry file, comes from reading one published skill; the measurement shows it works, and that labeled sections work as well at this size.

We also counted how often the case comes up for us. All 34 bundles we maintain declare `okf_version: "0.3"`, and none has declared another version. One bundle kept in a separate repository declared 0.2 for about 12 days before it was upgraded; in that time an agent could meet both versions in one week. So the mixed-version case is real but rare in our setup, and the specification has not changed version while we have used it. A team that keeps older bundles, or reads bundles it does not control, will meet it more often.
