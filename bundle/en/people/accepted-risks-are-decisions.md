---
type: Practice
title: Write down a defect or harm you choose not to fix as a decision, with a reason, a date and a name
description: "A defect or harm you leave in place needs a record of why, when and who decided. We use one line: accepted, reason, date, who. A checker flags a record missing the reason or the date, but not the name: all 7 accepted defects in our largest bundle have both, and none names a person."
tags: [people, defects, decisions, release]
x-okfbp-nav-title: "Accepted risks are decisions"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Write down a defect or harm you choose not to fix as a decision, with a reason, a date and a name

Not every defect gets fixed. When you leave one in place on purpose, record it as a decision: why you left it, on what day, and who decided. A defect that is only left open cannot be told from one nobody has seen.

## What happened

Our tool keeps defects and harms as pages. A defect has an outcome: fixed, or accepted. A harm is a way the product can hurt someone or something, found by a hazard or threat analysis, and it has a similar outcome. A defect left unfixed looks the same as one nobody has handled, so a later reader cannot tell a deliberate choice from a lapse.

## What we did

**One line for the outcome.** A defect that is not fixed carries `accepted: <reason> (<date>, <who>)`. A harm carries the same three parts after `accepted:`. A checker warns when the reason or the date is missing, once for defects and once for harms.

```yaml
x-acme-resolution:
  state: accepted
  accepted: "The error appears only for inputs beyond the documented size, and the limit is by design (<date>, <who decided>)"
  found: { by: "agent/independent-review", at: "<date>", severity: low }
```

**Severity from the consequence, not from the author's mood.** We set it by what broke:

| Severity | What broke |
|---|---|
| critical | Data was lost, or there was a security or legal exposure |
| high | The main use does not work, and there is no workaround |
| medium | There is a workaround |
| low | Appearance or wording |

When a defect names no severity, it takes the severity of the requirement it concerns.

**Only four things stop a release.** A requirement that is not verified, an open defect at or above the blocking severity, an indicator below its bar, and any other error. Warnings and reference values do not stop it.

**Warnings you did not fix are not accepted risks.** A warning that does not block is neither marked fixed nor marked accepted. The status report lists such warnings separately, as candidates for the known limits of a release. A design decision that lists something as not checked gets a warning too, unless it says that it was checked, or why it was not, and when to look again.

## What it cost, and where it fell short

- **The name is not checked.** The checker counts a record complete when it has a reason and a date. It does not look at the name. In our largest bundle, all 7 accepted defects have a reason and a date. The name in each is an agent's, or a description such as "decided at the first public release". None names a person with a `human:` actor.
- **Accepting is quick, so it can be used to avoid fixing.** The record makes the choice visible; it does not make it right.
- **Another record per defect.** If you never leave a defect open, you do not need the format.

In a bundle for another project, 3 of the 8 recorded harms are accepted, each with a reason, such as keeping a long-lived credential until the service supports a short-lived one, and checking that on a schedule. We have not fixed the missing name. If it matters to you, make your checker require it.

## How we know

Experienced. In the largest bundle, about 210 documents, 7 of 25 defects are accepted: 4 on the day of its first public release and 3 a few days later. The count comes from one search for the accepted state and a reading of each record. In the second bundle, 3 of 8 harms were accepted, which we read directly. We did not measure whether recording the decision changes how many defects are fixed, or the quality of the product. Your numbers may differ.

See also [Give every decision record a section for what you did not verify](write-down-what-you-did-not-verify.md) for the same idea applied to decisions in general, and [Use the tooling to show problems before you use it to block work](visibility-over-enforcement.md) for why warnings do not block.
