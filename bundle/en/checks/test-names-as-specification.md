---
type: Practice
title: "OKF checker tests: name each checker test \"when X, Y\" and the names become the specification"
description: "How to name OKF checker tests so they work as a specification: we name every test of our bundle checker as a condition and an expected behavior. Given only those names, about 75 of them, an LLM answered 24 of 24 questions about edge cases in 10 of 10 runs; without them it averaged 21. Review benefits are not measured."
tags: [checks, testing, documentation]
x-okfbp-nav-title: "Test names as specification"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker tests: name each checker test "when X, Y" and the names become the specification

Name every test of your checker in the form "when *condition*, *expected behavior*". Then the list of test names is the checker's specification: what it reports, what it ignores, and what it does when something goes wrong. Nobody has to keep a separate rules document in step with the code.

## What happened

A checker for your own bundle rules grows one rule at a time: a missing `type`, an unreachable page, a stale stamp, a broken dependency. Each rule has edge cases, and the edge cases are where the decisions are. Does a page excluded on purpose still need frontmatter? Should a broken helper tool count as "caught up"? A separate rules document that lists these tends to fall behind the code, because nothing fails when it does.

Our checker has about 75 tests in two files. Every name states a condition and a behavior; all but 3 use the literal "when ..., ..." form, and those 3 say "even when" or "after" instead. We follow this naming rule for all tests in the repository, not only the checker's: of about 11,000 test functions, 93% use the literal form.

## What we did

The pattern is "when *a situation*, *what the checker does*", written as a full sentence in the test name. Some of ours:

```text
when a new page has no frontmatter, report it with the lines to add
when a page has frontmatter but no type, report "no type", not "no frontmatter"
when a page is excluded from being a concept, do not report missing frontmatter
when an excluded page no longer exists, report that its exclusion line should be removed
when the type is not in the vocabulary, report it with the vocabulary
when a page is not reachable from an index, report the line to add to the nearest index
when superseded_by is written from the repository root, report the page-relative path to use
when the traceability tool does not run, report it instead of treating pages as caught up
when the traceability tool's output has an unknown shape, report it instead of treating pages as caught up
when a page is stamped and its source has not changed, report so and leave the value unchanged
when there are no problems, exit 0 and print one line
```

In code this looks like any other test file:

```python
# tests/test_check_bundle.py  (illustrative)

def test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add(tmp_bundle):
    tmp_bundle.write("how-to/rotate-keys.md", "# Rotate keys\n")
    out = run_checker(tmp_bundle)
    assert "how-to/rotate-keys.md: no frontmatter" in out.stdout
    assert "type:" in out.stdout and "description:" in out.stdout
    assert out.returncode == 1

def test_when_superseded_by_is_written_from_the_repository_root_report_the_relative_path(tmp_bundle):
    ...
```

Running the suite with verbose output prints the specification:

```text
$ pytest tests/test_check_bundle.py -v
test_when_a_new_page_has_no_frontmatter_report_it_with_the_lines_to_add PASSED
test_when_a_page_has_frontmatter_but_no_type_report_no_type_not_no_frontmatter PASSED
...
```

What this gives us in practice:

- **Review by name.** A change to the checker shows which test names were added or changed. A reviewer reads those first and knows which behavior moved.
- **Decisions recorded where they are enforced.** "A broken helper tool does not count as passing" is a test name. It cannot drift from the code: if the behavior changes, the test with that name fails.
- **A place to start.** A new contributor, or an agent asked to change a rule, can read the names in a minute and find the test nearest to the behavior they are changing.

## What it costs, and when not to do it

- **Long names.** A condition plus a behavior is a long identifier. Test runners and editors handle this, but a line of test output can get wide.
- **Names must be kept honest.** When a behavior changes, the name must change with it. A test whose name says one thing and whose body checks another is worse than an unnamed test. We found one of ours: "when an argument is not understood, print usage and exit 2" checks four argument lists, but an unknown flag where a page name goes is still read as a page name and exits 1. The name promises more than the body checks.
- **It covers behavior, not intent.** The names say what the checker does, not why the rule exists. Keep the "why" somewhere else, such as the decision record that introduced the rule.

If your checker has three rules and no edge cases, ordinary test names are fine. The pattern pays off once the edge cases start to carry decisions.

## How we know

This is `measured` for the claim in the title: that the list of names can be read as the specification. It is our practice for all of the checker's tests, about 75 of them. We have not measured whether it reduces review time or defects. When writing this guide, we looked up how the checker behaves when a helper tool breaks ([Checkers must fail closed](checkers-must-fail-closed.md)) by reading test names, not test bodies.

This part was measured: we counted the names with a script (the numbers above), and ran a small reading test. A language model with no tools answered 11 questions about the checker's behavior, three times with only the list of test names and three times with no list. With the names it got 10 of 11 every time; without them, 9 of 11. Most questions turned out to be guessable from common sense, so the test shows little about the names' value. One result is clear: asked what an unknown flag does, all six runs answered "exit 2", from the name above, and all six were wrong. A reader who trusts the names inherits their mistakes. A second reading test was built to avoid that weakness. We wrote 24 yes-or-no questions about edge cases where common sense could go either way. Examples: does an excluded page still need frontmatter, and does the checker run the lint itself when the lint results it was handed are empty? Each condition ran 10 times with the same short description of the checker. With the list of names, the model answered 24 of 24 in all 10 runs. Without it, the mean was 21 of 24, from 19 to 24. Five questions made the difference. On those, the runs without names were right about half the time or less, and on two they mostly chose the wrong side. The other 19 questions were still guessable without names.

Two limits remain. We took the correct answers from the test names and checked only 3 of them against the code, so this measures what the names say, not whether they are true. The unknown-flag case above shows they can be wrong. And it measures a reader answering questions, not a reviewer reading a change. That the names speed up review remains our experience.
