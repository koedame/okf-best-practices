---
type: Pitfall
title: A trivial stamp on a real change hides it from everything downstream
description: OKF lets a meaningless edit leave generated.at alone, and our tool goes further, keeping downstream links confirmed after a trivial stamp. Used on an edit that changes meaning, that stamp keeps the old human review and tells no downstream page to re-read. Use it only when nothing a reader relies on has changed, and audit what was stamped this way.
tags: [trust, review, traceability]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# A trivial stamp on a real change hides it from everything downstream

A "trivial" edit is one that does not change meaning: a typo, formatting, a repaired link. Recording an edit as trivial keeps the page's review and its downstream links as they were. That is exactly right for a typo, and exactly wrong for a change of meaning. If in doubt, do not mark it trivial.

## What the specification says

[The specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) defines `generated.at` as the last meaningful change to the content, and says whitespace, formatting and link repairs do not update it (OKF v0.3 §5.2). Because a `verified` event counts only when it is not older than `generated.at` (OKF v0.3 §5.3), an edit that leaves `generated.at` alone also leaves the human review in force.

The specification decides what counts as meaningful by example. It does not check the claim. Whoever records the edit decides.

## What happened

Our traceability tool records edits with a stamp command. A normal stamp moves `generated.at` and the page's fingerprint forward. Downstream documents that link to the page hold the fingerprint they last re-checked, so a normal stamp makes every one of them report that it needs re-checking.

The tool also has a trivial stamp, for typos, formatting and link repairs, which leaves `generated.at` alone. We had recently widened it to cover replacing a word with its glossary equivalent, as long as the meaning does not change at all. But even a trivial stamp changed the page's fingerprint, so every downstream link still asked to be re-checked. Each rewording produced a wave of re-checks that someone had to confirm one link at a time, although the writer had already recorded that nothing changed in meaning.

So we changed the trivial stamp: it now also moves forward the downstream links that were up to date. They stay confirmed and report nothing.

The effect was what we wanted. In one pass over the tool's own documents, 13 were reworded and stamped as trivial, and 27 downstream links that had been confirmed stayed confirmed. In a larger pass over the same set, the titles, descriptions and opening paragraphs of about 100 documents were rewritten under a new writing rule and stamped as trivial, and their human reviews were kept.

The cost is the pitfall on this page. Detection got narrower on purpose. An edit that changes meaning but is stamped as trivial now reaches nobody: the human review stays current, and the downstream documents that depend on it are never asked to re-read.

## What we did

**A rule for writers: if in doubt, do not.** The guidance for agents and people says a trivial stamp is for typos, formatting, link repairs and glossary replacements that do not change meaning, and nothing else. If a downstream document might need to be re-read, record a normal stamp. We also wrote: never use confirm or a trivial stamp to make a finding go away. Leaving the finding and reporting it is better.

**An audit for reviewers.** The tool's diff report lists every document whose content changed while its review was kept, which covers trivial stamps and unrecorded edits:

```text
Content changed, review kept (check that the change is only wording):
- REQ-0014 Retry limits per job type        trivial stamp
- DES-0012 Retry queue                      not stamped
```

A reviewer can read these diffs and check each "only wording" claim without any extra setting. The tool's health report also flags requirements that were rewritten while nothing downstream moved.

**What a trivial stamp does not touch.** It does not move code or test fingerprints, test results, or review records, and it does not move links that already needed re-checking. Only links that were up to date move forward.

## What it costs, and when not to do it

- The audit only works if someone reads it. A trivial stamp misused and never audited is invisible.
- The writer's judgement is the only gate. With agents doing most of the rewording, that judgement is an agent's. That is why the rule is "if in doubt, do not", and why the audit exists.
- If your tool does not propagate re-checks downstream, the downstream half of this pitfall does not apply. The review half still does, because it comes from the specification's rule for `generated.at`.

## How we know

Anticipated. The re-check chore after each rewording happened to us and is what led to the change. The counts above (13 documents and 27 links, about 100 documents) are from the tool's own records of those passes. The misuse described here is the risk we accepted in exchange, and we built the audit for it. We have no count of meaning changes that slipped through a trivial stamp.
