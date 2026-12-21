---
type: Practice
title: "OKF accepted risks: all 20 accepted defects and harms we found had a reason, a date and a name; none named a person, and 5 of the 9 defects were corrected documents"
description: "How to record an accepted defect or harm in OKF: one line with accepted, reason, date and who decided. In our bundles and main repository, all 20 accepted defects and harms carry all three, but no name is a person's, and 5 of the 9 accepted defects record a corrected document, not a defect left in place."
tags: [people, defects, decisions, release]
x-okfbp-nav-title: "Accepted risks are decisions"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF accepted risks: all 20 accepted defects and harms we found had a reason, a date and a name; none named a person, and 5 of the 9 defects were corrected documents

Not every defect gets fixed. When you leave one in place on purpose, record it as a decision: why you left it, on what day, and who decided. A defect that is only left open cannot be told from one nobody has seen.

We measured how that record is kept in practice: every accepted defect and harm we have, counted once. Whether recording the decision leads to better choices is our experience and reasoning, not measured.

## What we measured

We read every defect and harm record in our roughly 20 project bundles and in the harm analyses of our main repository.

| Record | Where | Total | Accepted | With reason, date and name | Name is a person's |
|---|---|---|---|---|---|
| Defects | one bundle, about 210 documents | 27 | 9 | 9 | 0 |
| Harms | two bundles | 44 | 3 | 3 | 0 |
| Harms | three analyses in our main repository | 34 | 8 | 8 | 0 |
| All | | 105 | 20 | 20 | 0 |

The names are a model's, the team's, or a description such as "decided at the first public release". The 11 accepted harms all carry the team's name. Of the 9 accepted defects, 4 were accepted on the day of the bundle's first public release. The other 5 were accepted later, and each records that a document was corrected to match the code.

We also broke the line on a copy of a bundle. With the reason, the date or the name removed, the checker warned each time; with a name that is not a person's, it said nothing.

## What happened

Our tool keeps defects and harms as pages. A defect has an outcome: fixed, or accepted. A harm is a way the product can hurt someone or something, found by a hazard or threat analysis, and it has a similar outcome. A defect left unfixed looks the same as one nobody has handled, so a later reader cannot tell a deliberate choice from a lapse.

## What we did (experience, not measured)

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

- **The name is checked only for being there.** The checker warns when the name is missing, but any text passes: "decided at the release" counts as a name. None of the 20 accepted records names a person with a `human:` actor.
- **The state gets used for other things.** Of the 9 accepted defects, only 4 are defects left in place. The other 5 record that the document was corrected to match the code, which is closer to a fix than to an accepted risk. A reader counting accepted risks would count too many.
- **Accepting is quick, so it can be used to avoid fixing.** The record makes the choice visible; it does not make it right.
- **Another record per defect.** If you never leave a defect open, you do not need the format.

In a bundle for another project, 3 of the 8 recorded harms are accepted, each with a reason, such as keeping a long-lived credential until the service supports a short-lived one, and checking that on a schedule. We do not require the name to be a person's. If it matters to you, make your checker require a `human:` actor.

## How we know

Measured, for the claim in the title: every defect and harm record in our project bundles and in our main repository's harm analyses, counted once by a script and by reading each accepted line. These are one team's records, most written with an LLM agent. We did not measure whether recording the decision changes how many defects are fixed, or the quality of the product. Your numbers may differ.

See also [Write down what you did not verify](write-down-what-you-did-not-verify.md) for the same idea applied to decisions in general, and [Visibility over enforcement](visibility-over-enforcement.md) for why warnings do not block.
