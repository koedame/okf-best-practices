---
type: Pitfall
title: "OKF lint performance: slowness came from recomputation, not from reading files"
description: "Why an OKF lint run is slow: in a bundle of about 1,300 documents, reading every file took about 1% of a slow lint run; the rest was results recomputed on every call. Cache results and narrow the scan before you move the bundle into a database or rewrite the tool."
tags: [scale, performance, tooling]
x-okfbp-nav-title: "Recomputation, not reading"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF lint performance: slowness came from recomputation, not from reading files

When a tool over a large bundle gets slow, it is tempting to blame the files: thousands of small Markdown files must be slow to read, so pack them into a database. We measured, and reading was about 1% of the wait. The time went into computing the same results again on every call.

The numbers come from one bundle, on one 16-core machine that was busy with other work at the time. Treat them as ratios, not as benchmarks.

## What happened

Our traceability tool works over a bundle of about 1,300 documents, about 14 MB of Markdown. Its lint command took between 2.5 and 5.3 seconds, varying with the load from other jobs on the machine. Showing a single document took 2.6 seconds. Agents call these commands many times while they work, so the seconds added up.

## What we measured

We timed the parts before choosing a fix.

![Reading every file was about 1% of a lint run; the rest was computation.](recomputation-not-reading.svg)

| What | Time |
|---|---|
| Read all documents from files | 37 ms (146 ms with a cold page cache) |
| Read all documents from a single-file database | 23 ms (42 ms with a cold page cache) |
| One lint run | 2.5 to 5.3 seconds |

Moving the documents into a database would have saved about 14 ms of a run that took seconds.

## What we tried, and what we rejected

| Option | What we measured | Decision |
|---|---|---|
| Pack the bundle into a single-file database | Reading: 37 ms from files, 23 ms from the database | Rejected. Reading is about 1% of the wait, and a database as the source loses line-by-line diff, merge and grep. |
| Keep a resident process with everything in memory | Lint: 5.3 s, then 4.3 s with documents held, 2.9 s with everything held | Rejected. About the same gain as caching results, plus a process to manage and stale state to throw away. |
| Rewrite in a compiled language | The scan alone: 724 ms to 4 ms. The whole run was not measured | Rejected for now. Narrowing the scan in the existing code took it from 817 ms to 72 ms, without a second codebase. |
| Split the work across processes | Not measured | Rejected. The machine already had more than 15 of 16 cores busy with other jobs. |
| Turn off garbage collection | Lint: 5.3 s to 5.1 s | Rejected. Within run-to-run variation. |

What we adopted:

1. **Stop recomputing on every call.** Keep the results of the expensive steps, and reuse them while their inputs have not changed.
2. **Narrow the scan.** Look only at lines that could match, not at every line of every document.
3. **Do not re-check an unchanged state.** The check at the end of an agent's turn skips work when nothing changed since the last check.
4. **Make the separate shape checker lighter.** See [make the checker fast](../checks/make-the-checker-fast.md).

The Markdown files stay the source. Any cache or index we add is disposable: delete it and the tool rebuilds it.

## A trap in checking that a faster version is still correct

When we narrowed the scan, we first rewrote a pattern's `\d` as `[0-9]`. In most regex engines with Unicode enabled, `\d` also matches digits from other scripts, such as full-width digits. Our real files gave the same results either way, so a test on real files would have passed. We compared the old and new versions on 200,000 random inputs instead; they disagreed on about 900. We kept the original pattern as the reference and made the faster version agree with it.

## What it costs, and when to think again

Caching results costs code that must know when a result is stale. Keying caches by content, not by time or file name, kept that simple for us: if the input text is the same, the result is the same.

We wrote down when to reconsider the rejected options, so nobody proposes them again without new facts:

- the bundle passes about 10,000 documents, or
- a lint run still takes more than 3 seconds with results cached.

Even then, the plan is to keep Markdown as the source and add a database only as an index that can be thrown away.

## A later measurement on the same bundle

Later, with the bundle at about 1,400 documents, we timed the tool again: lint took 12.0 to 12.9 seconds in three runs, and the status command 13.1 seconds in two. The machine was busy at the time, with a load average between 7 and 24 on 16 cores. We have not looked for the cause, so these numbers neither confirm nor overturn the finding above. They are past the line we wrote down for reconsidering, a lint run over 3 seconds with results cached, so the question is open again for this bundle.

## How we know

Measured once, on one bundle of about 1,300 documents, on a 16-core machine under load from other jobs. Run times varied between 2.5 and 5.3 seconds for the same command, so small differences are noise. The correctness comparison used 200,000 random inputs. The later timing is five runs on the same bundle at about 1,400 documents, on the same kind of busy machine, with no profiling. Profile your own tool before you choose a fix; the cause may be different.
