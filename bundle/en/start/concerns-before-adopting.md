---
type: Concept
title: "OKF adoption risks: OKF's breaking changes before 1.0 reached none of about 740 three-key pages, mixed bundles validated, and a simulated exit kept 99.8% of links"
description: "Is adopting OKF risky before 1.0? The worries teams raise, answered with counts. The listed breaking changes reached none of about 740 pages carrying only type, title and description, bundles with any share of pages converted validated, and stripping OKF from about 5,000 pages kept 99.8% of links working. We have not actually left OKF."
tags: [adoption, costs, versions, evidence]
x-okfbp-nav-title: "Concerns before adopting"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF adoption risks: OKF's breaking changes before 1.0 reached none of about 740 three-key pages, mixed bundles validated, and a simulated exit kept 99.8% of links

Before adopting OKF, teams tend to ask the same five questions. This page answers each with what we have already counted, so you can spend your own time on what we could not check for you.

The title is `measured`: each of its three parts is a count, made once, on our own bundles. Whether that makes a 0.3 specification ready for you is a judgement, and the answer on being tied to a tool is partly argument. We have not left OKF ourselves; we simulated leaving on a read-only pass over about 5,000 of our pages.

| Concern | Short answer | Read more |
|---|---|---|
| Version 0.3 is not 1.0 | We keep about 3,000 files on it. Upgrades did break things; none of the breaking changes reached a page with only three keys | [Breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md) |
| Can we start small? | Yes. One directory, any share of pages converted, still conformant | [Mixed bundles are valid](../adopt/mixed-bundles-are-valid.md) |
| What if we stop? | The files stay Markdown. OKF added 3 to 5 lines per page, and a short function removes them. In a simulated exit, 99.8% of links still worked | [Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md) |
| Do we need a product? | No. The specification is a public Apache-2.0 text and the checks are yours to write. Your own extension keys can tie you to your own tool | [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md) |
| What does it cost, and what comes back? | Days of migration and a checker. Back came one shape and a readable index, not better staleness detection or answers | [Benefits and costs](benefits-and-costs.md) |

## Is a specification at 0.3 ready to use?

For us it has been. Our bundles hold about 3,000 Markdown files, our checker covers 11 of them with about 1,700 concepts, and about 20 project bundles, the largest about 1,400 documents, use our traceability tool. The official validator reported 0 errors on every bundle we ran it on. Our record is short, though: the main documentation was migrated within six days of the decision, and most project bundles were one to two weeks old when we counted them.

The [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) asks for two things to conform: every `.md` file's frontmatter parses as a YAML mapping, and `index.md` and `log.md` follow their sections (OKF v0.3 §11). Everything else is your choice, so a version change can reach only what you chose to use ([What the specification leaves to you](what-the-spec-leaves-to-you.md)).

The specification did break compatibility between minor versions. From v0.1 to v0.3 it lists four breaking changes, two in each upgrade, which is allowed before 1.0 (OKF v0.3 §12). We found one more that it does not list. The listed ones fell on `generated`, `sources`, path fields and trust tiers. We counted which of our pages any of the five changes can reach, over 37 bundles and about 4,400 pages. About 740 pages carry only `type`, `title` and `description`, with `tags` or `x-` keys at most, and none of them is reached. That includes the two changes that do not depend on keys: none has a `# Citations` heading in its body, and none sits under a directory whose name starts with `.`. Most reached pages carry `sources`, and almost all are in two bundles our traceability tool writes. Counted earlier, about 830 of about 4,200 pages (20%) used something the v0.2 to v0.3 changes could reach. One page named "v0.2" in its prose and needed a hand edit ([Version numbers in prose](../versions/version-mentions-in-prose.md)).

When a version change does reach your pages, the migration is an edit to text files. Three of the four changes are rewrites a script can make: rename a key, move a list from the body into frontmatter, and add a leading `/` to a path or rewrite it relative to its file. The fourth changes how a consumer reads `verified` and asks for no edit.

Our one real upgrade was too small to show this. One bundle of about 75 pages moved from v0.2 to v0.3 in one change of 5 files, and none of the four changes touched its page data. So we rebuilt the upgrade as a test. We copied three bundles written to v0.3, about 2,200 documents, rewrote the copies in the v0.2 style with one script, and upgraded them again with a second script of about 170 lines. Every document came back identical to the original, byte for byte, and the script marked none for a person to check.

Two things did not come back by script. When we started from the v0.1 style instead, about 2,000 documents returned with a placeholder for the writer in `generated`, because the v0.1 style has no place for the writer. A person must supply it. And the trust-tier change asks for no edit but still shows: in one bundle, 21 of the 36 documents with a review dropped from human-reviewed to unverified, and only a new review restores them.

Read the test with its limits. Our own script produced the old-style copies, so they are tidier than files written by hand over months. The same author wrote both scripts. The specification does not give the v0.1 citation format, so we chose one. Two of the three bundles are written by one tool, and only 4 of their path fields point inside the bundle, so the path change was hardly tested.

Prepare for two things. Pin `okf_version` in the bundle-root index and fail a check when it differs. And expect other tools to lag: about ten days after v0.3 dropped its draft label, 21 of the 25 tools in our survey that stated a version still said v0.2 ([Most OKF tools lag](../versions/tools-lag-the-spec.md)).

## Can we start with one directory?

Yes. A `.md` file without `type` is not a concept, and consumers skip it (OKF v0.3 §3.2). We made directories into bundles while about 360 of their pages still had no frontmatter. On a copy of 11 bundles we stripped the frontmatter from 0% to 100% of the concepts, and the official validator reported 0 errors at every level ([Mixed bundles are valid](../adopt/mixed-bundles-are-valid.md)).

