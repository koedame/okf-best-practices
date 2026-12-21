---
type: Practice
title: "OKF physical test: record who set up, ran and judged each test on a physical device"
description: "How to record who judged a test on a physical device in OKF. On a project with a physical device, an agent judged all 12 test results, including the 2 where a person did the physical work, so 0 of 15 requirements were checked end to end by a person. Record set-up, operation and judgment separately, keep failed runs next to the runs that replaced them, and write untried items as skipped."
tags: [trust, testing, hardware, agents]
x-okfbp-nav-title: "Who judged a physical test"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF physical test: record who set up, ran and judged each test on a physical device

A test against real hardware has more than one actor. Someone sets up the device, someone runs the steps, and someone decides whether the result passes. Record each of the three. When we did, it showed that a person had done physical work in some tests and judged none of them.

## What happened

One project bundle covers a small physical device that is controlled over a local network. Its tests on the real device are kept as run records in the bundle: 6 runs with 12 results, of which 10 passed, 1 was skipped and 1 failed.

Each result records who prepared and operated the test and who judged it:

| | Agent | Person |
|---|---|---|
| Set up and operated | 10 | 2 |
| Judged pass or fail | 12 | 0 |

In the 2 results where a person did the work, such as plugging the device in and cycling its power, an agent still decided the outcome. The bundle's checker lists 10 of the 12 results as judged by an agent only, at information level (we did not check why the other 2 are not on its list), and the status screen counts none of them as a person's check. So the release verdict was "cannot release", with 15 of 15 requirements unverified, and the tool's health report said 0 requirements were verified end to end.

**A failed run was kept.** One version tried to make the device easier to find on the network. The before-and-after comparison on the real device showed name lookups failing no less often than before. That run was recorded as a fail. The cause was found and written down, the change was taken out, and the pass criteria were rewritten as what the device promises. The next version's run passed, with lookups failing once in 31 tries, and was recorded next to the failed one. The failed record was not deleted.

**An untried item was written as skipped.** A check on the owner's own computer left some browser and network cases untried. It was first recorded as blocked, then changed to skipped. Blocked means a failing test, and the checker stops on it. Nothing had failed; those cases had not been tried. The test was not marked as passed either.

**A procedure for the real device lived outside the bundle.** In a second project, which talks to a physical measuring device over a wireless link, the steps for checking against the real device were in private notes. They were moved into the bundle as an operations guide of about 150 lines, which meant adding one document type to the bundle's configuration and updating references in 9 files. It was the only procedure for real hardware among six small bundles we counted. It has not changed since it was moved.

## What we did

A run record keeps the three roles as separate fields, with the outcome next to them:

```yaml
run: device-discovery-v2
results:
  - test: discovery-before-after
    setup:    { by: "human:alex" }    # plugged the device in, cycled its power
    operated: { by: "acme-agent" }
    judged:   { by: "acme-agent" }    # judged by an agent only
    outcome: pass
  - test: browser-cases
    setup:    { by: "acme-agent" }
    operated: { by: "acme-agent" }
    judged:   { by: "acme-agent" }
    outcome: skip
    reason: "Second browser and network cases not tried on the owner's machine"
```

- **Three fields, three answers.** A person who plugged in a cable did not judge the result. The record says so, and a checker can count results that no person judged.
- **A pass judged only by an agent is shown as that.** It is not counted as a person's check. See [When an agent rewrites a page, the human review becomes history](ai-edits-demote-human-review.md) for why the human tier stays strict.
- **Failed runs stay.** The passing run is added beside the failed one, not over it. See [When a decision is replaced, keep the old record and mark it](../people/supersede-dont-delete.md).
- **Not tried is skip, not blocked.** Use blocked only when the test is failing and should stop work.
- **The procedure for the real device goes in the bundle,** next to the requirements it checks, so the next person or agent can run it the same way.

## What it costs, and when not to do it

- Recording roles shows the gap; it does not close it. In this bundle, no requirement can be verified end to end until a person judges a result. If your release needs a person's judgment, schedule it. The record will only tell you it has not happened.
- Each result carries three more fields, and failed runs add files that a reader has to step past.
- A procedure that is never run again goes stale. We did not check whether the moved procedure still works on the device.
- If no one but an automated rig ever touches the hardware, one actor field may be enough. The split matters when people and agents share the work.

## How we know

Measured, on two small bundles. We counted the run records of the first bundle once, about a week after it was created: 6 runs, 12 results, and the actor in each role. The checker's list of agent-only results, the release verdict and the health report come from the tool's output on the same day. The kept failed run and the change from blocked to skipped come from that bundle's version history. The procedure for real hardware comes from the history of the second bundle. The code of the first project stopped changing after two days, so these counts describe a short project. Your numbers may differ.
