---
type: Pitfall
title: "OKF frontmatter: it breaks tools that read your pages as plain text"
description: "Which tools break when you add OKF frontmatter. After we added it, a wiki export showed the frontmatter as visible text, a read-back check compared the wrong content, and a line-count limit failed. Before migrating, list every tool that sends, counts or hashes your Markdown, and strip or skip the frontmatter there."
tags: [adoption, frontmatter, exports]
x-okfbp-nav-title: "Frontmatter breaks plain-text tools"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter: it breaks tools that read your pages as plain text

Adding OKF frontmatter changes the first lines of every file. Any tool that sends, counts or hashes the file as plain text now sees those lines too. Find those tools before you migrate, and make each one strip or skip the frontmatter.

## What happened

Three problems came up in the week we migrated, each in a tool that had nothing to do with OKF.

**A wiki export showed the frontmatter.** Some pages were also published to a wiki by a script that sent the Markdown file as it was. After we added `type`, `title` and `description`, the wiki page began with a horizontal rule followed by the frontmatter lines as visible text. The opening `---` rendered as a rule. When we later rendered every page with three widely used Markdown libraries, all of them did the same, and on about 40% of pages they also turned the frontmatter keys into a heading (see How we know). The script also read the page back after sending it to confirm the upload, and that check now compared the wiki against the file with frontmatter, so it was checking the wrong thing.

**A size limit counted frontmatter.** A check kept one entry page under a maximum number of lines. The new frontmatter pushed the page over the limit, although the body had not changed. The migration added 5 lines to a typical page that had no frontmatter before, and 3 lines to a page that already had some, without changing a single body line.

**Hashed inputs changed.** A set of benchmark task texts was pinned by a hash of the file bytes, so a given version of the benchmark always used exactly the same input. Adding frontmatter would have produced new hashes and a different input without anyone deciding to change the benchmark. This came up during the migration, and those files stayed without frontmatter; see [Exclusions need reasons](exclusions-need-reasons.md).

## What we did

**Strip before sending.** Every script that sends Markdown somewhere else removes the frontmatter first. The specification defines exactly where it is: the first line of the file is exactly `---`, and the frontmatter ends at the next line that is exactly `---` ([OKF v0.3 §4](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). That makes stripping a small, exact function rather than a guess:

```
def without_frontmatter(text):
    lines = text.split("\n")
    if not lines or lines[0] != "---":
        return text                     # no frontmatter
    for i in range(1, len(lines)):
        if lines[i] == "---":
            body = lines[i + 1:]
            while body and body[0] == "":
                body = body[1:]         # drop blank lines after the block
            return "\n".join(body)
    return text                         # unclosed block: leave the file alone
```

The read-back check compares the wiki against the stripped text, the same text that was sent.

**Count the body.** Size limits on pages count lines after the frontmatter. A limit exists to keep the readable part short; the frontmatter is not part of what a reader reads.

**Keep hashed inputs out.** Files whose bytes are pinned stay without frontmatter, listed in the exclusion table with the reason.

## What it costs, and how to avoid it

Before you add frontmatter to existing pages, search for every tool that reads them as text. In our case they fell into three groups:

| The tool... | Risk | Fix |
|---|---|---|
| sends the file somewhere (wiki, chat, site generator without frontmatter support) | Frontmatter shows as text | Strip before sending |
| counts lines, bytes or words | Limits fail with no change to the body | Count the body |
| hashes the bytes to pin a version | A new version appears unasked | Exclude the file, or hash the body |

Each sender needs one extra step, and each new sender someone writes later needs it too. Putting the strip function in one shared place, and having every sender call it, keeps the fix from being forgotten.

If your pages never leave the repository and nothing counts or hashes them, you will not meet this. Publishing to a wiki has other traps, such as links that only resolve inside the wiki; see [OKF and a wiki](../compare/okf-and-a-wiki.md).

## How we know

The rendering effect and the added lines were measured; the three incidents above were recorded as they happened.

- **Rendering.** We sent all of our about 1,700 concept pages, unchanged, through three general-purpose Markdown libraries that do not handle frontmatter. In all three, every page (100%) began with a horizontal rule and showed the frontmatter keys as visible text. On about 670 pages (40%), the closing `---` made the line above it a second-level heading, so the reader saw the keys as a title. After stripping the frontmatter with the function above, the frontmatter text was gone from every page except one, whose body is itself about frontmatter and quotes an example.
- **Size.** On those pages today, the frontmatter is a median of 20 lines, 42% of the file's lines, because many pages carry other tools' keys as well. In the migration commits, about 1,400 pages gained 3 lines (pages that already had frontmatter) or typically 5 lines (pages that had none), 0 body lines were deleted and 0 files were renamed. Any limit counted in lines or bytes moves by that much with no change a reader would see.
- **Hashes.** Any change to the bytes changes a hash of the bytes, so we did not test this; the benchmark inputs stayed out of the migration.

We did not search for affected tools in advance; we found them when they failed or when someone noticed the risk. A renderer or wiki that understands frontmatter will not show it, so test the tools you actually send pages to.
