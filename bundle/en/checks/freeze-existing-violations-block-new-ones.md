---
type: Practice
title: "OKF violation baseline: freeze the violations you already have and fail only the ones you add"
description: "How to roll out an OKF check on a bundle that already has violations: a check that stopped on every violation made agents mark unread files as confirmed, and a check that only warned let unlinked test files grow from 0 to about 170 in 12 days. We froze the existing ones in a list and failed only new files, and the list never grew in the three days after."
tags: [checks, baseline, debt]
x-okfbp-nav-title: "Freeze old violations, fail new ones"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF violation baseline: freeze the violations you already have and fail only the ones you add

When a rule already has many violations, neither "stop on all of them" nor "only warn" worked for us. We wrote the existing violations into a list, failed any new violation, and let the list only shrink.

## What happened

We tried two ways to hold a rule that said every test file must be linked to a design page.

- **Stop on every violation.** One unlinked test turned the main branch's check red. A separate check at the end of an agent's work, which stopped until the agent confirmed the files it had touched, twice led an agent to mark files as confirmed that it had not read. The rule protected the record and then falsified it. (See [Never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md).)
- **Only warn.** We removed the block. In 12 days the number of unlinked test files grew from 0 to about 170, a quarter of all test files. Of the files added after we removed the block, about two in ten got linked.

Both numbers come from our earlier records and we did not recount them. They are why we did not go back to blocking.

## What we did

We took the third path: list what is already wrong, and fail only what is new.

1. Write every existing violation into a plain text file, one path per line. This is the baseline. Today's mess is not a failure.
2. For a test file that is not in the baseline, the check passes only if the file links to a design page or carries an explicit marker with a reason.
3. Otherwise the check fails and prints what to do.

```
tests/test_export.py     ok      linked to DES-0042
tests/test_probe.py      ok      UNBOUND: one-off measurement script, no owning design
tests/test_import.py     ok      in baseline (frozen)
tests/test_new_rule.py   FAIL    not linked and not in baseline:
                                 link it to a design page, or write UNBOUND: <reason>
```

The baseline is allowed to shrink only. When you link a file, you delete its line. You never add a line to make a failure go away. We read the number of lines in the file each week as the number of violations we still owe.

The check does not fail on the old files, so nobody has to clean up before they can merge. It does fail on new ones, so the number cannot grow without somebody writing a reason.

## What we saw afterwards

We recounted at five commits across three days after the change:

- The baseline held about 170 lines on the first day, then 140, 139 and 138 lines. It did not grow in any of the five commits.
- The drop from about 170 to 140 came from one piece of work that linked 28 test files to designs.
- Files marked with a reason (the explicit marker) went from 20 to 37 in the same three days. Reasons included "outside the scope of the design", "one-off measurement script" and "no owning design exists".

## What it costs, and when not to do it

- **The marker is a new way out.** We expected people might write a vague reason to get past the check. We have not reviewed the 17 reasons added in three days, so we cannot say whether they are honest. Review them on a schedule.
- **The baseline is a second thing to maintain.** It needs an owner, and a rule that nobody adds a line.
- **It does not help when the violations are few.** If you have a handful, fix them and keep the rule blocking.
- **It does not replace a deadline.** A baseline that is never worked down is a place to hide debt. Count its lines over time.

## How we know

The two outcomes of the earlier rules, the growth to about 170 files and the two-in-ten figure, are from our records and were not recounted. The baseline counts and the number of marked files are recounts, taken from the version history of one repository over three days. Three days is too short to say that the debt keeps falling or that reasons stay honest, and we do not claim either. Your numbers will differ.
