# Scale

What happened as our bundles grew to about 3,000 files: where the time went, what we measured before fixing it, and what kept the work manageable.

* [What changed at about 3,000 files](at-three-thousand-files.md) - At about 3,000 Markdown files across many bundles, the format still held, but three things grew with size - checker run time, index length, and breakage in the tools around the bundle. One bundle per directory and a single walk over all of them kept it manageable.
* [Slowness came from recomputation, not from reading files](recomputation-not-reading.md) - In a bundle of about 1,300 documents, reading every file took about 1% of a slow lint run; the rest was results recomputed on every call. Cache results and narrow the scan before you move the bundle into a database or rewrite the tool.
* [Create documents in bulk without reloading the bundle each time](bulk-creation.md) - Creating about 1,900 documents took about an hour because the tool reloaded and reparsed the whole bundle after each one. Adding each new file to what was already loaded, and not reparsing unchanged text, brought it to 20 seconds.
* [A fast reimplementation should hand back any input it is unsure about](fast-port-hands-back-what-it-cannot-read.md) - Our Rust port of two commands handles only inputs it can read the same way as the Python original and returns the rest without printing anything. On our own bundle of about 660 documents one command took 0.07 seconds instead of 0.16 to 0.45, and 2 of our 20 bundles had inputs that went back to Python.
