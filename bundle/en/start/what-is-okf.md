---
type: Overview
title: What is OKF?
description: A short introduction to the Open Knowledge Format and to what this guide covers.
tags: [okf, introduction]
x-okfbp-okf-version: "0.3"
---
# What is OKF?

The Open Knowledge Format (OKF) is an open format for distributing knowledge as a directory of Markdown files. Each
file starts with a block of YAML frontmatter that describes the page, followed by ordinary Markdown text.

A set of such files is called a bundle. A bundle has an `index.md` at its root that introduces the whole collection and
links to the pages inside it. Because a bundle is only plain files, people can read it in any editor, teams can keep it
in version control, and tools and AI agents can load it without special software.

This guide collects practices for writing and maintaining OKF bundles, based on what has been tried in real use. It is
itself an OKF bundle, so it follows the practices it describes.

The specification is maintained in the
[open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) repository. This guide is
unofficial and is not affiliated with the maintainers of the specification. When the two disagree, the specification wins.
