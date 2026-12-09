---
type: Practice
title: Check the path strings outside the bundle, not only the links in the pages
description: Scripts, rules and settings point at pages by writing their path as plain text. Our checker also looks for those strings, tests them against the files git tracks, and avoids false alarms by writing other repositories' files in a different form. We did not time it.
tags: [checks, links, paths]
x-okfbp-nav-title: "Check path strings outside the bundle"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Check the path strings outside the bundle, not only the links in the pages

A page is pointed at by more than the Markdown links in other pages. Scripts, agent rules, settings files and instruction files name pages by their path in plain text. A check that reads only relative links in the bundle will not see any of these. Add a second check that finds the path strings outside the bundle and tests where they point.

## What happened

We added two tests to our checker in one change. The first tests where the relative `.md` links in the pages of hand-written bundles point. The second tests every string that has the form of a page path, found in the bundle's surroundings: settings, scripts, rules and instruction files.

The second test works like this:

- **Find the strings with a pattern built from the bundles' own directories.** The pattern is the path prefix of each bundle, followed by a path that ends in `.md`.
- **Read only what refers to this checkout.** A string counts if its prefix is empty, an absolute path to the checkout, the checkout's own name or `./`, and if it does not run through a directory that holds a clone of another repository.
- **Test it against the files that git tracks, not against the disk.** A page that exists only in an ignored clone, or only in a working file, does not count.
- **Skip templates.** A string with `*`, `<` or `{` is a placeholder, not a path.
- **Put each exemption in a table with a reason.** The table skips whole source files, such as the test fixtures that contain made-up paths, and some target names, such as placeholder numbers. An entry with an empty reason fails when the settings load.
- **Print the line to fix.** The message names the file, the path and "not found as a tracked file".

```text
error broken-path-string
  scripts/report.sh: docs/guides/restore.md is not found as a tracked file
  settings/jobs.json: docs/rules/naming.md is not found as a tracked file
```

(Made-up output; the form is the same as ours.)

## What we did about false alarms

The first run found 6 places. We fixed them in one commit, and reading the diff shows what they were. Each fix was a one-line rewording. Some changed a sentence that named a file in a different repository, which the pattern read as a path in this one. The others replaced an example path that looked real with a placeholder. We found no change in that diff that repaired a pointer to a page that did not exist, though we did not check how the commit message counted "real" findings.

That shaped our rule: a sentence that names a file in another repository does not start with the bundle's prefix. It uses the repository's name in the sentence, or the path under the directory where its clone sits. Writing it that way avoids the false alarm and does not need an entry in the exemption table.

When you rename a file, the check now lists the strings to change, and you change them in the same commit.

## What it cost, and when not to do this

- **A rule about how to write paths.** Authors of scripts and rules have to follow the convention for other repositories' files, or they add exemptions.
- **An exemption table to keep.** Each entry needs a reason, and an entry whose subject has gone should be reported. See [Keep Markdown that cannot take frontmatter in an exclusion table with reasons](../adopt/exclusions-need-reasons.md).
- **It finds only paths written out in full.** A path assembled from pieces in code does not match the pattern, so it passes.
- **If nothing outside the bundle names your pages, there is nothing to find.** [Keep file names and locations when you migrate](../adopt/keep-paths-stable.md) describes how to count what points at your pages.

## How we know

Experienced. The check was added in one commit and found 6 places on its first run. We read the diff of the fixes and found rewordings. We did not run the check again while writing this page, so we have no timing for it and no later count of findings. The rest comes from reading the code, the settings and the rule that describes the convention.
