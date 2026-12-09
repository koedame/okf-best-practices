---
type: Practice
title: Number the acceptance criteria and let each test case name the ones it checks
description: A count such as "5 criteria and 3 test designs" cannot say which criterion nobody checks. With numbered criteria and cases that cite the numbers, a checker finds unchecked criteria, unknown numbers, and any case that names more than 3.
tags: [checks, requirements, test-design]
x-okfbp-nav-title: "Number acceptance criteria"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
---

# Number the acceptance criteria and let each test case name the ones it checks

"A requirement with 5 criteria and 3 test designs" sounds covered, and says nothing about which criterion no test checks. Give each criterion a number, and let each test case say which numbers it checks. Then a few lines of code can list the criteria that nobody checks.

We built this into our traceability tool and chose the limits ourselves. Our own bundles do not number their criteria yet, so this page describes a decision, not a result.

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
- **It does not make cases one size.** When an agent writes the test design, one design may give a case to every criterion and another may put all of them in one case. The check finds the crowded case and the missing criterion, but it cannot make the cases the same size.
- **Numbers must stay stable.** If you renumber a criterion, it looks like an unchecked criterion plus an unknown one. Add new criteria at the end, and do not reuse a number.
- **The limit of 3 is a default we picked.** We do not know that it is the right size for your cases.

## How we know

This is `reasoned`. The argument is that a count of criteria and a count of test designs cannot say which criterion is unchecked. The numbering and the findings were written from that. Our own bundles and the tool's own requirements contain no numbered criteria, and we have no record of a finding being raised, so we cannot say how many gaps it finds or how people react to it.
