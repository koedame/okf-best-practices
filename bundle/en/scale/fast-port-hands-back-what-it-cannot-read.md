---
type: Practice
title: "OKF checker port: a fast reimplementation should hand back any input it is unsure about"
description: "How a fast port of an OKF checker stays correct: our Rust port of two commands handles only inputs it can read the same way as the Python original and returns the rest without printing anything. On our own bundle of about 660 documents one command took 0.07 seconds instead of 0.16 to 0.45, and 2 of our 20 bundles had inputs that went back to Python."
tags: [scale, performance, tools]
x-okfbp-nav-title: "A fast port hands back unreadable input"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF checker port: a fast reimplementation should hand back any input it is unsure about

When you rewrite a slow command in a faster language, the new version will meet inputs the old one handled by accident: odd YAML, duplicate keys, a value that two YAML versions read as different types. Make the new version process only inputs it can read the same way, and return everything else to the old version with no output.

## What happened

We added a Rust implementation of two commands of our checker: one that exports an index of the bundle, and one that lists the documents a change affects. The slow version is Python. The entry point stays in Python, and the Rust program sits behind it.

The old code accepted some inputs for reasons nobody had written down. Among our 20 bundles, 2 contained such inputs: a settings file with a repeated key, and a `description` that YAML 1.1 reads as a different type than later versions do. A port that guesses on these would give a different answer from the original.

## What we did

The entry point calls the Rust program first. Python takes over, and gives its own output, in any of these cases:

- the Rust executable is missing, or is a different version;
- it fails;
- a switch in the environment turns it off, which we use to tell which side caused a difference;
- it exits with a dedicated code (75) meaning "I cannot read this input the same way".

The entry point prints the Rust output only when the exit code is 0.

```python
result = run_rust(args)              # None if the binary is missing or the version differs
if result and result.code == 0:
    print(result.stdout)             # printed only on success
else:
    run_python(args)                 # same output, slower
```

Before switching, we compared old and new output byte for byte for every document ID in the bundle we tested.

## What it was worth

We timed the index export on our own bundle, about 660 documents. Python took 0.45, 0.18 and 0.16 seconds on three runs. We read the first as a cold cache. The Rust program took 0.067, 0.066 and 0.066 seconds. Both printed 91 bytes; in this recount we did not compare them byte for byte. Our earlier record has the other command dropping from 0.34 to 0.09 seconds.

We also moved part of the lint checks to Rust in the same way. The change log records no speedup there: CPU time went from 2.52 to 2.66 seconds. A fast port only helps where the time was going.

## What it costs, and when not to do it

- **You keep two implementations.** The old one cannot be deleted while any input can still go back to it.
- **"Cannot read" must be conservative.** The port must say so whenever it is not sure. A port that is confident and wrong is worse than a slow one.
- **The gain depends on the bundle.** We timed one command on one bundle. For a tool that runs rarely, the extra implementation is not worth 0.1 seconds.

For the work before a rewrite, see [A checker runs far more often than you think, so make it fast](../checks/make-the-checker-fast.md).

## How we know

The timings are our own, taken three times on one bundle and one machine, so treat them as rough. The count of 2 bundles out of 20 comes from our decision record for the port. The earlier timings for the second command were not repeated. Your inputs will differ, and so will the share that comes back.
