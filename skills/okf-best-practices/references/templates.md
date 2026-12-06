# Templates

Copy these and replace every `<...>`. Leave out a key rather than fill it with a guess. Section numbers refer to
OKF v0.3; the rules behind each template are in [okf-v0.3.md](okf-v0.3.md).

## Bundle rules (agree on these before the first page)

Keep this table in the repository's contributing notes or in the root `index.md` body, and show it to the user before
converting pages.

```markdown
| Rule | Value |
|---|---|
| Bundle root | `<path/to/bundle>` |
| `okf_version` | `"0.3"` |
| Types in use | `<Overview>`, `<Playbook>`, `<Reference>`, ... |
| Keys every concept has | `type`, `title`, `description` |
| Extension prefix | `x-<producer>-` |
| Index style | one `index.md` per directory, entries `* [Title](path.md) - description` |
| Log | `log.md` at the root, one line per structural change |
| Checks run in | `<test command>` and before merging to the main branch |
```

Choose few types, each with a one-line meaning, and add one only when a page does not fit any. The specification
registers no type values (§4.1); consistency within the bundle is what makes `type` useful for filtering.

## Root `index.md`

```markdown
---
okf_version: "0.3"
title: <Bundle name>
description: <One sentence: what the bundle covers and when to use it.>
license: <SPDX expression, for example CC-BY-4.0, or a path to a license file>
---
# <Bundle name>

<One or two sentences for people who open the file.>

# <Group heading>

* [<Title>](<group>/) - <what this group contains>
* [<Title>](<page>.md) - <the page's description>
```

- `okf_version` is quoted, or YAML reads it as the number 0.3 (§4).
- `description` is the sentence an agent with several bundles reads to pick one (§8.1).
- Keep the frontmatter when regenerating the list (§8.1).

## Concept page

```markdown
---
type: <one of the agreed types>
title: <Title as readers say it>
description: <One sentence from the page's content: what a reader learns or can do with it.>
tags: [<tag>, <tag>]
---
# <Title>

<Body in CommonMark. GFM tables and footnotes are fine.>
```

Add these only when something reads them:

```yaml
resource: <URI of the thing the page describes, if it describes one>
sources:
  - id: <short-key>
    resource: <URL or in-bundle path>
    title: <label>
generated: { by: <tool>/<model>, at: "<YYYY-MM-DDTHH:MM:SSZ>" }
verified:
  - { by: "human:<id>", at: "<YYYY-MM-DDTHH:MM:SSZ>" }   # only when that person reviewed this page
status: draft                                            # draft | stable | deprecated
stale_after: "<YYYY-MM-DDTHH:MM:SSZ>"                    # only when a real review date exists
x-<producer>-<name>: <value>
```

A claim from a source cites it with a footnote whose label is the source's `id` (§5.1):

```markdown
The export runs once a day.[^vendor-docs]

[^vendor-docs]: Vendor export documentation
```

## Retired or moved page

Keep this file at the old path so existing links and stored IDs still work (§5.4).

```markdown
---
type: <same type as before>
title: <Old title>
description: Replaced by <new title>.
status: deprecated
superseded_by: <new/path.md>
---
# <Old title>

This page moved to [<new title>](<new/path.md>).
```

`superseded_by` resolves from this file's directory unless it starts with `/` (§6.2).

## Subdirectory `index.md`

No frontmatter (§8).

```markdown
# <Group heading>

* [<Title>](<page>.md) - <the page's description>
* [<Title>](<page>.md) - <the page's description>

# <Another heading>

* [<Subgroup>](<subdir>/) - <what the subgroup contains>
```

## `log.md`

No frontmatter. Newest date first (§9).

```markdown
# Log

## <YYYY-MM-DD>
* **Creation**: Added [<Title>](<path>.md).
* **Update**: Split <group> into <a> and <b>.

## <YYYY-MM-DD>
* **Initialization**: Started the bundle with <n> pages from <directory>.
```

Record structural changes (pages added, moved, retired, groups split, rules changed), not every wording fix: a log that
records everything stops being read.
