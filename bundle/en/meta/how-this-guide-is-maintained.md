---
type: Policy
title: "OKF guide maintenance: English is the source, translations show when they fall behind, and the specification wins any disagreement"
description: "How this unofficial OKF v0.3 guide is maintained: it is written in English and translated into Japanese, Simplified Chinese, Spanish and Korean. Each translation records the English version it came from and says so when the English is newer; text is CC BY 4.0, code is Apache-2.0, issues and pull requests are not accepted, and questions and corrections go to Discussions."
tags: [meta, translation, license]
x-okfbp-nav-title: "How this guide is maintained"
x-okfbp-okf-version: "0.3"
---

# OKF guide maintenance: English is the source, translations show when they fall behind, and the specification wins any disagreement

This guide is written in English and translated into four languages. A translated page tells you when the English page has changed since it was translated. The guide is unofficial: where it disagrees with the OKF specification, the specification is right.

## Who publishes it, and why

The guide is published by Koedame, a developer community. We adopted OKF so that tools could trace and search our documents. Before OKF we kept everything in YAML, in a format of our own with our own checks. We then found that OKF could do what we wanted, and we moved to it.

We publish what we learn for a second reason. If more teams use OKF, more of them will write down what worked and what failed. We hope that knowledge, drawn from cases around the world, comes back to us as well.

## This is an unofficial guide

The guide has no connection with the maintainers of the [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md). It does not speak for them. When a page says what the specification requires, it cites the section, and you can check the claim against the text. If a page and the specification disagree, the specification is right and the page is wrong.

Each page records the OKF version it was written against in `x-okfbp-okf-version`. Pages in this edition are written against OKF v0.3.

## English is the source

Every page is written in English first. The translations are:

- Japanese
- Simplified Chinese
- Spanish
- Korean

A translation carries the same claims at the same strength as the English page, with the same [evidence level](evidence-levels.md). Keys, type names, file paths and code stay in English in every language. The rules for translated text are in the [tone of voice](tone-of-voice.md).

## A translated page knows which English version it came from

Each translated page holds a hash of the English page as it was when the translation was made. When the English page changes, its hash no longer matches, and the translated page shows a notice that the English version is newer, with a link to it. A stale page that looks current would mislead a reader. A page that admits its age does not.

![A translated page compares the English hash it was made from with the current one and says when the English is newer.](translation-tracking.svg)

## The guide is itself an OKF bundle

The guide is an OKF v0.3 bundle, kept in the `bundle/` directory of the repository. Each page is a concept with `type`, `title` and `description`, and each section has an `index.md` that lists its pages with their descriptions. You can read the pages as files in the repository as well as on the website.

## Licenses

- **Text**: CC BY 4.0.
- **Code**: Apache-2.0.

The OKF specification has its own license, Apache-2.0, in its own repository.

## Contributions and reports

We do not accept issues or pull requests. Questions, corrections to a page and what you found while using OKF go to the repository's Discussions. We add a finding to the guide only after we have checked it ourselves and given it its evidence level, and we do not copy the text of a post into the guide. A security vulnerability is the exception to all of this: report it through the repository's private vulnerability reporting, not in Discussions or any other public place.

## How pages change

We keep using OKF, and we add what we learn from that use as new pages or as revisions. When a page's evidence changes, the page is rewritten to report it, and its evidence level changes with it.

## Where to find it

- Repository: https://github.com/koedame/okf-best-practices
- Website: https://okf-best-practices.koeda.me
