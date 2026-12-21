---
type: Pitfall
title: "OKF test coverage: a passing test can leave the property it is meant to protect untouched"
description: "Why a passing test in an OKF project may not protect the property you care about: over 600 automated tests passed while labels in a rendered image were unreadable, because the tests checked that elements existed. When we broke 8 visible properties one at a time, about 1,200 tests still passed for 6 of them. Measure the property itself, and break the fix once to see that a test fails."
tags: [checks, visual-properties, test-quality]
x-okfbp-nav-title: "A passing test may miss the property"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF test coverage: a passing test can leave the property it is meant to protect untouched

When the expected result is something a person sees, such as "readable" or "does not overlap", a test that checks only that an element exists can pass forever and protect nothing. Measure the property itself. Then break the fix once and watch the test fail.

This happened to us twice. Later we measured it. We broke eight visible properties of the same project's drawings, one at a time, and left every element and attribute in place. For six of the eight, every one of about 1,200 tests still passed.

## What happened

**A green test run beside an unreadable image.** In a project that draws images, a requirement said that labels must be readable and that marks must not overlap. Over 600 automated tests passed. When someone opened an image, a label could not be read and a mark sat on top of an arrow's label. The tests looked at whether elements existed and at their attributes. In our traceability tool the requirement showed "has automated test results: pass", which looked like evidence. The number 600 comes from the requirement's own text, and we did not count it again.

**A fix that no test guarded.** A defect in the same project: a label in single quotes broke a curve, so later labels pointed at the wrong curve. A reviewer found it before release and the fix went in. Later we removed one branch of the fix on purpose and ran the tests. 1 of 19 tests in the relevant file failed and 18 passed. After we put the branch back, all 19 passed. We recorded this as a "killed" mutation in the bundle and linked it to the defect. If no test is tied to a defect's fix, the tool reports the defect as unguarded.

That check was done once, by hand, for one defect. The bundle recorded 25 defects at the time, and only that one has a record of the fix being reverted.

## What we did

- **The tool asks how a visual property was checked.** Suppose an expected result names a property that is seen, such as readable, overlapping or cut off, and an automated test is tied to it. Then the test design must say how it was checked: `measured` (a value such as a box position or a contrast ratio), `image` (an image comparison) or `presence` (an element exists). If the declaration is missing, or says `presence`, the tool prints an info-level finding.
- **Measure instead of looking for the element.** Compare the boxes of the two marks and assert that they do not intersect. Compute the contrast ratio of the label against its background and assert a minimum. Or compare a rendering with a reference image.
- **Break the fix once.** Remove or invert the one thing that protects the property, for example making every overlapping element transparent or setting an element's width to 0. Run the tests. If they still pass, they did not test the property.
- **Do the same for each defect you fix.** Revert the fix, check that a test fails, put the fix back and keep the result next to the defect.

A record of such a check, in a bundle, can be small:

```yaml
# defects/DEF-0006.md (an example)
x-acme-mutation:
  - name: revert fix for DEF-0006
    result: killed          # a test failed without the fix
    tests-failing: 1        # of 19 in the file
```

If you run a mutation-testing tool across the whole project instead, it gives each requirement a score of killed changes divided by killed plus survivors. Our traceability tool can report a finding where a requirement's score is below a floor declared for it. We have not run that at scale.

## What we measured

We took one commit of the project that draws images. Each change edited one line of its stylesheet. It broke something a person sees and left the elements, classes and attributes as they were. After each change we ran the unit tests (about 400) and the end-to-end tests in a browser (about 800).

| What the change broke | Tests that failed |
|---|---|
| The lit line disappears | none |
| A label takes the colour of its box | none |
| The outline behind a note's text is removed | none |
| The arrowhead disappears | none |
| A progress fill takes the background colour | none |
| The current step's label takes the colour of its button | 1 |
| A badge's text takes the colour of the badge | none |
| The outline of a lit part disappears | 2 |

With no change, every test passed. The three tests that failed all compute a contrast and assert that the text or line can be read. None of the tests that look for elements failed. The third change is weak, because the text stays visible where no line crosses it. Without it, five of seven changes still passed. We ran the browser tests in one browser and one version of the diagram library, and picked the eight changes by hand.

## What it costs, and when not to do it

- **Measuring takes work.** A box-position test needs a real rendering and a way to read it. Do it for the properties a person will actually notice, not for each element.
- **Reverting a fix by hand does not scale.** It is one run per defect. We did it for one defect out of 25.
- **We make no claim about mutation scores.** We do not say that a high score means few defects, and we have no figure for what score is enough.

## How we know

This is `measured`, for one project at one commit. Six of eight changes that broke a visible property passed every test. The two that failed were caught by tests that measure contrast. The two cases above are written up in the bundle's own records, in a requirement and in a defect. We have not counted how many of our other tests check only presence, and we have no mutation score for the project as a whole. Eight hand-picked changes in one project do not say how common this is elsewhere.
