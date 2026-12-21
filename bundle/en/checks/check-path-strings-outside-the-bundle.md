---
type: Practice
title: "OKF path strings: check the path strings outside the bundle, not only the links in the pages"
description: "How to catch broken OKF page references that are plain-text paths in scripts, rules and settings, not links. When we renamed 40 pages on a copy, 59 of 112 broken references were such strings, which a check of links alone does not see. Our checker tests them against the files git tracks."
tags: [checks, links, paths]
x-okfbp-nav-title: "Check path strings outside the bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF path strings: check the path strings outside the bundle, not only the links in the pages

A page is pointed at by more than the Markdown links in other pages. Scripts, agent rules, settings files and instruction files name pages by their path in plain text. A check that reads only relative links in the bundle will not see any of these. Add a second check that finds the path strings outside the bundle and tests where they point.

This page is measured. We renamed pages on a copy of our repository and counted which broken references a check of links alone would see, and we replayed the path check on past snapshots.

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

## What we measured

**Renaming pages on a copy.** We took a throwaway copy of the repository, picked 40 of the about 620 hand-written pages at random and renamed them all at once. Then we ran our checker three times and got the same findings each time. Before the renames it reported nothing.

| Where the broken reference was | Count | Seen by a check of links alone |
|---|---|---|
| A relative link in a page | 52 | yes |
| A path string in a file outside the bundle: a rule, a hook, a setting, a script | 35 | no |
| A path string in a page's text, not written as a link | 24 | no |
| A relative path in a `superseded_by` value | 1 | depends on the check |

So 59 of the 112 broken references, 53%, were path strings. Every renamed page had at least one broken link, because each is listed in an index. But 16 of the 40 pages, 40%, were also named as plain text somewhere, from 1 to 15 times each. For those pages, a check of links alone would have reported some of the breaks and passed over the rest.

**Replaying the path check on the past.** We copied the path check's matching rules into a short script, confirmed that it gives the same findings as the checker on one snapshot, and ran it on nine weekly snapshots from before the check existed. Every snapshot had between 4 and 12 broken path strings. After the check went in, the count fell to 0 within two days and stayed there. The 14 distinct broken strings were of three kinds:

- 6 named files that never existed in this repository: sentences about another repository's files, and example paths.
- 7 named one page that did not exist yet. Seven files pointed at it for about four weeks before it was written.
- 1 was a script that kept naming a page for about two weeks after the page was deleted.

None of the 14 was a link, so a check of links alone would have reported none of them.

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

This is `measured`, in one repository. We renamed 40 randomly chosen pages, about one in sixteen of the hand-written pages, on a throwaway copy and ran the checker three times. 59 of the 112 broken references, 53%, were path strings that a check of links alone would not see. We also replayed the path check, as a script that matched the checker on one snapshot, over nine weekly snapshots from before the check existed. Each held 4 to 12 broken path strings.

The share depends on how your pages are referred to. In our repository, rules and instruction files name pages by path often, and two entry-point pages each had more than ten such mentions. A repository whose scripts never name a page will see fewer. Our checker also skips some places on purpose, such as test fixtures and decision records. In the whole repository, about 350 tracked files name one of the 40 old paths, mostly in other bundles that this check does not read. That number counts mentions in places outside the check's scope, not breaks.

The first run of the check found 6 places, and we read the diff of the fixes: each was a one-line rewording. The replay shows that a real break existed at the same time, the script that still named a deleted page, and that it was fixed two days later. We have not timed the check, and we have not counted how often a broken path string misled a reader or an agent.
