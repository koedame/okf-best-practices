---
type: Pitfall
title: Frontmatter breaks tools that read your pages as plain text
description: After we added OKF frontmatter, a wiki export showed the frontmatter as visible text, a read-back check compared the wrong content, and a line-count limit failed. Before migrating, list every tool that sends, counts or hashes your Markdown, and strip or skip the frontmatter there.
tags: [adoption, frontmatter, exports]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Frontmatter breaks tools that read your pages as plain text

Adding OKF frontmatter changes the first lines of every file. Any tool that sends, counts or hashes the file as plain text now sees those lines too. Find those tools before you migrate, and make each one strip or skip the frontmatter.

## What happened

Three problems came up in the week we migrated, each in a tool that had nothing to do with OKF.

**A wiki export showed the frontmatter.** Some pages were also published to a wiki by a script that sent the Markdown file as it was. After we added `type`, `title` and `description`, the wiki page began with a horizontal rule followed by the frontmatter lines as visible text. The opening `---` rendered as a rule. The script also read the page back after sending it to confirm the upload, and that check now compared the wiki against the file with frontmatter, so it was checking the wrong thing.

**A size limit counted frontmatter.** A check kept one entry page under a maximum number of lines. The new frontmatter pushed the page over the limit, although the body had not changed.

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

Experienced. Each of these happened, or was caught before it did harm, during one migration of a few hundred pages. We did not search for affected tools in advance; we found them when they failed or when someone noticed the risk.