Small bundles conform too. Twelve project bundles with 4 to 11 documents each were all conformant. Their fixed costs did not shrink with size: in six of them the tool's configuration file alone was about 86 lines, and in all twelve 89% to 96% of commits were automatic tool updates ([When not to use OKF](when-not-to-use-okf.md)). The steps for one directory are on [Your first bundle](your-first-bundle.md).

## What happens if we stop?

The files stay Markdown with a YAML block at the top. In our migration, OKF added 3 lines to a page that already had frontmatter and typically 5 to a page without, plus one index line; no body line was deleted and no file was renamed ([Benefits and costs](benefits-and-costs.md)).

Stopping means removing the checks that enforce your rules. The frontmatter can stay or go: the specification fixes exactly where it starts and ends (OKF v0.3 §4), so stripping it is a short function. After stripping, it was gone from all of our about 1,700 pages except one that quotes an example. Left in place, it has a cost: three general-purpose Markdown libraries showed it as visible text on every page, and as a heading on about 40% ([Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md)).

We have not left OKF, so we simulated it on a read-only pass over our files: 37 bundles, about 5,000 pages and about 10,000 links between pages. We removed the frontmatter in memory and resolved every link the way a generic Markdown viewer does. Under that rule, a path that starts with `/` resolves from the repository root, not from the bundle root as in OKF (OKF v0.3 §6).

- No page kept a frontmatter block after the short function ran.
- Of about 10,000 links that resolved under OKF's rules, all but 17 resolved to the same file under the generic rule (99.8%). The 17 were the `/`-rooted links in this guide's own root index. If you write such links, plan to rewrite them when you leave.
- About 1,700 pages, all written by our traceability tool, carry a section the tool generates between two comment lines. It stays readable as a list of links, but nothing updates it once the tool is gone.

That is a simulation, not a departure: we did not move the files to another system or keep them up without our tools. The nearest case we have: twelve small bundles stopped growing on their first day. They stayed conformant and readable, but nothing marked them as out of date, so a stopped bundle reads as current ([Bundles that froze on day one](../adopt/bundles-that-froze-on-day-one.md)).

## Do we need a product, and can we get locked in?

The specification is a public text under Apache-2.0, and the files are Markdown and YAML ([What is OKF](what-is-okf.md)). Conformance is defined on the files alone (OKF v0.3 §11), so no service or particular tool is required. For the jobs a tool can take on, see [what a tool can do once documents are OKF](what-tools-can-do-with-okf.md).

You write the checks for your own rules, because the specification does not enforce them ([Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md)). The official validator depends on a YAML parser and nothing else; we read its whole source ([Most OKF tools lag](../versions/tools-lag-the-spec.md)). The checker for this guide's own bundle, translation checks included, is about 720 lines with one dependency, a YAML parser; we did not record how long it took to write. A checker needs upkeep: three rounds of work took one of ours from 4.0 to 4.9 seconds per run to 0.11 seconds ([Make the checker fast](../checks/make-the-checker-fast.md)).

Lock-in can come from your own extensions. Other OKF tools must keep your `x-` keys but do not interpret them: five tools that build links found 0 of 3 relationships kept only in an extension key ([Generic tools ignore your extensions](../limits/generic-tools-ignore-your-extensions.md)). Meaning you put in `x-` keys lives in your own tool, so write relationships into the body as ordinary links as well.

## What does it take, and what comes back?

About 360 pages took six days from the decision, because each `description` was written after reading the page; the batches themselves landed in about 2 hours 20 minutes. About 1,000 reference cards went in eight batches of about 125. A single scripted pass is faster, but in one move of about 1,000 documents it left about 640 template descriptions and about 840 broken links ([Migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md)).

What came back was one shape for every page and an index you can look things up in. What did not: stale-page detection was no better than what git history already gave us, and an LLM agent scored 23 of 24 with and without the OKF shape ([Benefits and costs](benefits-and-costs.md)). If search already finds what your readers need, read [When not to use OKF](when-not-to-use-okf.md) first.

## How to use this guide

Every practice and pitfall states an [evidence level](../meta/evidence-levels.md). A `measured` page says what was counted and at what size, so you may not need to measure it again, though your numbers will differ. A `reasoned` page argues from the specification or first principles; check it in your own setting before you rely on it.

## How we know

Measured, for the claim in the title. Each part is one count on our own bundles. The breaking changes: over 37 bundles and about 4,400 pages, 0 of about 740 pages with only the three keys carry anything the five changes act on. For four of the five changes that follows from the keys, so the count adds only that no such page uses an old body heading or a hidden directory. Mixed bundles: on a copy of 11 bundles, the official validator reported 0 errors at every share of converted pages from 0% to 100%. The exit: on about 5,000 pages in 37 bundles, no frontmatter was left after stripping, and 99.8% of about 10,000 links resolved to the same file under generic Markdown rules.

What else was measured: the lines OKF added and the effect of stripping them; the tool survey; the 0 of 3 relationships; the migration timings; the 23 of 24 answers; and the lines and dependencies of this guide's own checker. The round trip from old-style copies back to v0.3 was measured too, on copies we made ourselves. Each is one team's count, made once.

What is experienced, not counted: that the format held at our size over a few weeks of use, and our one real upgrade, a bundle of about 75 pages moved in one change of 5 files. That a page is not reached by a change is not the same as reading every page after an upgrade, and we did that only once.

What is reasoned: that a 0.3 specification is ready to use for you; that a script migrates files written by hand to an older version as cleanly as it migrated our copies; that stopping means removing your checks, and that nothing outside your own extensions ties you to a tool. Other tools have read our files (two validators, eight tools in the extension test), but we have not left OKF or kept a bundle up with another tool.
