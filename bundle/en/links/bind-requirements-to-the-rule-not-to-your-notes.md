---
type: Pitfall
title: "OKF requirement links: a requirement tied to your notes about a rule cannot tell you the rule changed"
description: "How to link an OKF requirement to an outside rule so a change is noticed: all four pages in our bundle that tied requirements to a law or provider terms pointed to our own notes about the rule, with no copy and no fingerprint of it. On a test bundle, a change to the rule's text raised nothing in that form, and raised a warning once the page pointed to a fingerprinted copy."
tags: [links, requirements, external-sources, fingerprints]
x-okfbp-nav-title: "Bind requirements to the rule"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF requirement links: a requirement tied to your notes about a rule cannot tell you the rule changed

Some requirements exist because of a rule you do not write: a law, a contract, a provider's terms of service. If the page that stands for the rule points to your own notes about the rule, and not to a fingerprinted copy of the rule's text, the checker has nothing to compare. The rule can change and every warning stays quiet.

This page is measured. We built both forms on a small test bundle, changed the rule and four other things, and counted the warnings. The numbers are under "How we know".

## What happened

One of our bundles has four pages that stand for outside rules and constrain requirements: one statute and three providers' terms. A requirement that a rule constrains links to the page for that rule. The page gives the clause numbers and a summary, and a field on each page names who may change the rule.

All four pages were written by hand, and their `sources` pointed to a document of our own: a ledger of notes on each provider and statute. None of the four held the text of the rule or a fingerprint of it.

So the chain has a gap at the top. When a provider changes its terms, nothing in the bundle changes. The notes are edited only after someone reads the new terms, and nothing prompts that reading. The requirements stay marked as checked against rules that may no longer say what the summaries say.

We found this by reading the four pages after we had built the same mirror for repository files (see [Mirror an outside source with its fingerprint](../staleness/mirror-outside-sources-with-a-fingerprint.md)). We have not seen a provider change its terms without our noticing. The pitfall is a consequence of how the pages are built.

## What we did, and what it gives

The fix is to make the rule's page a mirror. We have since done this for all four pages, with ten saved copies of the rules' text. Each page now points at a saved copy of the rule's text and records the fingerprint of that text, in the way a mirror of a repository file does. The requirement keeps its link to the page, and nothing about the requirement changes.

```yaml
# requirements/REQ-12.md
---
type: Requirement
title: Mail goes only to people who opted in
x-acme-links:
  - rel: bound-by
    to: EXT-7
---
```

```yaml
# references/EXT-7.md
---
type: External Reference
title: Section 7, Opt-in
x-acme-id: EXT-7
x-acme-origin: mirrored
x-acme-binding: standard          # contract | policy | standard | constraint | law
sources:
  - id: provider-terms
    resource: https://provider.example.com/terms
    x-acme-path: snapshots/provider-terms.md
    x-acme-seen: "sha256:5d1c09a7e2b4f318"
---
```

A saved copy only notices change when something refreshes it. Have the check fetch the source on a schedule, or have an outside tool hand it the current fingerprint. For a source you cannot fetch, set a review date. The three options are on the mirror page.

With the chain in place, a suspected violation can be sorted by the kind of warning that came before it. On the test bundle, each change below gave the warning in its row, and no other.

| What the checker reports | What changed | Where to look first |
|---|---|---|
| The mirror's source changed | The rule itself | Read the difference in the saved text. Update the summary on the rule's page, then recheck each requirement that cites it |
| A requirement's link to the rule's page needs a recheck | The summary of the rule | Read what changed in the summary. Decide whether the requirement still holds |
| The code behind a requirement changed | The implementation | Compare the code with the requirement. Fix the code, or change the requirement on purpose |
| No warning | None of the three since the last check | The chain is incomplete: a link is missing, the rule was never captured, or the code that matters is not watched. Fix the chain |

The last row matters as much as the others. A violation with no warning before it is not a rule change or a code change. It shows that the trace between the rule and the code has a hole, and that is a finding too.

## What it costs, and when not to do it

- **A saved copy and a fetch.** Someone has to save the text when they read it, and something has to compare it with the source after that. A saved copy that nothing refreshes only compares the copy with itself.
- **Text you may not keep.** Check whether you may store a copy of the rule, and keep it out of a public bundle if you may not publish it. The fingerprint and your own summary can stay public.
- **Only for rules that constrain requirements.** A provider's terms that no requirement depends on do not need a mirror.
- **Do not hide the notes.** The notes still hold what you decided about the rule. They are the right place for that. They are not where the rule's text lives.

## How we know

This is `measured`, on a test bundle. Before measuring, we wrote down what would count against the page: any warning after the rule changed in the notes form, no warning after it changed in the mirror form, or any row of the table giving a different warning.

The test bundle had one rule page, one requirement bound by it, and one design that derives from the requirement and owns a code file. Everything was confirmed. We built it twice: once with the rule page pointing to a notes file, as our four pages did, and once as a mirror of a saved copy of the rule's text. Then we made one change at a time, each from a fresh copy, and ran the checker.

| Change | Notes form | Mirror form |
|---|---|---|
| The rule's text changes | nothing | the mirror's source changed |
| A line is added to the notes | nothing | nothing |
| The summary on the rule's page changes | the requirement's link needs a recheck | the requirement's link needs a recheck |
| The code changes | the code changed | the code changed |
| Nothing | nothing | nothing |

In the notes form, the rule's text lives outside the repository, so a change to it leaves nothing for the checker to read. Editing the notes did not help either: a hand-written page does not watch the file in its `sources`. In the mirror form, after we re-read the changed text and confirmed the mirror, the requirement's link asked for a recheck, as the table's first row says. Each case ran once. The checker is deterministic, so repeats give the same result.

In our own bundles, these four pages are the only ones that tie requirements to an outside rule. All four now point to saved copies.

**Not measured.** We have not yet seen a real rule change come through the mirror, so no real suspected violation has been sorted this way. The test does not show how often the saved copies are refreshed in practice, or what the warnings cost to read.
