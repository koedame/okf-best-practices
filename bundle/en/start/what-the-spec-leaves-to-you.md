---
type: Concept
title: "OKF v0.3 conformance: two conditions, and the conventions are yours to add"
description: "What does OKF v0.3 require for conformance? A bundle conforms when its frontmatter parses and its index.md and log.md files are well formed. Type names, required keys, index coverage, staleness and relation types are left to you, and those choices decide whether a bundle is useful."
tags: [specification, conformance, conventions]
x-okfbp-nav-title: "What the spec leaves to you"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF v0.3 conformance: two conditions, and the conventions are yours to add

A [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) conforms to OKF v0.3 when two conditions hold. Everything that makes a bundle easy to read, such as which types exist, which keys every page carries, and whether every page appears in an index, is left to the producer.

This page is measured: we broke each item the specification decides, one at a time, and ran the official validator. Only the two conformance conditions produced errors. The other pages of this guide are about the part the specification leaves open.

## What the specification decides

The specification fixes the shape of files and what a consumer must tolerate:

- **Conformance.** A bundle conforms when (1) the frontmatter of every `.md` file parses as a YAML mapping and (2) `index.md` and `log.md` follow their sections (OKF v0.3 §11).
- **What a concept is.** A `.md` file that is not a reserved name and has frontmatter with a non-empty `type` (OKF v0.3 §3.2).
- **Reserved names.** `index.md` and `log.md` are never concepts (OKF v0.3 §3.1).
- **Frontmatter syntax.** A YAML 1.2 mapping between exact `---` lines; producers must keep unknown keys when they edit a file (OKF v0.3 §4, §4.1).
- **One required key.** `type` is the only key that is always required (OKF v0.3 §4.1).
- **Path resolution.** `/` paths resolve from the bundle root, other paths from the file's directory (OKF v0.3 §6).
- **Status values.** `draft`, `stable` or `deprecated`; an unknown value is not treated as stable (OKF v0.3 §5.4).
- **Trust tiers.** Computed only from current `verified` events: unverified, machine-confirmed or human-reviewed (OKF v0.3 §5.3). A `team:` actor never reaches human-reviewed (OKF v0.3 §7).
- **Log headings.** `## YYYY-MM-DD`, newest first (OKF v0.3 §9).
- **Tolerance.** Consumers must not reject a bundle for missing optional fields, unknown types, unknown extension keys, broken links or a missing `index.md` (OKF v0.3 §11).

![The specification fixes file shapes and consumer tolerance; the conventions that make a bundle readable are left to the producer.](spec-decides-vs-leaves.svg)

## What it leaves open

| Question | What the specification says | Where this guide covers it |
|---|---|---|
| Which `type` names exist? | No central registry; consumers must accept unknown types (OKF v0.3 §4.1) | [Fix the type vocabulary](../frontmatter/fix-the-type-vocabulary.md), [Template type left behind](../frontmatter/template-type-left-behind.md) |
| Which keys besides `type` are required? | `title`, `description`, `resource` and `tags` are optional (OKF v0.3 §4.1) | [Require three keys](../frontmatter/require-three-keys.md) |
| Must every concept appear in an index? | `index.md` is optional at every level (OKF v0.3 §8), and a missing one must not be rejected (OKF v0.3 §11) | [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md) |
| When is a page out of date? | `stale_after` is an optional absolute time (OKF v0.3 §5.5). None of the keys in §4.1 or §5 holds a content hash | [Staleness from history](../staleness/staleness-from-history.md), [stale_after or history](../trust/stale-after-or-history.md) |
| What kind of relationship is a link? | Links are untyped (OKF v0.3 §2); typed relations were considered and deferred (OKF v0.3 §12.2) | [Write links in one direction](../links/write-links-in-one-direction.md), [Generic tools ignore your extensions](../limits/generic-tools-ignore-your-extensions.md) |
| What is your extension prefix? | Producers should name keys `x-<producer>-<name>` (OKF v0.3 §4.1); the producer name is yours | [Choose your prefix early](../extensions/choose-your-prefix-early.md) |
| Who counts as a human reviewer? | `human:` must be used for content a person wrote or checked (OKF v0.3 §7); trust tiers are advisory, not access control (OKF v0.3 §5.3) | [team: is not human](../trust/team-is-not-human.md), [What human confirmation means](../people/what-human-confirmation-means.md) |
| Which `.md` files stay out? | Files without `type` are skipped and do not affect conformance (OKF v0.3 §3.2) | [Decide what stays outside](../adopt/decide-what-stays-outside.md), [Exclusions need reasons](../adopt/exclusions-need-reasons.md) |
| Which trust fields to fill? | All of §5 is optional | [Trust fields where they pay](../trust/trust-fields-where-they-pay.md) |
| How are your rules enforced? | The specification defines no enforcement beyond conformance | [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md) |

