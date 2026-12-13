---
type: Practice
title: Before you import other people's work, decide what may stay in the history
description: Git history cannot be edited cheaply, so decide per kind of source what a bundle may keep, such as a summary, key points and short quotes, before the import. We drew the line for video transcripts only and left the line for articles undrawn. This page gives no legal advice.
tags: [adoption, third-party, history]
x-okfbp-nav-title: "Decide what may stay in history"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
---

# Before you import other people's work, decide what may stay in the history

A bundle is usually a git repository, and what you commit stays in its history even after you delete the file. When you import text that other people wrote, decide first what the bundle may keep, kind by kind. Write the line down in the decision and in the procedure. Draw it for every kind you import, not only for the first one you thought about.

This page describes how we reasoned. It is not legal advice, and it does not say what you are allowed to keep. That is a question for your own counsel and for the terms of each source.

## What we expected

We were moving a set of reference pages about public figures into a bundle. Each person had a profile page, and each profile cited source notes written about their work: video talks, articles, interviews and books. Some sources were other people's full text.

We expected that a full transcript of a third party's video would be a problem we could not undo. We could delete the file later, but the commit would remain. So we wrote the line into the decision before importing a single source: **move the summary, the key points and short quotes, and do not move the full transcript.** The reason on record is that the full text of a third party's video should not enter a history that cannot be edited. A second reason is that the profile's regeneration only reads the opening summary, so the full text was not needed.

We have not paid for the opposite choice, so we cannot say what the cost would have been. This is an expectation, which is why the evidence level is `anticipated`.

## What we did

We kept the line in two places, the decision and the procedure for adding a source, and we gave it a shape that can be checked:

```yaml
# A source note for a video: summary, key points and quotes only
---
type: Source
title: A talk on how the prototype was built
description: Summary and key points of a conference talk. The transcript is not kept.
x-acme-source-kind: video
---
Full transcript not kept here. Fetch it again from the source URL if you need it.
```

We recounted the result. The decision named 71 videos. The bundle has 71 notes with the "transcript not kept" remark, so the numbers agree. The bundle has 75 notes whose source kind is video or television. Four of them have no remark but are in the same summary-and-quotes form. Half of the video notes are under about 0.8 KB. The largest, about 11 KB, is a long summary with quotes.

## Where the line was not drawn

The same bundle keeps full article text. Our procedure says to store the article itself when the source is an article, and the largest article note is about 21 KB, about 26 times the median video note. Interview notes, a kind the decision did not name either, reach about 32 KB. The decision gave a reason for the videos and none for articles. The procedure only tells you to check the source's terms in a separate register. Nothing we wrote says whether a full article or interview may stay in the history.

So we drew a line for one kind of source, and the other kinds stayed as they were. We did not write down that this was a choice. A reader of the decision could think that every kind had been considered. If you do the import, write the line per kind (video, article, book, other) before you start, and say for each one what is kept and what is fetched again from the source.

## What it cost, and when not to do this

- **A summary is less than the original.** You give up full-text search over the source and its exact wording. Quotes are kept short, and anything longer is fetched again from the source's URL.
- **The line can move.** A rule that says "summaries only" cannot be applied to a bundle that already holds full text, because the history already has it. A change in the line cannot undo past commits, which is the point of drawing it first.
- **It does not replace asking.** Whether a particular source may be kept in any form depends on its terms and on the law where you are. We did not examine either.

## How we know

Anticipated. The decision was made before the import, from a reasoned worry and not from an incident. We recounted the result: 71 notes with the remark, 75 notes of the video kind, and the sizes of the video, article and interview notes. An earlier version of this page gave the largest video note as about 1.3 KB and the ratio to articles as about 16 times; the recount gives about 11 KB and, against the median video note, about 26 times.

We also counted what undoing the import would touch, without doing it. The import was one commit, and no later commit changed the source notes. But about 4,400 commits were made on top of it in the two and a half weeks after, and removing a file from history changes the ID of every one of them. At the time we counted, 58 working copies of the repository were checked out on one machine alone. We did not run the rewrite, so we have no time or effort figure for it. We did not find, and did not look for, any case in which keeping more would have hurt us. We did not examine whether the articles we hold may stay in the history.
