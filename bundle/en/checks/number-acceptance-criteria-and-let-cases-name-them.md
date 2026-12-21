---
type: Practice
title: "OKF acceptance criteria: number the acceptance criteria and let each test case name the ones it checks"
description: "How to find unchecked acceptance criteria in an OKF test bundle: a count such as \"5 criteria and 3 test designs\" cannot say which criterion nobody checks. With numbered criteria and cases that cite the numbers, a checker finds unchecked criteria, unknown numbers, and any case that names more than 3. We broke a test bundle 10 ways, and 9 gave exactly the finding we expected. The tenth added a finding that our own slip caused."
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "Number acceptance criteria"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF acceptance criteria: number the acceptance criteria and let each test case name the ones it checks

"A requirement with 5 criteria and 3 test designs" sounds covered, and says nothing about which criterion no test checks. Give each criterion a number, and let each test case say which numbers it checks. Then a few lines of code can list the criteria that nobody checks.

We built this into our traceability tool and chose the limits ourselves. This page is `measured` on a test bundle we broke on purpose. Our own bundles do not number their criteria yet, so we cannot say how many real gaps it finds.

## What we did

In the requirement, each acceptance criterion starts with a number:

```markdown
## Acceptance criteria

- AC1: A test name that contains an ID in the form `UT-0042` is linked to that ID.
- AC2: A name with a partial ID, such as `UT-04`, links to nothing and is reported.
- AC3: The same ID in two files is reported once per file.
```

In the test design, each bullet under the expected results is one case, and it names the criteria it checks as `<requirement>#<number>`:

```markdown
## Expected results

- REQ-0006#AC1: Given a test named "UT-0042 links a result", the ID `UT-0042` is returned.
- REQ-0006#AC2: Given a test named "UT-04 is too short", the list of IDs is empty and a warning is printed.
```

A case may only name criteria of a requirement that its test design declares it verifies. With these two shapes, the tool reports:

| Finding | Meaning |
|---|---|
| criterion uncovered | A numbered criterion is named by no case in any test design. Add a case or drop the criterion. |
| criterion unknown | A case names a number the requirement does not have, or a requirement the design does not verify. |
| case overloaded | One case names 4 or more criteria. When it fails you cannot say which one broke; split it. The limit of 3 is our default. |
| criterion duplicate | Two criteria in one requirement carry the same number. |
| criterion unnumbered (info) | Some criteria in the requirement have a number and some do not. |

The numbering is optional, per requirement. A requirement whose criteria have no numbers produces no findings, so an existing bundle stays green. Once you number one criterion, the checker asks for the rest.

The check itself is short:

```text
for design in test_designs:
    for case in design.cases:
        if len(case.criteria) > 3:
            warn("case names more than 3 criteria")
        for req, n in case.criteria:
            if req not in design.verifies or n not in req.criteria:
                warn(f"unknown criterion {req.id}#{n}")
for req in requirements_with_numbered_criteria:
    named = {n for d in designs_verifying(req) for case in d.cases
             for r, n in case.criteria if r == req}
    for n in req.criteria - named:
        warn(f"{req.id}#{n} is checked by no case")
```

## What it costs, and when not to do it

- **It checks names, not behavior.** A case that cites `AC1` is counted as checking it, whether or not its steps do. A person or a review step still has to read the case.
- **It does not make cases one size by itself.** The check finds a crowded case and a missing criterion, but it does not split or merge cases. In our runs, asking for the numbers was enough: an LLM agent asked to start each case with the criteria it checks wrote 12 cases for 12 criteria in 10 of 10 runs. No case named more than 2. We did not try designs written without that instruction.
- **Numbers must stay stable.** If you renumber a criterion, it looks like an unchecked criterion plus an unknown one. Add new criteria at the end, and do not reuse a number.
- **The limit of 3 is a default we picked.** We do not know that it is the right size for your cases.

## What we measured

We made a small bundle with one requirement of 12 numbered criteria and a test design whose 12 cases each named one criterion. The tool reported no criterion findings. Then we broke it one way at a time, wrote down the finding we expected, and ran the tool.

| What we broke | Finding |
|---|---|
| nothing | none |
| removed the number from one case | criterion uncovered |
| one case names a number that does not exist | criterion unknown, and the old number uncovered |
| one case names 4 criteria | case overloaded |
| one case names 3 criteria | none |
| two criteria carry the same number | criterion duplicate |
| one criterion lost its number | criterion unnumbered |
| criterion 12 renumbered to 13 | criterion uncovered and criterion unknown |
| a new criterion added, no case for it | criterion uncovered |
| no criterion has a number | none |
| case text replaced with unrelated text, numbers kept | none |

In 10 of the 11 cases the finding matched what we expected. In the duplicate case the tool also reported an unknown number. That was our mistake, not the tool's: making the duplicate removed criterion 4, which a case still named. The unbroken bundle and the one with one case's number removed give the same counts: 12 criteria, 1 test design and 12 cases. Only the numbers show the difference. The last row confirms that the check reads names, not behavior.

We also asked an LLM agent to write the expected results for requirements of 4 and 12 numbered criteria, 10 runs each. In all 20 designs the tool found no gap, no unknown number and no crowded case. An independent count of the cited numbers agreed with the tool in 20 of 20. So this did not show how many gaps the check finds in designs that agents write: there were none to find.

## How we know

This is `measured`, in the tests above on a bundle we built. The argument behind it is that a count of criteria and a count of test designs cannot say which criterion is unchecked. Our own bundles and the tool's own requirements contain no numbered criteria. We have no record of a finding being raised in real work, so we cannot say how many gaps it finds there or how people react to it.
