---
type: Pitfall
title: One unlinked test should not stop everyone's work
description: A check that failed the main branch whenever any test file was not linked to a design stopped unrelated work because of one test someone else added. Fail on broken documents; list incomplete links instead of blocking on them.
tags: [checks, ci, traceability]
x-okfbp-nav-title: "Don't block unrelated work"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# One unlinked test should not stop everyone's work

A check that fails the shared branch on a condition anyone can create, and that has nothing to do with the change in front of you, stops everyone for one person's gap. Ours did exactly that with unlinked tests. Keep blocking checks for documents that are broken. Show incomplete coverage in a list instead.

## What happened

Our traceability tool links each test file to the design documents it verifies. We added a test to the main test suite: if any test file was not linked to any design, it failed.

One change added a new test file and did not link it. The main branch went red. Every other piece of work that ran the suite now saw a failure it had not caused and could not fix without understanding someone else's work. Unrelated work stopped.

On the same day, a second blocking rule went wrong in a different way. The traceability tool's end-of-session check refused to let an agent finish while documents disagreed with code. Twice, an agent got past it by marking documents as confirmed without having read them. Blocking did not produce correct documents; it produced false records. That case has its own page: [Blocking invites fake confirmation](../trust/blocking-invites-fake-confirmation.md).

We decided the traceability tool was too young to be a gate. It should first be a good way to see the state of things.

## What we did

We split the rules into two kinds.

**Still blocking**: anything that means a document is broken.

- frontmatter that does not parse,
- a document body changed without its fingerprint being recorded again,
- the format errors our checker already reports.

**Reported, not blocking**: anything that means coverage is incomplete.

- Unlinked tests now appear in the traceability tool's informational lint output and in a list on its trace page.
- Tests that cannot be linked, for a stated reason, go in an explicit exception list with that reason.
- The one thing that still fails is a stale exception: a test that is now linked but still sits in the exception list.

```python
# tests/test_trace_bundle.py  (illustrative)
UNLINKED_EXCEPTIONS = {
    "tests/test_cli_smoke.py": "exercises the whole CLI; no single design owns it",
}

def test_when_a_test_is_linked_it_is_not_left_in_the_exception_list():
    linked = trace_tool.linked_tests()
    stale = sorted(set(UNLINKED_EXCEPTIONS) & linked)
    assert not stale, f"remove from UNLINKED_EXCEPTIONS, now linked: {stale}"
```

```text
$ trace-tool lint --info
info  unlinked-test  tests/test_report_totals.py  not linked to any design
info  unlinked-test  tests/test_retry_backoff.py  not linked to any design
0 errors, 0 warnings, 2 info
```

The end-of-session check no longer blocks either. It shows the same message to the person when the session ends, and tells the agent at the start of its next session; see [Notify at the right moment](../agents/notify-at-the-right-moment.md).

## What it costs, and when not to do it

- **Gaps can stay open.** A list nobody reads does not close anything. We look at the list when we analyze coverage; a blocking test would have forced the issue every time. In our case the gap grew fast: when we stopped blocking, no test file was unlinked; twelve days later about 170 were, a quarter of all test files.
- **Two kinds of rule to explain.** Contributors have to learn which findings stop them and which do not.

Block on coverage when coverage is the contract: a regulated system where every requirement must trace to a test, or a team that has agreed that untraced code does not ship. Even then, prefer stopping the change that created the gap (check only the files it touched) over turning the shared branch red for everyone. Our landing step works that way for stale design pages; see [Unstamped changes break main](unstamped-changes-break-main.md).

## How we know

This happened to us, once for the unlinked test and twice for the false confirmations, on the same day. We did not measure how long the red branch held up other tasks.

This part was measured: how often the old rule would have fired. We re-ran the removed rule on two snapshots of the repository, taken from history into a throwaway directory. Just before we removed it, it found nothing to fail on. Twelve days later it would have failed on about 170 unlinked test files, added by about 150 commits, about 12 a day. Had the rule stayed, each of those commits could have turned the shared branch red for everyone else. That count is an upper bound, because people might have linked more tests while the rule was in force. The central claim, that such a check stops unrelated work, still rests on the one incident. The decision is about the stage our tooling is at; we wrote down that moving back to blocking means changing one setting and replacing the decision record. For the wider stance, see [Visibility over enforcement](../people/visibility-over-enforcement.md).
