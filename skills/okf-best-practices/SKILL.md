---
name: okf-best-practices
description: Create, convert, fix and check Open Knowledge Format (OKF) bundles, directories of Markdown files with YAML frontmatter, following field-tested practices. Use when asked to start an OKF bundle, move existing documentation into OKF, write or repair OKF frontmatter, index.md or log.md, upgrade a bundle to a newer OKF version, set up checks for a bundle, handle stale pages, or decide whether OKF fits at all.
license: Apache-2.0
compatibility: Plain Markdown instructions; needs only file reading and writing. Running the optional official validator needs Python 3 with PyYAML.
metadata:
  okf-version: "0.3"
  homepage: https://okf-best-practices.koeda.me/
---

# OKF best practices

Use this skill to build an OKF bundle that conforms to the specification and stays useful as it grows. It is part of
[OKF Best Practices](https://okf-best-practices.koeda.me/), an unofficial, community-maintained guide. It is not
affiliated with the maintainers of OKF. The normative source is
[SPEC.md](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md); where this skill and the
specification disagree, the specification wins. Section numbers below (§N) refer to OKF v0.3.

## 1. Find the version first

OKF is not at 1.0, and a minor version may break the one before it (§12). Follow the rules of one version at a time.

1. Find the bundle root: the directory whose `index.md` has frontmatter (§2, §8.1). If you are creating a bundle, that
   is the directory you are about to turn into one.
2. Read `okf_version` from that frontmatter.
   - `"0.3"`, or a new bundle: follow [references/okf-v0.3.md](references/okf-v0.3.md).
   - `"0.2"`, `"0.1"` or missing: the bundle may use older rules. Read the migration notes in
     [references/okf-v0.3.md](references/okf-v0.3.md#reading-and-upgrading-older-bundles) before you change anything.
   - A version newer than 0.3: tell the user this skill covers 0.3, read the bundle on a best-effort basis (§12), and
     check the current SPEC.md before writing.
3. Before you raise `okf_version`, search the page text for sentences that name the old version, and fix them in the
   same change.

Read more: [version numbers in prose](https://okf-best-practices.koeda.me/versions/version-mentions-in-prose/), [breaking changes between versions](https://okf-best-practices.koeda.me/versions/four-breaking-changes-in-two-upgrades/), [tools that lag the specification](https://okf-best-practices.koeda.me/versions/tools-lag-the-spec/).

## 2. Decide whether OKF fits

OKF gives every page a type and lets every directory carry an `index.md` that lists its pages (§8). That pays off when people or agents read
the index to find out what exists. Say so to the user, and suggest plain Markdown instead, when:

- search (grep, site search, retrieval) already finds what readers need, and nobody reads an index;
- the set is small, about a dozen pages, where a list in a README does the same job;
- the files are read by a tool in a fixed shape (agent rule files, prompt templates, generated reports): frontmatter
  changes what the tool sees, and an index in always-loaded context costs tokens on every call;
- the pages are copied unchanged into a system that would show the frontmatter as text (a wiki, a size-limited export);
- the real goal is detecting stale pages: OKF has `stale_after` (§5.5) but no content hash, so detection comes from
  version history or your own tooling, not from the format.

OKF does not need to cover everything. A `.md` file without `type` is not a concept and consumers skip it (§3.2), so
one directory can be a bundle while the rest of a repository stays as it is.

Read more: [when not to use OKF](https://okf-best-practices.koeda.me/start/when-not-to-use-okf/), [OKF and search](https://okf-best-practices.koeda.me/compare/okf-and-search/), [frontmatter breaks exports](https://okf-best-practices.koeda.me/adopt/frontmatter-breaks-exports/), [what stays outside](https://okf-best-practices.koeda.me/adopt/decide-what-stays-outside/), [mixed bundles are valid](https://okf-best-practices.koeda.me/adopt/mixed-bundles-are-valid/).

## 3. Create a bundle

Follow these steps in order. Templates for every file are in [references/templates.md](references/templates.md).

1. **Pick one directory and keep its paths.** A concept's ID is its path without `.md` (§2), and other files already
   point at those paths. Add frontmatter; do not move or rename files unless few other files point at them. If a page must move, leave a short page at the
   old path with `status: deprecated` and `superseded_by` (§5.4).
2. **Write the root `index.md`** with frontmatter: `okf_version: "0.3"` (quoted, §4), `title`, a one-sentence
   `description` that says what the bundle covers and when to use it, and `license` if known (§8.1).
3. **Fix the rules before the first page**, in a short table that you show the user:
   - the list of `type` values the bundle uses (the specification registers none, §4.1);
   - the keys every page must have: use `type`, `title` and `description`, although the specification requires only
     `type` (§4.1), because an index line is made of a title and a description;
   - the extension prefix, `x-<producer>-` (§4.1). Choose it once; renaming it later means editing every page that
     uses it.
4. **Add frontmatter to each page after reading it.** Write the `description` from the page's content, never from the
   file name: the description is what an index reader uses to decide whether to open the page. If the page already has
   frontmatter that some tool reads, add the new keys at the top and leave the existing keys and their formatting alone.
   Quote a `title` or `description` that contains `: ` (colon and space), or the YAML does not parse.
5. **List every page in an index.** Each subdirectory that has pages gets an `index.md` without frontmatter (§8); the
   root `index.md` is the one from step 2. One line per page: `* [Title](relative/path.md) - description`, with the
   page's `title` and `description` copied word for word (§8). When you change a description later, change its index
   line in the same edit, or the index keeps the old summary. Indexes grow
   by one line for every page and pass 200 lines sooner than expected, so give a large group a subdirectory and an index
   of its own early.
6. **Start `log.md`** at the root (optional in the specification, §9; skip it when readers use version history instead): date headings `## YYYY-MM-DD`, newest first, one prose line per structural change,
   no frontmatter (§9). Write the line in the same change as the edit it records.
7. **Check the bundle** as in section 5 below, then continue with the next directory.

Convert in batches you actually read. A scripted pass over hundreds of files fills descriptions nobody checked.

Read more: [your first bundle](https://okf-best-practices.koeda.me/start/your-first-bundle/), [keep paths stable](https://okf-best-practices.koeda.me/adopt/keep-paths-stable/), [the type vocabulary](https://okf-best-practices.koeda.me/frontmatter/fix-the-type-vocabulary/), [three required keys](https://okf-best-practices.koeda.me/frontmatter/require-three-keys/), [choose a prefix early](https://okf-best-practices.koeda.me/extensions/choose-your-prefix-early/), [existing frontmatter](https://okf-best-practices.koeda.me/frontmatter/add-keys-without-breaking-existing-ones/), [descriptions by reading](https://okf-best-practices.koeda.me/frontmatter/write-descriptions-by-reading/), [descriptions make the index a lookup](https://okf-best-practices.koeda.me/index-and-log/descriptions-make-the-index-a-lookup/), [indexes grow](https://okf-best-practices.koeda.me/index-and-log/indexes-grow/), [the log in the same change](https://okf-best-practices.koeda.me/index-and-log/write-the-log-in-the-same-change/), [one directory at a time](https://okf-best-practices.koeda.me/adopt/migrate-one-directory-at-a-time/).

## 4. Edit or fix a bundle

- **Preserve what you did not change.** Keep unknown keys (§4.1), do not reorder or re-serialize values you did not
  edit (§4), and keep `verified` history.
- **Links are for readers.** Write `[text](path.md)` links, relative to the file or from the bundle root with a leading
  `/` (§6). `[[wikilinks]]` are not links in OKF (§6.1). A link written for another system, such as `/issues/42`,
  resolves inside the bundle and points at nothing: write it as plain text or a full URL. When another tool reads the
  file and needs the link as it is (a site generator's `/roadmap/`), keep it, expect the validator's warning, and say so.
- **Links are not dependencies.** A link says where to read next, not that the page goes stale when the target
  changes. Treating every link as a dependency floods a staleness check with warnings from a few busy hub pages.
  Declare what a page restates in `sources` (§5.1) or in your own extension key, and keep links out of it.
- **Path fields** (`resource`, `sources[].resource`, `superseded_by`, and the computation fields, §6.2) resolve from the
  file's own directory unless they start with `/`; a value with a scheme (`https:`) is an absolute URL, and a
  `sources[].resource` may describe a scope instead of naming a file. Paths written from the repository root are a common
  mistake.
- **Status** has three values: `draft`, `stable`, `deprecated` (§5.4). Any other value makes the page disappear from
  "current knowledge" filters. Mark other states with an extension key instead.
- **Retire, do not delete.** Set `status: deprecated` and, when there is a successor, `superseded_by` (§5.4). A draft
  nobody accepted can simply go.
- **Move a page.** Leave a deprecated page at the old path with `superseded_by` pointing at the new one, keep the old
  page listed in its index, and fix the links that pointed at the old path. Earlier `verified` entries stay on the page
  that holds the content; they no longer count once you rewrite it. Rewrite a page in place when it stays at its path.
- **Handle a stale page.** `stale_after` means "check again", not "wrong" (§5.5). Read the page against what it
  describes, fix what changed (a meaningful change, so update `generated`; a formatting fix is not one, §5.2), and set a new
  `stale_after` only if a real review date exists.
  Do not add a `verified` entry for a review a person did not do (section 7).
- **Footnotes** with a label are read as pointers into `sources` (§4.2, §5.1). Give every cited source an `id` that
  matches its footnote label.

Read more: [preserve what you did not touch](https://okf-best-practices.koeda.me/extensions/preserve-what-you-did-not-touch/), [links that only work elsewhere](https://okf-best-practices.koeda.me/links/links-that-only-work-elsewhere/), [links are not dependencies](https://okf-best-practices.koeda.me/links/links-are-not-dependencies/), [superseded_by paths](https://okf-best-practices.koeda.me/links/superseded-by-needs-bundle-paths/), [three status values](https://okf-best-practices.koeda.me/trust/three-status-values/), [supersede, do not delete](https://okf-best-practices.koeda.me/people/supersede-dont-delete/), [footnotes and wikilinks](https://okf-best-practices.koeda.me/links/footnotes-and-wikilinks/).

## 5. Check the bundle

Conformance is a low bar: frontmatter that parses and well-formed `index.md` and `log.md` files (§11.1). Most of what
makes a bundle useful is left to you, so check your own rules too. The checklist, with commands, is in
[references/checks.md](references/checks.md). In short:

1. Every `.md` file under the root starts with a line that is exactly `---` if it has frontmatter, and the block parses
   as a YAML mapping without duplicate keys (§4).
2. Every concept has the required keys, and its `type` is in the agreed list.
3. Every concept is reachable from the root index. When one is not, print the exact line to add and the index to add it to.
4. Each index line repeats the `description` of the page it links to (§8). Report a line that differs as a warning, and
   print the line to write instead.
5. `log.md` has no frontmatter, and its `## YYYY-MM-DD` date headings run newest first (§9).
6. In-bundle links and path fields resolve. Report broken links as information: OKF allows them (§6.1).
7. Run the official validator if Python is available:
   `python3 validate.py <bundle-root> --strict` from `skills/okf-generate/scripts/` in the
   [specification repository](https://github.com/open-knowledge-format/open-knowledge-format). Ask the user before
   downloading and running it. Without `--strict`, warnings do not change the exit status.

When you set up checks for a team, run them in the test suite and again before changes reach the main branch. A
checker that gates a change and cannot run (missing tool, unreadable file) must fail, not pass; a report nobody gates on
may fail open. Block only on findings that are usually right, and list the rest.

Read more: [the validator is a floor](https://okf-best-practices.koeda.me/checks/the-official-validator-is-a-floor/), [reachable from an index](https://okf-best-practices.koeda.me/index-and-log/every-concept-reachable-from-an-index/), [let the checker write the line](https://okf-best-practices.koeda.me/agents/let-the-checker-write-the-line/), [fail closed](https://okf-best-practices.koeda.me/checks/checkers-must-fail-closed/), [scope checks narrowly](https://okf-best-practices.koeda.me/checks/scope-checks-narrowly/), [low precision must not block](https://okf-best-practices.koeda.me/staleness/low-precision-means-no-blocking/).

## 6. Trust and staleness fields

All of these are optional (§5). Add them where something will read them, not on every page.

- `generated: { by: <actor>, at: <date-time> }` records who last made a meaningful change (§5.2). For yourself, use
  `<tool>/<model>`: the name of the agent product and the model you run on (§7).
- `verified` is a list of `{ by, at }` events (§5.2). A review counts only if it is not older than `generated.at`
  (§5.3), so every rewrite drops the page back to unverified until someone checks it again.
- `stale_after` is a fixed date-time after which the page must be checked again (§5.5). Set it only when a real review
  date exists.

Read more: [trust fields where they pay](https://okf-best-practices.koeda.me/trust/trust-fields-where-they-pay/), [agent edits demote human review](https://okf-best-practices.koeda.me/trust/ai-edits-demote-human-review/), [a team is not a human](https://okf-best-practices.koeda.me/trust/team-is-not-human/), [stale_after or history](https://okf-best-practices.koeda.me/trust/stale-after-or-history/).

## 7. Never do these

1. Never write a `verified` entry with a `human:` actor unless that person reviewed that page and asked you to record
   it. Only `human:` raises a page to human-reviewed (§5.3, §7); a `team:` actor does not.
2. Never mark a page as checked or confirmed when you did not read it, even to get past a failing check. Report the
   check instead.
3. Never invent facts, sources, owners or numbers, and never invent a review date (§5.5). Leave a field out rather than
   guess.
4. Never write a description without reading the page.
5. Never delete or rename keys you do not recognize, and never rewrite frontmatter lines you did not mean to change.
6. Never move or rename a concept file that others rely on without leaving a deprecated page with `superseded_by` at the old
   path (§5.4).
7. Never add frontmatter to files that another tool reads in a fixed shape without asking.

Read more: [never confirm what you did not read](https://okf-best-practices.koeda.me/agents/never-confirm-what-you-did-not-read/), [what human confirmation means](https://okf-best-practices.koeda.me/people/what-human-confirmation-means/), [blocking invites fake confirmation](https://okf-best-practices.koeda.me/trust/blocking-invites-fake-confirmation/), [a skill for a moving spec](https://okf-best-practices.koeda.me/agents/a-skill-for-a-moving-spec/), [descriptions by reading](https://okf-best-practices.koeda.me/frontmatter/write-descriptions-by-reading/), [frontmatter breaks exports](https://okf-best-practices.koeda.me/adopt/frontmatter-breaks-exports/).

## More

- The guide, page by page: <https://okf-best-practices.koeda.me/llms.txt>; every page is also available as Markdown by
  replacing the trailing slash of its address with `.md`.
- The guide as a read-only MCP server: `https://okf-best-practices.koeda.me/mcp` (tools `search`, `get_page`, `list_pages`).
- OKF specification: <https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md>. The same
  repository ships two skills, `okf-generate` and `okf-consume`, which cover writing and reading bundles in general; this
  skill adds the practices that this guide found to matter.