## A conformant bundle can still be hard to use

The specification says consumers must accept unknown types, broken links and a missing `index.md` (OKF v0.3 §11). That implies a bundle can conform while half its concepts appear in no index, the same type is spelled three ways, and nothing says which pages are current. Conformance protects a consumer from rejecting a bundle. It does not promise that a reader finds anything in it.

The part of a bundle that helps a reader, an index that can be read like a lookup table, comes from conventions the producer adds and checks. When we ran the official validator over our own bundles, it reported no errors, and the problems we had met were all in our own conventions. That measurement is on [The official validator is a floor](../checks/the-official-validator-is-a-floor.md).

We also tested the implication directly, on a copy of our bundles (11 bundles, about 1,700 concepts). We damaged one convention at a time and ran the official validator and our checker on each copy:

| Change to the copy | Official validator: errors | Official validator: new warnings | Our checker: problems |
|---|---|---|---|
| None | 0 | none | 0 |
| Half of all index lines removed | 0 | none | about 800 |
| Every lower-level `index.md` deleted | 0 | 4 (links to the deleted files) | about 1,100 |
| Two thirds of `type` values misspelled two ways | 0 | none | about 1,250 |
| `title` and `description` removed from every concept | 0 | none | about 1,700 |
| Every relative link between pages broken (about 65 links) | 0 | about 40 | 0 (it does not check relative links) |
| All of the above together | 0 | about 40 | about 4,300 |

Each copy stayed conformant. When we instead broke one of the two conditions in a single file (frontmatter that does not parse, a repeated key, frontmatter in a lower-level `index.md`, a log heading that is not a date, frontmatter in `log.md`), the validator reported exactly one error each time.

## Breaking every rule the specification decides

The table above damaged our own conventions. We then went through the list in "What the specification decides" and broke each item once, on a small invented bundle of five files. Each case started from a fresh copy and changed one thing. We ran the official validator twice per case and got the same output both times.

| Group | Cases | Examples | Errors |
|---|---|---|---|
| Outside the two conditions, or covered by the tolerance rules | 23 (with the unchanged bundle) | unknown `type`, missing or empty `type`, unknown keys at any depth, unknown `status`, scalar `tags`, a `stale_after` that does not parse, a `team:` reviewer, a `verified` entry without its required key, a broken link, no root `index.md`, no `okf_version`, an index that misses a concept | 0 in all 23 |
| Breaks one of the two conditions | 8 | frontmatter that does not parse, frontmatter that is a list or a plain string, a repeated key, frontmatter in a lower-level `index.md` or in `log.md`, a log heading that is not `YYYY-MM-DD` | 1 in each of the 8 |

In 12 of the 23 tolerated cases the validator printed one warning, for example for the unknown `status` value or the broken link. A warning does not change conformance. Three more cases are not clear from the text, so we did not count them either way. A log with the oldest date first gave a warning and no error. A lower-level `index.md` with no heading, or with prose only, gave neither.

## What adding conventions costs

Every convention you add needs a check, or it erodes as pages are added. Keep the set small. Before 1.0, a minor version may contain breaking changes (OKF v0.3 §12), so conventions built on keys that have stayed stable, such as `type`, `title` and `description`, are cheaper to keep than conventions built on newer fields. Our record of version changes is on [Breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md).

If you do not need the conventions, you may not need OKF. See [When not to use OKF](when-not-to-use-okf.md).

## How we know

This page is `measured`. What we counted: 31 cases on an invented bundle, one per rule the specification decides, and 12 copies of our own bundles (11 bundles, about 1,700 concepts). Errors came only from the cases that broke one of the two conditions, 13 of 13. The 30 other cases gave none. All of it used one version of the official validator. We found no second validator for v0.3, so another tool may draw the line differently.

What we did not measure: the section numbers and the reading of each statement come from the OKF v0.3 text, and that part is an argument, not a count. We have not surveyed how other teams fill the gaps. The table's right-hand column points to pages whose evidence comes from our own use, and each of those pages states its own level.
