---
type: Pitfall
title: "OKF broken links: links that only work inside another system point outside the bundle"
description: "Why wiki or issue-tracker links break in an OKF bundle: a link such as /issues/42 resolves from the bundle root in OKF and points at a file that does not exist. Write such references as plain text, or as a full URL with a scheme."
tags: [links, paths, migration]
x-okfbp-nav-title: "Links that work only elsewhere"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF broken links: links that only work inside another system point outside the bundle

A link that works because a web application resolves it, such as `/issues/42` inside an issue tracker, means something else in a bundle. In OKF a leading `/` means the bundle root. The link points at a file that is not there.

## What happened

One of our how-to pages referred to an issue in our task tracker, using the link form the tracker's own wiki understands:

```markdown
The retry limit was raised in [#42](/issues/42).
```

Inside the tracker, `/issues/42` opens the issue. In a bundle, [the specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) resolves a value that starts with `/` from the bundle root (OKF v0.3 §6). There is no `issues/42` in the bundle, so the official validator warned that the link target was not in the bundle.

It was one warning in one page, out of about 2,000 Markdown files across our bundles. It was easy to miss for two reasons:

- The link looked fine to the person who wrote it, because they had last seen it work in the tracker.
- A broken link is not an error. Consumers must accept broken links (OKF v0.3 §6.1, §11), so nothing fails. An agent that follows the link finds nothing and moves on.

## What we did

We replaced the link with plain text:

```markdown
The retry limit was raised in issue #42 of the task tracker.
```

Plain text fits a private tracker: a reader outside it cannot open the issue anyway, and an agent reading the bundle has no session in the tracker.

If the other system has an address that works from anywhere, the alternative is a full URL. A value with a scheme is an absolute URL (OKF v0.3 §6), and a tool treats it as external instead of looking for a file:

```markdown
The retry limit was raised in [issue 42](https://tracker.example.com/acme/ops/issues/42).
```

When you move pages from a wiki or tracker into a bundle, look for links that start with `/` and do not name a file in the bundle. A search for `](/` across the moved pages lists the candidates. In our bundles it listed four lines, and only one was a real link; the other three were examples inside inline code, which the validator skips. So treat the search as a short list to read, and run the official validator after the move and read its warnings about link targets, not only its errors.

## What it costs, and when not to do it

Plain text loses the click. Readers who can open the tracker now have to search for the issue by number.

The full URL keeps the click but puts a host name in the bundle. That is a problem when the bundle is published and the host is private.

If the bundle is never read outside the system that renders it, these links work where they are read, and the warning is noise. But a bundle is defined as the unit of distribution (OKF v0.3 §2), so plan for it to be read somewhere else.

The reverse trap also exists. Pages with frontmatter sent back into a wiki break there; see [Frontmatter breaks exports](../adopt/frontmatter-breaks-exports.md).

## How we know

Measured, on one set of bundles. We reran the official v0.3 validator on the repository as it was before the fix: one warning about a link target outside the bundle, from this link, in about 2,000 Markdown files. After the fix there were none. We then added the three forms from this page to a copy of one bundle, one at a time: the `/issues/42` link drew one warning, and the plain text and the full URL drew none. A text search for `](/` over the same files found four candidate lines, one of them real. These are deterministic checks run once each. We have not measured how often this happens in a bundle migrated from a large wiki.
