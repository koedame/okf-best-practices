---
type: Practice
title: "OKF exclusion table: keep Markdown that cannot take frontmatter in an exclusion table with reasons"
description: "How to record Markdown files that break if you add OKF frontmatter. List each one, or a pattern, in an exclusion table with a one-line reason, and have your checker report entries whose files no longer exist so the table does not rot."
tags: [adoption, checks, exclusions]
x-okfbp-nav-title: "Exclusion table with reasons"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF exclusion table: keep Markdown that cannot take frontmatter in an exclusion table with reasons

Some `.md` files inside a bundle must not get OKF frontmatter. Put each of them, or a pattern for them, in a table with a one-line reason, and make your checker flag any entry whose file is gone. Without the table, a deliberately bare file and a forgotten one look the same.

## What happened

While migrating about 360 pages, we found four kinds of Markdown file where adding `type`, `title` and `description` would have broken something:

| Kind | Why frontmatter breaks it |
|---|---|
| Templates copied elsewhere | The template is copied into an agent prompt. Frontmatter would end up inside the prompt. |
| Reports a script rewrites on every run | The next run overwrites the file, so the frontmatter disappears. The file is output, not knowledge to look up. |
| Fixed benchmark inputs | Task texts and scoring sheets are pinned by a hash of their bytes. Adding frontmatter changes the input and silently creates a new version of the benchmark. |
| Verbatim copies of files from elsewhere | The copy already carries the original's frontmatter. Adding `type` means it is no longer an exact copy. |

The specification allows these files to stay as they are: a `.md` file without a non-empty `type` is not a concept, and consumers skip it ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). But a validator SHOULD warn about such files (OKF v0.3 §3.2). When we ran the official validator, it reported about 340 of these warnings. Most came from the script-generated reports (about 300), and the rest from benchmark inputs and results (about 40), templates (3) and verbatim copies (2). Hundreds of expected warnings bury the one that matters: a new page someone forgot to migrate.

## What we did

Our checker requires `type`, `title` and `description` on every page. It reads an exclusion table from its configuration, with exact paths in one map and patterns in another, and each entry's value is the reason:

```yaml
excluded_paths:
  team/templates/handoff-prompt.md: "Copied into agent prompts; frontmatter would end up in the prompt"
excluded_globs:
  "reports/*/generated/*.md": "Rewritten by the build script on every run"
  "benchmarks/*/task.md": "Benchmark input pinned by a content hash; frontmatter would change the input"
  "vendor/upstream/*.md": "Verbatim copy of an upstream file, including its own frontmatter"
```

A file matching an entry is skipped. Every other `.md` file without the three keys fails the check. The reason is the value of each entry, so there is no place to add a path without writing one.

The checker also reports exact-path entries whose file no longer exists:

```
exclusion table: team/templates/handoff-prompt.md no longer exists. Remove this line.
```

It reports a pattern that no longer matches any file in the same way:

```
exclusion table: reports/old/generated/*.md matches no page. Remove this line.
```

Without these reports, the table grows a tail of entries for files deleted long ago, and nobody can tell which exclusions are still needed.

## What it cost, and when not to do this

- **Excluded files are invisible to OKF consumers.** They are not concepts, so they do not appear in the index or to tools that read the bundle. For generated reports and benchmark inputs that was what we wanted.
- **Patterns over-match.** A pattern such as `reports/*/generated/*.md` will also exempt a hand-written page that someone puts in that folder. Keep patterns tied to folders that only a tool writes.
- **One more file to review.** Every new entry needs a reason a reviewer can disagree with.

If your bundle has no files of these kinds, you do not need the table. If you are willing to live with the validator's warnings, you can skip it, but then you lose the warning that tells you a page was forgotten. Files that a tool reads in its own format and that do not need to sit inside a bundle at all are better kept outside; see [Decide what stays outside the bundle](decide-what-stays-outside.md).

## How we know

Measured, on a copy of our documentation: about 3,000 Markdown files across several bundles, about 1,700 of them concepts, with an exclusion table of 7 entries (3 exact paths, 4 patterns).

- **The table separates the forgotten page from the expected ones.** With the table as it is, our checker reported 0 problems and the official validator about 340 warnings. We then stripped the frontmatter from one randomly chosen concept and ran both again, 20 times with a different page each time. Every time, the validator listed the forgotten page as 1 of about 340 warnings of the same kind, and our checker reported exactly 1 problem that named the page. With the table emptied, our checker reported about 340 problems as well, and the forgotten page was again 1 of them.
- **Stale entries are reported.** We added an exact path for a file that does not exist and a pattern that matches nothing. The checker reported both, each with the line to remove.
- **Every entry has a reason.** In the history of the table, all 7 entries carried a reason from the day they were added: 3 on the first day of the migration and 4 patterns later. No entry has been removed yet, so the stale-entry report has never fired on the real table; we know it works only from the test above.

The numbers depend on how many generated and fixed files sit inside your bundles. All four kinds came up while we migrated.
