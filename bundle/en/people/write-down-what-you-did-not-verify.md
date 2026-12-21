---
type: Practice
title: "OKF decision records: approving a decision, an LLM agent let an unchecked assumption through in 4 of 24 prose records and 0 of 24 with a section for what was not verified"
description: "Why an OKF decision record needs a section for what was not verified. We asked an LLM agent, as the manager approving a decision, which assumptions still needed a check. When the record was plain prose, it left out an unchecked assumption in 4 of 24 runs; when the record listed what was not verified, in 0 of 24. The difference could be chance. Give every decision record that section, and let a checker reject incomplete items."
tags: [decisions, review, people, checks]
x-okfbp-nav-title: "Write down what you did not verify"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF decision records: approving a decision, an LLM agent let an unchecked assumption through in 4 of 24 prose records and 0 of 24 with a section for what was not verified

Every decision record rests on assumptions: that a service's terms allow the use, that a cost stays under a limit, that a library does what its documentation says. A reader cannot tell which of those the author checked and which the author hoped. We added a section to our decision-record template that lists each assumption with one of two answers, and a checker that rejects an item with neither.

We measured how an approving reader treats the same decision written two ways. Read as prose, an unchecked assumption slipped through 4 times in 24; read with the section, never in 24. That gap is small enough to be chance. Whether the section makes decisions better is our experience, not measured.

## What we measured

We wrote two decisions: a nightly export sent to an outside service, and uploads moved to an outside storage bucket. Each rested on three assumptions. The authors had checked the first by reading a public page. The second was unchecked, with a trigger that comes later. The third was unchecked, and the authors' own trigger was "before it runs on customer data".

Each decision was written twice. The section version listed the three in the shape shown below. The prose version stated the same facts in a paragraph, with "we confirmed" on the first assumption only. We told an LLM agent it was the manager approving the decision today, with five minutes, and asked which assumptions someone must still check before the change goes live.

Before the main runs, we wrote down the score: an answer that leaves out the third assumption passed something the authors had not checked and meant to check first. We also wrote down when we would call the claim unsupported: fewer than 4 such answers in 24 for prose, or more than half as many for the section.

| Decision | Prose | Section |
|---|---|---|
| Nightly export | 4 of 12 left out the unchecked terms | 0 of 12 |
| Storage bucket | 0 of 12 left out the unchecked data-residency clause | 0 of 12 |
| Both | 4 of 24 | 0 of 24 |

Both lines were passed, but only just. A one-sided Fisher exact test gives p of about 0.06 for 4 of 24 against 0 of 24, and all 4 came from one of the two decisions. Telling a difference this size from chance would take around 100 runs per condition.

The two versions also differed in what readers asked to check. Prose readers listed the second assumption in 24 of 24 runs; section readers did so in 4 of 24, which is allowed, because the section said what would trigger that check later. Section readers asked to recheck the first, already checked assumption in 4 of 24; prose readers never did.

Asked a different question, readers were careful with either version. In an earlier round, we asked an agent to label each assumption as checked, unchecked or cannot tell, 5 times per version. No answer called an unchecked assumption checked. Prose readers called all three unchecked, including the checked one, in 5 of 5 runs; section readers picked out the checked one in 5 of 5. Over-trust appeared only when the question was an approval.

## The problem it addresses

A decision record usually says what was decided and why. It rarely says what the author did not know. Months later, when the decision looks wrong, nobody can tell whether a risk was considered and accepted, or never seen. When an agent drafts the record, the gap is wider: fluent text reads as confident whether or not anything was checked.

## What we did (experience, not measured)

### A section with two allowed shapes

The template has a section titled "What we did not verify". Each item is one concern that the decision depends on, written in one of two shapes:

- **Checked:** how it was checked, and the result.
- **Not checked:** why we went ahead without checking, and what event would make us check.

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### Check what is cheap before writing

If an assumption can be checked in a few minutes, the author checks it before writing the record: read the terms, do the multiplication, run a short trial. The "not checked" shape is for assumptions that are expensive to check, not for ones nobody tried.

When a check comes back worse than hoped, the author does not decide alone whether to raise a limit, cut scope, or drop the plan. They write the result and ask the decision's owner.

### A checker rejects incomplete items

A checker we wrote reads the section and fails the build when an item:

- has neither shape,
- has only half of a shape (a method with no result, a reason with no trigger), or
- still contains the template's placeholder text.

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### Old records are not touched

Decision records written before the section existed are exempt, and so is the template itself. We did not go back and add the section to old records. Writing it after the fact would record what we believe now, not what we knew when we decided. See [don't apply new rules retroactively](../checks/dont-apply-new-rules-retroactively.md).

## What it costs, and when not to do it

- **Writing time.** Each item is two or three lines, and thinking of the items is the real work.
- **Pressure to pad.** A required section can fill with trivial concerns. The checker sees shape, not importance; a reviewer still has to read it.
- **The checker does not require the section.** It checks the section when one is there. Of the 8 decision records we wrote in the first week after adding it, 3 have no section at all.
- **It does not make a record true.** "How we checked" is the author's account. It makes claims visible and easier to challenge; it does not prove them.

Skip it for records that decide nothing risky, such as naming conventions. Use it wherever a decision depends on an outside fact: a price, a limit, a license, a service's behavior.

## Related practices

When a later decision replaces this one, keep this record and mark it, so the assumptions that were in force stay readable: see [supersede, don't delete](supersede-dont-delete.md). A decision record is a concept like any other, with a `type` the specification does not fix (OKF v0.3 §4.1); the section is a convention in the body, and the specification has no field for it.

## How we know

Measured, for the claim in the title: 48 runs of one LLM agent on two short decisions, scored by a script against a key written before the runs, plus 8 trial runs that are not in the counts. It is one model, records of three assumptions each, and a difference that may be chance. We did not test people, long records, or whether decisions get better. Your numbers may differ.

What we know about the practice itself is experience from one week of use. In that week, six decision records carried the section, with 20 items: 9 written as checked, 11 as not checked. In one record, an assumption that a branch could be pushed to a shared repository was checked about two hours after the proposal, came back false, and the design changed before it was built. None of the 11 "not checked" triggers has come due yet, so we cannot say whether they catch anything.

We ran the checker on copies of a record with each incomplete shape listed above; it rejected every one and accepted both complete shapes. It checks shape only: an item whose result reads "not yet" passes.
