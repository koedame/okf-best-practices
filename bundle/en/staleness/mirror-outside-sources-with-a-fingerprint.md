---
type: Practice
title: "OKF mirrors: mirror an outside source with its fingerprint, and let the checker say when the source moved"
description: "How to mirror an outside source in an OKF bundle and detect when it changes. Three of our 25 bundles hold 22 mirrors of sources they do not control. Each mirror records the source's fingerprint when it was read, the checker compares it on every run, and a changed source shows up as a warning on the mirror, which is regenerated and never edited by hand. When we changed each source on purpose, every change was flagged."
tags: [staleness, fingerprints, external-sources, mirrors]
x-okfbp-nav-title: "Mirror outside sources"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF mirrors: mirror an outside source with its fingerprint, and let the checker say when the source moved

When a page depends on something you do not write, such as a README, a license, a terms page or a recorded API response, add a mirror of it to your bundle. A mirror is a page that names the source and records the source's fingerprint at the moment you read it. A checker compares the stored fingerprint with the source on every run. When they differ, the source is right and the mirror is stale: regenerate the mirror, never edit it, and send the pages that rely on it back for a recheck. We measured this by changing every source our mirrors watch: the checker flagged each change on the mirror, and nothing when the same page was not declared a mirror.

## What happened

We keep 25 bundles. Three of them hold mirrors of outside sources, 22 in all: 8 in one bundle and 7 in each of the other two. Every source is a file: a README, a license, terms of use, a contributing guide, user guides, recorded API responses used as test fixtures, and saved copies of terms pages fetched from the web. A mirror is a page of `type: External Reference`.

Fifteen of the 22 mirrors hold no text from the source. The source file sits on disk next to the bundle, so the mirror is a pointer and a fingerprint. Four carry a short summary written by a person, and three keep a full copy of the text.

In the first two weeks of one bundle, the checker told us twice that a source had moved. The first time it flagged two mirrors, one for a set of user guides and one for package READMEs. The second time it flagged one mirror, for a license and policy file. In each case we read the new text, regenerated the mirror and recorded the new fingerprint. The change to each mirror was two lines: the stored fingerprint and the version stamp of the tool.

Across two bundles, we refreshed mirrors after a source moved in nine commits over about two and a half weeks. When we last counted, 8 of the 22 mirrors had a warning waiting for a refresh.

Without a mirror, nothing in the bundle would have said the source had changed. The pages written from the source would have gone on looking current.

## What we did

Each mirror declares that its source is outside, points at the source, and stores the source's fingerprint.

```yaml
---
type: External Reference
title: User guides in the public repository
description: Watches four guides in the public repository. The text is not copied here.
x-acme-origin: mirrored
sources:
  - id: configuration
    resource: https://git.example.com/acme/app/blob/main/docs/configuration.md
    x-acme-path: docs/configuration.md
    x-acme-seen: "sha256:b2ba3576a9214270"
  - id: migration
    resource: https://git.example.com/acme/app/tree/main/docs/migration
    x-acme-path: docs/migration
    x-acme-seen: "sha256:40131262acf657e7"
---
```

`sources` and its `resource` field are part of the specification (OKF v0.3 §5.1). The path, the fingerprint and the `x-acme-origin` declaration are extension keys (OKF v0.3 §4.1). The checker does this on every run:

```text
for each source in page.sources:
    if source.path does not exist:
        report("source gone", page, source)
    current = fingerprint(read(source.path))     # CRLF converted to LF first
    if current != source.seen:
        report("source changed", page, source)
```

Four habits keep this working.

- **The mirror is generated.** When a source changes, you read the change, regenerate the mirror, and record the new fingerprint. You do not patch the mirror to match. The origin declaration says which side is right; see [Declare for each page which side gets fixed when it disagrees](../trust/declare-which-side-gets-fixed.md).
- **A path can name a folder or a pattern.** Then adding a file, deleting one and changing one all count as a change.
- **Hash after converting line endings.** The same commit checked out on two operating systems then gives the same fingerprint.
- **Pages that depend on a mirror are asked to recheck when it changes.** They link to the mirror like any other upstream page, so a refreshed mirror starts the review and does not end it. In our bundles, only 7 of the 22 mirrors have pages that link to them; for the other 15, the warning on the mirror is the only signal.

