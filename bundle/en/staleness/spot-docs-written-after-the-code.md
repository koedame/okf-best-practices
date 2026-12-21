---
type: Practice
title: "OKF late documents: suspect a page that was last confirmed after the code it describes last changed"
description: "How to find OKF pages written after the code, which a staleness detector will not flag. A design written after the code cannot check the code, and nothing is out of date. Compare the page's last confirmation with the last change to its code, report it at the lowest severity, and let an author silence it with a reason that expires when the page is next confirmed."
tags: [staleness, after-the-fact, code, stamps]
x-okfbp-nav-title: "Docs written after the code"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF late documents: suspect a page that was last confirmed after the code it describes last changed

If a design page was last confirmed after the code it covers last changed, the page may have been written to match the code. That is the opposite of staleness, and it is easy to miss. We report it, quietly, and leave the decision to a person. We measured the finding across our bundles: every page it reported had been written or rewritten after its code.

## What happened

A design page is supposed to be something the code is checked against. When the code goes in first and the page is written afterwards to fit it, the page repeats what the code does. It can no longer tell you that the code does something the design never intended.

Staleness detectors look for the other direction: a source changed after the page. A page written after its code has nothing out of date, so it passes. See [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md).

## What we did

Each page carries a stamp that records when it was last generated. The tool compares that time with the last commit to the code the page covers.

```text
for each page P with a stamp and a list of code files:
    last_code = latest commit time over P's code files
    if P.stamp.time > last_code:
        report info  "written after the code" P
```

- **It is informational.** The finding appears only in the verbose listing and never blocks. We did not want to stop work over a suspicion.
- **A page without its own code uses the code of the pages it derives from.**
- **Some pages are exempt:** pages marked as derived from code, proposals, deprecated pages, and pages whose code has not been committed yet. Test designs are not exempt; more than half of the pages it reported were test designs.
- **An author who meant it says so.** The page carries a reason and the stamp time it was written for.

```yaml
x-acme-after-code:
  reason: The code was a spike; this page is the design we are keeping.
  generated: "2027-01-10T10:00:00+09:00"
```

The reason belongs to one stamp. When the page is stamped again, `generated` no longer matches and the finding returns. That makes the reason a statement about this version of the page. It does not become a permanent exemption.

When the finding appears, read the page as a design. If the code does something the page does not say, fix the code. If the order was intended, write the reason.

## What it costs, and when not to use it

- **False suspicion.** If your stamp moves when someone re-confirms a page, it can also move past the code for innocent reasons. Our check does not tell the two apart. In our count below this did not happen, but a team that re-confirms often should expect it.
- **It cannot see intent.** The comparison finds the order of two timestamps and nothing else.
- **Only code is covered.** Writing test designs before the implementation is a rule we keep as a procedure; no check enforces it.

## How we know

Measured, for how precise the finding is. We ran the check on all 25 of our bundles, about 2,900 concepts, and it reported 48 pages in eight bundles. For each one we read the page file's git history against the time of the last code change that the finding named.

- 32 of the 48 pages (67%) did not exist until after that code change. They were written from scratch after the code.
- The other 16 existed earlier, but their body text changed after the code did. We did not read whether the edit made the page fit the code.
- None of the 48 had only a new stamp or other frontmatter after the code change, so none came from a re-confirmation alone.
- None of the 48 pages also had a staleness finding in the same run. A detector that looks for sources newer than the page did not see them.

We set the bar before counting: at least 10 findings, at least 70% of them pages whose text was written or changed after the code, and at most 20% that a staleness check also caught. All three held.

We did not measure what the check misses, because we have no list of every page that was written after its code. We have no evidence that pages written afterwards produce worse designs or more defects. The decision to report it at the lowest severity and to accept a reason is ours and is not measured.

See also [Declare for each page which side gets fixed when it disagrees with what it describes](../trust/declare-which-side-gets-fixed.md).
