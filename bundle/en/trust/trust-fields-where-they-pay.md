---
type: Practice
title: "OKF trust fields: put trust fields only on the pages that must keep up with a source"
description: "Which OKF pages need trust fields such as sources, generated and verified? Adding sources and a content hash to all of about 215 pages found nothing that version history did not already find, and 36 of a random sample of 40 warnings needed no fix. We kept them for one bundle of 17 design pages that track 11 configuration files, and a test fails when one of those files changes and its page does not."
tags: [trust, sources, staleness, measurement]
x-okfbp-nav-title: "Trust fields where they pay"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF trust fields: put trust fields only on the pages that must keep up with a source

The provenance and trust fields in OKF are optional. Write them where a tool will act on them, and leave them out elsewhere. On our pages, putting them everywhere bought nothing that version history did not already give us.

## What the specification defines

Everything in this part of [the specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) is optional (OKF v0.3 §5).

| Key | What the specification says |
|---|---|
| `sources` | A list. Each entry needs `resource`: a URL or in-bundle path that can be followed, or a description of a scope that cannot. `id`, `title`, `author`, `usage_count` and `last_modified` are optional. Sources carry signals, not scores. To cite a source for one claim, use its `id` as a footnote label. (§5.1) |
| `generated` | `{ by, at }`, with `by` required. `generated.at` is the last meaningful change to the content; whitespace, formatting and link repairs do not update it. (§5.2) |
| `verified` | A list of `{ by, at }` events, both keys required; an event missing either is ignored. A single event may be written as a mapping. (§5.2) |
| trust tier | Computed from the `verified` events that are current. See [A team actor is never a human review](team-is-not-human.md). (§5.3) |
| `status`, `stale_after` | Lifecycle. See [Use only draft, stable and deprecated](three-status-values.md) and [stale_after or history](stale-after-or-history.md). (§5.4, §5.5) |

Times are RFC 3339 date-times or full dates. A date-time without an offset is invalid, and `generated.at` and `verified[].at` should be date-times (OKF v0.3 §5). There is no key for a content hash. A hash goes in an extension key named `x-<producer>-<name>` (OKF v0.3 §4.1).

## What happened

We wanted to know when a how-to page fell behind the scripts and configuration it describes. One idea was to give every page a hash of each file it depends on, and flag the page when a hash stops matching.

We tested this against about five months of history (about 2,200 commits). Adding `sources` with a hash to every page meant touching about 215 pages and adding about 3,800 lines of frontmatter. The result:

- A detector that took each page's last edit from version history and its dependencies from the file paths in its body produced the same candidates. The hashes in the frontmatter added nothing it did not already find.
- Of about 1,900 warnings, we read a random sample of 40. Four (10%) pointed at text that had become wrong or incomplete. The other 90% needed no fix.

So we did not add trust fields to those pages.

A few days later we had the opposite problem in a different place. While services were being moved between machines, three changes each missed a setting or a record that another component read, because nothing showed in one place which state lived where and who read it. Here a tight, enforced link between page and file was worth paying for.

## What we did

We put the trust fields on one bundle only: 17 design pages that describe how the system is put together. Each page lists the configuration files it is based on, with a hash in an extension key:

```yaml
---
type: Design Record
title: Where job state lives
description: Which machine holds each queue and lock, and which services read them.
sources:
  - id: compose
    resource: https://git.example.com/acme/ops/blob/main/compose.yaml
    x-acme-sha256: "4be1c07f9a2d3e58"
generated: { by: "team:acme", at: "<time of last meaningful change>" }
verified:
  - { by: "team:acme", at: "<time of last check>" }
---
```

Two rules make it work:

- **Every configuration file in a fixed list of 11 must appear in some page's `sources`.** A new structural file with no page fails the test.
- **When a listed file changes and its page's hash does not match, the full test suite fails.** The fix is to re-read the page, correct it, record it with our stamp command, and add one line to `log.md`.

![Trust fields went only where a mismatch must stop work.](trust-fields-where-they-pay.svg)

Every other bundle carries `type`, `title` and `description`, and no trust fields. Its staleness comes from version history; see [stale_after or history](stale-after-or-history.md).

## What it costs, and when not to do it

- A comment-only change to a listed file also fails the test. The page then has to be re-read and stamped. We accepted that: re-reading 1 of 17 pages is cheap, and we wanted "always" rather than "usually".
- Pages without hashes cannot be checked on their own. If you hand a single page to another organization or tool that has no access to your history, it carries no evidence of freshness. If that need appears, add `sources` with a hash to those pages.
- If your pages are not kept in version control, history cannot replace the fields, and the comparison above does not apply.

Putting the fields everywhere also has a cost that arrives later: they are hard to take off. One project bundle gives every one of its about 210 documents a content hash, and 156 of them `sources`. Most of those sources pointed at files in another repository. The files were then moved out of that repository and into the bundle, and the sources were left as they were. Now 143 of 165 sources point at files that no longer exist, and the bundle's checker does not report them. The bundle's own rules keep them on purpose: removing them would mark about 310 links to those documents for re-check. The fields stay because removing them is expensive, not because anything uses them.

## How we know

Measured, once: one replay of about 2,200 commits over about five months, about 215 pages, and a random sample of 40 warnings. The pages followed OKF v0.2 at the time. The design bundle's rules are experienced: they have been in force since, and the test fails when a listed file changes. The project bundle with dead sources was counted once, by resolving every `resource` value in it, about 12 days after it was created. A second, larger project bundle shows the same pattern. About 800 of its documents carry `sources`, and about 640 of those sources point at files that were removed from another repository. The parts that still catch changes are its typed links and seven entries that watch documents still kept elsewhere.

Your numbers will depend on how many of your pages restate files that change often.
