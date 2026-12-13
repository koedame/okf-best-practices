---
type: Practice
title: Give every decision record a section for what you did not verify
description: A decision rests on assumptions, and a reader cannot see which were checked. List each one with either how it was checked and the result, or why you went ahead without checking and what would make you look again, and let a checker reject items that have neither.
tags: [decisions, review, people, checks]
x-okfbp-nav-title: "Write down what you did not verify"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Give every decision record a section for what you did not verify

Every decision record rests on assumptions: that a service's terms allow the use, that a cost stays under a limit, that a library does what its documentation says. A reader cannot tell which of those the author checked and which the author hoped. We added a section to our decision-record template that lists each assumption with one of two answers, and a checker that rejects an item with neither.

This is a practice we decided on and enforce with a check. It is new: in its first week it was used in six records, and in one of them a checked assumption turned out false and the design changed. We have not measured whether it makes decisions better.

## The problem it addresses

A decision record usually says what was decided and why. It rarely says what the author did not know. Months later, when the decision looks wrong, nobody can tell whether a risk was considered and accepted, or never seen. When an agent drafts the record, the gap is wider: fluent text reads as confident whether or not anything was checked.

## What we did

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

Experienced, from one week of use. In that week, six decision records carried the section, with 20 items: 9 written as checked, 11 as not checked. In one record, an assumption that a branch could be pushed to a shared repository was checked about two hours after the proposal, came back false, and the design changed before it was built. None of the 11 "not checked" triggers has come due yet, so we cannot say whether they catch anything. We ran the checker on copies of a record with each incomplete shape listed above; it rejected every one and accepted both complete shapes. It checks shape only: an item whose result reads "not yet" passes. Your numbers may differ.

We also tested readers, with a result we did not expect. We wrote the same decision twice: once with the section, and once as plain prose that stated all three assumptions as facts and did not say which were checked. We asked an agent, 5 times per version, which assumptions the authors had verified. We expected the prose to make unchecked assumptions look checked. It did not: 0 of 10 answers called an unchecked one verified, and every reader of either version said someone should check the terms. What the prose lost was the other side. Its readers called all three assumptions unchecked, including the one the authors had verified, in 5 of 5 runs; readers of the section picked out the verified one in 5 of 5. We had not set that comparison as the test before running it, and five runs per version is small, so the page stays at experienced.
