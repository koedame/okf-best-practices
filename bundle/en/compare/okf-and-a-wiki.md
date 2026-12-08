---
type: Comparison
title: A wiki is easier to edit, an OKF bundle easier to review and check
description: A wiki is easier to edit and search for people who do not use git. An OKF bundle gives you diffs, review before a change lands, checks in CI, and pages an agent reads without a wiki API. If you send bundle pages to a wiki, strip the frontmatter and rewrite links that only work inside another system.
tags: [wiki, review, agents, comparison]
x-okfbp-nav-title: "OKF and a wiki"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# A wiki is easier to edit, an OKF bundle easier to review and check

A wiki puts knowledge behind a browser editor. An OKF bundle puts it in files, usually in a git repository. The wiki is easier for most people to change. The bundle is easier to review, to check by machine, and for an agent to read. We keep some pages in both, and moving pages between the two systems needed two fixes and caught one link mistake.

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

## What happened at the crossing

We keep about 35 reference pages in a bundle and also publish them to a wiki, sending each page's file as the wiki's text. Adding OKF frontmatter to those pages needed a change to how they are sent, and one check failed.

### Frontmatter would have shown on the wiki page

Sent as it is, a page with frontmatter shows on most wikis with the opening `---` as a horizontal rule and the YAML lines as ordinary text at the top. Our sending step also reads the page back to confirm the send, and it would have compared the wiki's copy with the text we sent, frontmatter included. We changed the sending tools before the pages got their frontmatter, so this did not reach the wiki. In about 1,300 revisions of the 36 wiki pages we could read, three of them pages we send, none began with frontmatter. What did fail was a size check that limited an entry page to a number of lines, because it counted the frontmatter lines.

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

This one was not caused by the wiki, but it is the same kind of crossing. One bundle page carried a link copied from our issue tracker, `[#42](/issues/42)`. Rendered inside the tracker, `/issues/42` opens the issue. In a bundle, a path that starts with `/` resolves from the bundle root (OKF v0.3 §6), so the link pointed to a file `issues/42` that does not exist. The specification's official validator reported it as a link whose target is not in the bundle.

What we did: write the reference as plain text (`#42`), or as a full URL if readers outside the tracker need to open it. Consumers must accept broken links (OKF v0.3 §6.1), so nothing fails at read time; the link is wrong for every reader outside the tracker. See [links that only work elsewhere](../links/links-that-only-work-elsewhere.md).

## Using both

If you need a wiki for readers and a bundle for review and agents, pick one as the source and generate the other. We kept the bundle as the source and sent pages to the wiki with frontmatter removed. A copy that people also edit by hand becomes a second source, and the two drift apart.

## When to pick which

- **Pick a wiki** when most writers will not use git, when comments and notifications matter more than review, or when no tool or agent needs to read the pages.
- **Pick a bundle** when pages change alongside code, when you want a reviewer to see the change before it lands, or when agents are expected to read the knowledge.
- **Pick both** only with one source and a one-way sync.

This page compares OKF with a wiki that people edit. For a wiki that an LLM writes and maintains, see [An LLM Wiki starts from one prompt, and OKF fixes its shape so other tools can rely on it](okf-and-the-llm-wiki-pattern.md).

## How we know

Experienced, and partly anticipated. The failing size check and the broken link happened to us; the link was found by running the specification's official validator over our bundles, and it was the only warning of its kind. The frontmatter showing on the wiki did not happen: our history shows both sending tools were changed before the pages they send got frontmatter, and we found no frontmatter in about 1,300 revisions of 36 wiki pages edited in the same weeks. Those 36 are the recently edited pages on the wikis we could read, not the 35 pages we send: most of the pages we send are on a wiki our access could not read, so for those we have the order of the changes and not the wiki's own history. We did not measure editing speed or the number of contributors under either system.
