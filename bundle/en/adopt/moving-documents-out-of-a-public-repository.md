---
type: Practice
title: "OKF source fields: after moving documents out of a public repository in two stages, 143 of 165 and 641 of 806 source fields still pointed at deleted files, and no check reported them"
description: "What happens to source fields when you move documents from a public repository into a private OKF bundle. In two projects, 143 of 165 and 641 of 806 source fields still named deleted files, and the traceability tool's checker reported none. The move went in two stages, copy as mirrors and switch after the deletion; we did not compare it with a one-stage move."
tags: [adoption, migration, public-repositories]
x-okfbp-nav-title: "Moving documents out of a public repo"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF source fields: after moving documents out of a public repository in two stages, 143 of 165 and 641 of 806 source fields still pointed at deleted files, and no check reported them

When internal documents must leave a public code repository for a private bundle, do it in two stages. First copy them in as mirrors of the public files. Then switch each copy to being the source of truth, but only after the public file is gone and you have confirmed it did not change in between. The move itself can be done within hours. What remains afterwards is a set of references that still point at the old place, and most checks do not report them.

The title is measured: we counted the leftover source fields in both projects and ran the checker over them. The two stages are our experience. We did not run a one-stage move to compare, so we cannot say how much the second stage saved.

## What happened

Two projects among about 20 project bundles we looked at decided that their public code repositories would hold only what users of the code need. Requirements, decision records, development rules, operating procedures and design documents would live in a private bundle.

- **One project** copied about 100 decision records and 30 development rules, and later about 140 documents in all became the bundle's own.
- **The largest bundle** (about 1,400 documents today) took in about 1,000 documents from two code repositories in one night.

In both, the public repository deleted the documents on the same day as the import. For a while each document existed twice, and it was not settled which copy was in charge.

## What we did

**Stage 1: copy as mirrors.** Every imported document recorded that it was a copy and named the public file it came from, with a hash of what was copied. While a document is a mirror, the public file is still the source of truth, and the traceability tool reports when the public file changes.

```yaml
---
type: Decision
title: Retry outbound mail with backoff
description: Outbound mail is retried with growing delays so a provider outage does not lose messages.
x-acme-origin: mirrored
x-acme-source: https://git.example.com/acme/app/blob/main/docs/decisions/0042-retry-mail.md
x-acme-source-hash: "sha256:3f9a1c0e7b2d4a65"
---
```

**Stage 2: switch after the deletion, not before.** When the change that deleted the public documents was merged, the larger project checked, against the parent of that change, that no commit had touched each source file between the import and the deletion. Only then did it switch the copies to `x-acme-origin: authored` and drop the source path. The switch changed frontmatter only.

| | Smaller project | Largest bundle |
|---|---|---|
| Copy and original side by side | 1 hour 23 minutes | about 6 minutes until the public deletion |
| Switch to source of truth | 13 minutes after the deletion, about 140 documents | three rounds: 64 documents after 48 minutes, 576 after 1 hour 42 minutes, the last 2 when the move was closed about 3.5 hours after the import |

In the smaller project, the switch made 136 "source changed" warnings disappear, because their sources no longer existed, and the release verdict was the same before and after.

**What stays public is watched, not copied.** User-facing documents such as the README and the privacy notes stayed in the public repository. Each got a small external-reference document in the bundle that reports when the public file changes: 5 places in the smaller project, 7 in the larger. These still work. The larger bundle has 3 such warnings open today, and the smaller project re-read the changed files twice in the first week.

## What still points back

**Source fields that point at deleted files.** In the smaller project, 143 of 165 source fields still name files that the public repository deleted, and the checker reports none of them. We counted them twice, about a week apart, and got the same numbers. They were kept on purpose: removing the recorded hashes would ask for a recheck on about 310 links. In the largest bundle, about 640 source fields point at deleted files. These fields no longer watch anything.

**Code that no longer names its documents.** Before deleting, the larger project listed every line in the code that mentioned a document ID or path, about 3,300 lines, and then removed them all. Today a search of the code finds 0 mentions. The only connection left is through tests: about 400 test designs point at about 2,350 tests. A code change raises nothing on the document side, and about 47 of 155 test files are tied to no test design.

**IDs that look like the old ones.** Both projects gave their decision records a new prefix in the bundle, so that the check for source files naming private documents would not fire on every old mention. A new project that keeps its bundle private and its code public did the same from the start and keeps that check on. Details are on [While the originals stay, point to records cited by number instead of copying them](dont-copy-what-is-already-cited.md).

**Hashes and numbers from a rewritten history.** Two projects published their repository with freshly rewritten history. Records in their private bundles still name commits and pull request numbers from the old history. In one, the starting commit of a recorded audit range is no longer an ancestor of the current branch, so the next audit cannot start from it. In the other, a history note has 33 lines with commit hashes, and only a sentence at the top says which archived repository each belongs to.

**Passages removed for legal reasons.** One project removed third-party product names from about 100 public pages and kept the original passages in its private bundle. The only link between the public text and the private record is one commit hash in the record's prose.

**Checks in the public repository that lost their subject.** After the move, a test in the public repository that checked install commands in the developer documents found 0 documents and passed. It was found from the bundle side. See [Zero subjects is not a pass](../checks/zero-subjects-is-not-a-pass.md).

**Relative links in bodies.** About 840 links in the larger bundle pointed at the old repository layout and were fixed five days later; see [Migrate one directory at a time](migrate-one-directory-at-a-time.md).

## What it cost, and when not to do this

- **A mapping step you have to write.** Both moves needed a script that records old paths and, in the larger one, every code mention before it was removed.
- **Lost navigation from code.** With every mention removed, a reader of the code cannot find the document behind a decision. Only test links remain.
- **Cleanup that no check asks for.** Dangling source fields, hashes from an old history and empty public tests all pass the checks.

If your documents may stay public, keep them where they are and avoid all of this. If you move them, keep the side-by-side window short and switch per document only after its original is confirmed unchanged. When you plan to rewrite a repository's history, record which repository a hash belongs to next to the hash, or do not record the hash.

## How we know

Measured, for the claim in the title. We read the source fields from the frontmatter of both bundles and checked each recorded path against the latest commit of its public repository. In the smaller project, 165 entries sit in 156 documents; 143 point into the public repository and none of those files exist any more, and the other 22 point elsewhere. In the largest bundle, 641 of 806 entries point at deleted files. We ran the traceability tool's checker, with every informational finding shown, on copies of both bundles. It raised findings of other kinds, such as unlinked text references and tests not yet confirmed, but none about these source fields. We counted twice, about a week apart, with the same result. Other bundles and other checkers may behave differently.

The rest of the page is experience. The timings come from the commit history of the bundles and of the public repositories. The counts of dangling source fields, warnings and untied test files come from the checker's output and from reading the bundles' frontmatter, at one point about a week after the moves. The figure of about 310 links is the estimate written in the smaller project's rules, which we did not recompute. The code mentions come from the list the import script wrote and a search of the current code. We did not measure how often anyone needed to go from code to a document after the mentions were removed.

The two-stage procedure stays experience: we counted what is left over, but we did not run a one-stage move to compare against the two stages.
