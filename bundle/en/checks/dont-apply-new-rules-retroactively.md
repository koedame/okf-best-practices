---
type: Practice
title: "OKF new rules: a new required section would have failed all of about 210 older records; scoped to new ones, 3 of the first 8 went unchecked"
description: "Should a new OKF checker rule apply to existing pages? When we required a \"what we did not verify\" section in decision records, none of about 210 existing records had it. We checked only records that have the section; in the first week, 3 of 8 new records skipped it. That a retroactive rule gets switched off is reasoned."
tags: [checks, rules, migration]
x-okfbp-nav-title: "New rules apply to new pages"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF new rules: a new required section would have failed all of about 210 older records; scoped to new ones, 3 of the first 8 went unchecked

When you add a rule to your checker, scope it so it applies from now on. Pages written before the rule existed should not start failing because of it. Otherwise the first run of the new rule turns the whole bundle red, and you have to either rewrite history in one go or switch the rule off.

## The situation

We added a section to the template for decision records: "What we did not verify". Each concern the decision rests on gets one item, and each item must contain one of two pairs:

- *how we checked it* and *what we found*, or
- *why we are going ahead without checking* and *what would make us look again*.

The checker enforces this. It fails an item that has neither pair, an item with only half of a pair, and an item that still contains the template's angle-bracket placeholder text copied without being filled in.

At that point we had many decision records written before the section existed. None of them had it.

## What we did

The rule applies only where the section exists:

```text
check_unverified_section(record):
    if record.path is the template:
        return []                                  # the template is the example, not a record
    section = find_heading(record, "What we did not verify")
    if section is None:
        return []                                  # written before the rule; not checked
    problems = []
    for item in items(section):
        if has_placeholder(item):
            problems.append("placeholder text left from the template")
        elif not (has_pair(item, "checked", "found") or has_pair(item, "not checked because", "revisit when")):
            problems.append("needs either how-checked + result, or why-not + revisit-when")
    return problems
```

New records are created from the template, so they carry the section and are checked. Old records are not touched. The template itself is excluded, because it is full of placeholders on purpose.

```text
$ check-bundle decisions/
decisions/move-backups-offsite.md: "What we did not verify", item 2:
  needs either how-checked + result, or why-not + revisit-when
decisions/adopt-queue.md: "What we did not verify", item 1:
  placeholder text left from the template
2 problems
```

## Why not apply it to everything

- **The old records were not wrong when they were written.** They followed the template of their time. Failing them now reports a change in our rules as a defect in their content.
- **Back-filling is not a quick edit.** Writing "what we did not verify" for an old decision means reconstructing what the authors knew then. Done in bulk, it produces guesses that look like records.
- **A rule that fails everywhere tends to get switched off.** If the first run reports hundreds of problems, the easiest fix is to weaken the rule. Scoping it keeps it strict where it matters.

If an old record is edited for another reason, the author may add the section, and from then on it is checked.

## What it costs, and when not to do it

- **The bundle is uneven.** Old and new records have different shapes, and a reader or tool has to handle both. Readers can tell from the presence of the section which kind they are looking at.
- **"Scoped by presence" can be dodged.** A new record written without the template, and without the section, is not checked. This happened to us: of the 8 decision records written in the first week after the rule, 3 had no section and were never checked. If that matters, add a second rule that requires the section on records newer than the rule, using a date or a version key.

Apply a rule retroactively when the old pages are actually harmful without it: a missing `type` that makes pages invisible to consumers ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)), a broken link, a secret. Those are defects, not style.

## How we know

Measured, for the claim in the title, from the commit history. When the rule went in there were about 210 decision records and none had the section, so a retroactive rule would have failed every one of them on its first run. A week later there were about 220 records. 6 had the section, 5 of the 8 new ones and 1 older record, and all of them passed the check. The other 3 of the 8 records written after the rule had no section and so were never checked.

We also counted, in about 25 project bundles that use the same traceability tool, every change that switched a finding off or lowered it to informational. There were 8 in about three weeks. In 3 of them the reason was a new check that failed content written before it. Two of these were the same new check, switched off by two bundles a day apart. That count is too small to rule out chance. A larger count would replay each tool upgrade across the bundles and record what happened to every new finding on old content: switched off, fixed, or left.

The rest is reasoned. We did not try the retroactive version, so the central claim, that a rule failing every old page becomes a cleanup project or gets switched off, comes from what such a rule would have required. The section itself, and why it is worth having, is covered in [Write down what you did not verify](../people/write-down-what-you-did-not-verify.md). The same approach to old content during adoption is in [Mixed bundles are valid](../adopt/mixed-bundles-are-valid.md).