## When the source is not a file you can read

All 22 of our sources are files. Four of them are saved copies of fetched web pages, which is the first way below. For a source that is not a file, there are three ways, in the order we would try them.

1. **Save what you fetched as a file, and point at the file.** The checker compares the saved text with the stored fingerprint, and a scheduled fetch refreshes the saved text.
2. **Get the fingerprint from outside the checker.** A version number, a last-updated date or a hash of the body works, as long as the same value is available every time. Hand the checker a table of source address to current fingerprint. A source with no fingerprint is reported as untracked, so nothing goes unwatched without a message.
3. **Set a review date.** For a source you can neither fetch nor fingerprint, such as a design file behind a sign-in, `stale_after` (OKF v0.3 §5) makes the page ask for a review when the date passes.

## How much of the source to keep

A mirror can hold three amounts of the source. The fingerprint alone is the default, and 15 of our 22 mirrors are of this kind. With the path, it is enough to say "this changed". A short summary is worth adding when readers need the key points without opening the source. A full copy of the text is for the case where you cannot reach the source on a check, and you may redistribute the text.

Keeping a copy while the original still exists goes against the advice to [point to records cited by number instead of copying them](../adopt/dont-copy-what-is-already-cited.md). The two differ in who else uses the identifier. A decision record that other documents cite by its number must stay the only record under that number, or two things share one ID. A mirror has an ID of its own in your bundle and never takes the source's number. A mirror that keeps text can also say what the original said when you read it, which a pointer cannot do once the original has changed.

Keep text from the source, and not only its fingerprint, when:

- you cannot fetch the original on every check,
- the original needs a sign-in,
- people or agents read the bundle offline,
- the original changes without notice, and you need to know which version you read.

## What it costs, and when not to do it

- **One page per source, and a refresh each time it moves.** Both are small, but they do not go away.
- **A raw hash flags every byte.** A source that carries timestamps or generated sections will keep flagging changes that mean nothing. Fingerprint the parts that matter; see [Fingerprint the normalized content, not the raw file](../extensions/fingerprint-normalized-content.md).
- **Text you may not keep.** Check that you may store, and in a public bundle publish, a copy of someone else's text. If you may not, keep the fingerprint and your own summary.
- **A source in the same repository, under the same history,** can be followed by history alone; see [Staleness can come from history instead of hashes in frontmatter](staleness-from-history.md). 15 of our 22 mirrors point into a repository other than the one that holds the bundle, where the bundle's own history does not show the change.
- **A mirror the checker cannot read is not current.** If the source is missing or unreadable, report it. See [Checkers must fail closed](../checks/checkers-must-fail-closed.md).

## How we know

This is `measured`. We copied each of the three bundles and the files its mirrors watch into a throwaway directory, brought every mirror up to date there, and then broke one source entry at a time: 42 entries in 22 mirrors.

| Change to the source | Mirror flagged | Same page declared as an ordinary page |
|---|---|---|
| One line added | 42 of 42 | 0 of 42 said the source changed |
| File deleted | 42 of 42 | 0 of 42 said the source changed; 40 said it was missing |
| File added to a folder or pattern | 6 of 6 | not run |
| File removed from a folder or pattern | 5 of 5 | not run |
| Line endings changed to CRLF | 0 of 42 | not run |
| One blank line added at the end | 42 of 42 | not run |

We set the bar before running: at least 95% of real changes flagged, and no ordinary page reporting a changed source. Both held. The blank-line row shows that a fingerprint over raw text, apart from line endings, flags whitespace too. After each mirror was regenerated, its warning went away in all 42 cases. In the one bundle where other pages link to mirrors, regenerating a mirror sent those pages back for a recheck in 4 of 7 mirrors; for 2 more, a recheck was already open.

The counts of refreshes and waiting warnings come from the commit history and from running the checker on the real bundles. We did not count how many warnings needed no action, and we do not know how often sources like these change in general.
