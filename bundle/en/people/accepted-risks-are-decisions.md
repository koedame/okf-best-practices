---
type: Practice
title: Write down a defect or harm you choose not to fix as a decision, with a reason, a date and a name
description: "A defect or harm you leave in place needs a record of why, when and who decided. We use one line: accepted, reason, date, who. A checker flags a record missing any of the three, but accepts any text as the name: all 9 accepted defects in our largest bundle have all three, and none names a person."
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

**One line for the outcome.** A defect that is not fixed carries `accepted: <reason> (<date>, <who>)`. A harm carries the same three parts after `accepted:`. A checker warns when the reason, the date or the name is missing, once for defects and once for harms. It does not check that the name is a person's.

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

- **The name is checked only for being there.** The checker warns when the name is missing, but any text passes: "decided at the release" counts as a name. In our largest bundle, all 9 accepted defects have a reason, a date and a name. The name in each is a model's, the team's, or a description such as "decided at the first public release". None names a person with a `human:` actor.
- **The state gets used for other things.** Of those 9, only 4 are defects left in place. The other 5 record that the document was corrected to match the code, which is closer to a fix than to an accepted risk. A reader counting accepted risks would count too many.
- **Accepting is quick, so it can be used to avoid fixing.** The record makes the choice visible; it does not make it right.
- **Another record per defect.** If you never leave a defect open, you do not need the format.

In a bundle for another project, 3 of the 8 recorded harms are accepted, each with a reason, such as keeping a long-lived credential until the service supports a short-lived one, and checking that on a schedule. We do not require the name to be a person's. If it matters to you, make your checker require a `human:` actor.

## How we know

Experienced. We counted every defect and harm record in our roughly 20 project bundles, once. Defects exist in one bundle, about 210 documents: 9 of 27 are accepted, 4 of them on the day of its first public release, and 5 later, all of which record a corrected document rather than a defect left in place. Harms exist in two bundles: 3 of 44 are accepted, all in the same bundle, each with a reason, a date and the team's name. We also broke the line on a copy of a bundle: with the reason, the date or the name removed, the checker warned each time, and with a name that is not a person's, it said nothing. We did not measure whether recording the decision changes how many defects are fixed, or the quality of the product. Your numbers may differ.

See also [Give every decision record a section for what you did not verify](write-down-what-you-did-not-verify.md) for the same idea applied to decisions in general, and [Use the tooling to show problems before you use it to block work](visibility-over-enforcement.md) for why warnings do not block.
