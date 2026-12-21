---
type: Pitfall
title: "OKF human sign-off: a human sign-off is self-declared, and anyone who types the command gets it recorded"
description: "How far can you trust an OKF human review field? Our tool records a human review when the name has the right form. It does not check that the name is a person or who typed it. An optional check compares the commit author with a list of emails, and it is off by default. None of our bundles turns it on."
tags: [trust, verification, actors, review]
x-okfbp-nav-title: "Human sign-offs are self-declared"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF human sign-off: a human sign-off is self-declared, and anyone who types the command gets it recorded

A `human:alex` line in `verified` says that someone recorded a review under that name. It does not say that Alex did the reviewing. Anything that can run the command can write it, and a tool that reads it as proof will be wrong. Tell readers of your bundle up front that the tier is a claim.

## What happened

We read how our tool records a review. The command takes the name of the one who reviewed and checks only its shape: `human:<id>`, `team:<id>`, `process:<id>` or `<tool>/<version>`. It does not check that a `human:` name belongs to a person, and it does not check who ran the command. The tool's own guide says the review is self-declared by default, and that this is enough until the practice is running.

This fits the specification. It defines the actor schemes and asks that content a person wrote or confirmed use `human:` (OKF v0.3 §7). It calls the trust tiers advisory signals, not access control (OKF v0.3 §5.3). The format records a claim and has nothing to check it against.

## What we did

We kept the default and added an optional check for bundles that need more. You list the emails each person commits under, and turn the check on:

```yaml
identities:
  alex: [alex@example.com, alex@users.noreply.example.com]
checks:
  verify-author: error     # the default is "off"
```

With it on, the checker finds the commit that first added each `human:` verification, takes that commit's author email, and reports the page when the email is not in the person's list. A review that is not committed yet is not compared.

Turning it on changes how people work: a review must be recorded in the reviewer's own commit. If an agent runs the command and commits it under its own identity, the checker reports it.

**What the check does not do.** The author email of a commit is set by whoever commits, and it is not a signature. The check catches an agent that records a review under a person's name in its own commit, and a slip of the wrong id. It does not stop a determined person. A stronger proof has to come from outside the format, and we have not tried one.

## What it costs, and when not to do it

- **Setup per person.** Each reviewer needs a list of emails, kept up to date.
- **A rule for who commits.** Reviews must be committed by their authors. Teams that batch reviews into one commit will see reports.
- **It can make the tier look stronger than it is.** A passing check says the email matched, nothing more.

For a small team that talks to each other, leave the check off and say that the tier is self-declared. Turn it on when someone outside the team will rely on the tier.

## How we know

Measured. We ran the review command once for each of 8 names, each time in a new throwaway project where every commit came from an agent's email. All 5 names in the `human:` form were accepted, including `human:ai-agent` and `human:12345`. The official scan script rated each of those pages human-reviewed, and the default checker reported none of them. The 3 malformed names were refused: `human:` with no id, a bare name, and a name with a space. A `team:` name was accepted and stayed machine-confirmed.

We then turned on `verify-author: error` with an email list for one person. The checker reported all 5 reviews recorded in the agent's commits. When the agent put the person's email on its own commit, the checker reported nothing and the page stayed human-reviewed. That is one run per case in a synthetic project. We did not try signed reviews.

When we first counted, about 20 bundle configurations had no `identities` or `verify-author`, and the 25 `human:` verifications we found, all in one bundle, were self-declared. A later count of 24 configurations still found no bundle that turns the check on, although `human:` reviews now sit in several bundles. We did not run the check against those reviews, so we cannot say how many would match. We found no case of a wrong or false sign-off in real use, and we did not look for one. Your numbers may differ.

See [What human confirmation means](../people/what-human-confirmation-means.md) for the rule we follow instead, and [A team actor is never a human review](team-is-not-human.md) for the names that stay machine-confirmed.
