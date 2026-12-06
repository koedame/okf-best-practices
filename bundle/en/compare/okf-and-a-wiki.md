---
type: Comparison
title: OKF and a wiki trade easy editing for review and plain files
description: A wiki is easier to edit and search for people who do not use git. An OKF bundle gives you diffs, review before a change lands, checks in CI, and pages an agent reads without a wiki API. If you send bundle pages to a wiki, strip the frontmatter and rewrite links that only work inside another system.
tags: [wiki, review, agents, comparison]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# OKF and a wiki trade easy editing for review and plain files

A wiki puts knowledge behind a browser editor. An OKF bundle puts it in files, usually in a git repository. The wiki is easier for most people to change. The bundle is easier to review, to check by machine, and for an agent to read. We keep some pages in both, and the crossing between them broke in two ways.

## Where a wiki is better

- **Anyone can edit.** A wiki needs a browser and an account, not git, a text editor and a pull request. For a team where most writers are not engineers, that difference decides the question.
- **Search, permissions and notifications are built in.** You do not run a checker or a site generator to get them.
- **Comments sit next to the page.** Discussion happens where the text is.
- **History per page.** Most wikis keep every revision and let you restore one.

If your knowledge is written by many people who will never open a repository, a wiki is the better home, and OKF would add a step they will skip.

## What a bundle gives you instead

- **Diffs and review before a change lands.** A bundle is a directory tree, and a git repository is the recommended way to distribute it (OKF v0.3 §3). A change to a page is a diff that someone approves, alongside the code change that caused it.
- **Checks in CI.** Because pages are files with a known shape, a test can fail when a page has no type, is missing from every index, or links to nothing. See [OKF and plain Markdown](okf-and-plain-markdown.md).
- **Agents read files, not an API.** An agent that can read a repository can read the bundle with the same tools it uses for code. It needs no wiki credentials and no client for a wiki's API, and it can start at the root `index.md` and follow links (OKF v0.3 §8).
- **The bundle travels.** A git repository, an archive, or a subdirectory of a larger repository are all valid ways to ship a bundle (OKF v0.3 §3).

## What broke when we sent bundle pages to a wiki

We keep a set of reference pages in a bundle and also publish them to a wiki, sending each page's file as the wiki's text. After we added OKF frontmatter, two things went wrong.

### The frontmatter showed up on the wiki page

The wiki rendered the opening `---` as a horizontal rule and the YAML lines as ordinary text at the top of every page. A step that read the page back to confirm the send compared the wiki's copy with the text we had sent, frontmatter included. Separately, a size check that limited an entry page to a number of lines started failing, because it counted the frontmatter lines.

What we did: strip the frontmatter before sending, in the sending tool, not by hand.

```text
send(page):
  text = read(page)
  if text starts with "---\n":
      text = everything after the second line that is exactly "---"
  wiki.put(title(page), text)
```

The size check now ignores frontmatter. See [frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md).

### A link that only worked inside another system

One page carried a link copied from our issue tracker, `[#42](/issues/42)`. Rendered inside the tracker, `/issues/42` opens the issue. In a bundle, a path that starts with `/` resolves from the bundle root (OKF v0.3 §6), so the link pointed to a file `issues/42` that does not exist. The specification's reference validator reported it as a link whose target is not in the bundle.

What we did: write the reference as plain text (`#42`), or as a full URL if readers outside the tracker need to open it. Consumers must accept broken links (OKF v0.3 §6.1), so nothing fails at read time; the link is wrong for every reader outside the tracker. See [links that only work elsewhere](../links/links-that-only-work-elsewhere.md).

## Using both

If you need a wiki for readers and a bundle for review and agents, pick one as the source and generate the other. We kept the bundle as the source and sent pages to the wiki with frontmatter removed. A copy that people also edit by hand becomes a second source, and the two drift apart.

## When to pick which

- **Pick a wiki** when most writers will not use git, when comments and notifications matter more than review, or when no tool or agent needs to read the pages.
- **Pick a bundle** when pages change alongside code, when you want a reviewer to see the change before it lands, or when agents are expected to read the knowledge.
- **Pick both** only with one source and a one-way sync.

## How we know

Experienced: both breakages happened to us after we added frontmatter to pages that were also sent to a wiki. The broken link was found by running the specification's reference validator over our bundles; it was the only warning of its kind. We did not measure editing speed or the number of contributors under either system.
