---
type: Practice
title: "OKF frontmatter check: hide the frontmatter, let an AI read the body, and treat the disagreements as places to look"
description: "How to find stale OKF frontmatter by having an AI read the body blind. We hid the frontmatter of 176 documents in four bundles, asked an AI to guess type, status and links from the body alone, and compared. Of 153 disagreements that held in two of three runs, 30 were real staleness (3 in the body, 27 in the frontmatter), 25 of them findable without an AI. Use it as an occasional finding for a reader, not as a gate."
tags: [checks, review, ai, frontmatter, consistency]
x-okfbp-nav-title: "Read the body blind"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF frontmatter check: hide the frontmatter, let an AI read the body, and treat the disagreements as places to look

A bundle states many things twice: in the frontmatter and again in the body. That overlap can serve as a detector. Hide the frontmatter, give an AI only the body, ask it to guess the type, the status and the links, and compare the guess with what the frontmatter says. Where they disagree, a page may be stale. The AI's answer is not the truth. The frontmatter is the answer key, and the disagreement only tells a person where to read.

## What happened

We ran this on four of our bundles: three with type, status and links (49, 33 and 31 documents) and one with type and status only (63 documents; all of its stable and deprecated documents and 20 of its drafts). Each document went to the AI on its own, with the frontmatter and the machine-generated trace section removed. We ran every bundle three times. The AI was one mid-sized model, with no tools.

We counted a disagreement when at least two of the three runs differed from the frontmatter. That gave 153 of them. One reviewer, an AI agent working for us, then read the body of each and sorted it. The sorting is one person's judgment and the boundaries between classes have room.

| What it turned out to be | Count | Share |
|---|---|---|
| The body is stale | 3 | 2% |
| The frontmatter is missing something or is stale | 27 | 18% |
| The AI misread: the body gives no evidence, so nobody could see it | 58 | 38% |
| The AI misread: it mixed up or missed something the body does say | 59 | 39% |
| Could not decide | 6 | 4% |

So 30 of 153, about one in five, were real. The other four in five were the AI's own error or a question the body cannot answer.

Three things stood out.

- **Most of the real findings did not need an AI.** 25 of the 27 frontmatter findings were links that the body names, in so many words, as a basis or a premise, but the frontmatter does not list. A script that reads the IDs written in the body and checks them against the links in the frontmatter finds them. Only 2 needed the AI.
- **The body went stale in only 3 cases, and all three were documents marked deprecated.** Their text said nothing about being withdrawn and read as current. Type and status guesses produced 70 disagreements, of which 3 were real. All 30 stable documents in the fourth bundle were guessed to be drafts, because status is decided by a person's confirmation and the body does not say it.
- **Many links cannot be checked either way.** Counting links where neither end's body names the other, we found 34 of 48 in one bundle, 14 of 27 in another and 21 of 21 in the third. For those, neither a script nor an AI has anything to compare.

The runs differed from each other. The same type came back in all three runs for 82–98% of the documents, depending on the bundle, and the same status for 90–100%. The same set of links came back in all three for only 54–79%. One document cost about 0.6 to 1.1 US cents, and the four bundles at three runs each cost $4.68 in all.

## What we did

1. **Run the deterministic part first.** Compare the IDs a body names with the links in its frontmatter, in both directions. It is free and has no variance.
2. **Keep the AI pass for what the script cannot read.** In our data that means documents whose body should signal their state, such as deprecated ones.
3. **Hand every disagreement to a reader.** The report lists the document, the item, the frontmatter value and how many of the three runs agreed. A reader decides which side is wrong, or that the AI misread.
4. **Run it rarely.** It costs a pass over every document and it gives a different list each time.
5. **Do not stop work on it.** A deterministic check can stop a merge because it gives the same answer every time. This one cannot, because an AI's reading varies and most of its disagreements are its own mistakes.

This does not ask you to write more twice. It uses the overlap you already have. [Writing a value once](../links/write-a-value-once-and-point-to-it.md) removes copies to stop them drifting, and this check helps where copies remain, such as a status in frontmatter that the body also implies. For what belongs in frontmatter at all, see [what moves to frontmatter and what stays in the body](../frontmatter/what-moves-to-frontmatter-and-what-stays-in-the-body.md).

## What it costs, and when not to do it

- **Four in five findings are noise.** A reader who must open 153 places to find 30 will stop reading.
- **It sees only what the body says.** Status that rests on a person's confirmation cannot be guessed from the text, so the check says nothing about it.
- **The reading varies.** Use the number of runs that agreed as a rough signal, and do not treat one run as an answer.
- **Do not use it where a script is enough.** If the problem is a link the body names and the frontmatter lacks, read the IDs with a script.
- **A small bundle that people read often may not need it.** They will notice a stale deprecated page anyway.

## How we know

This is `measured`: we ran it and counted. The limits are these. One reviewer sorted the 153 disagreements, and that reviewer was an AI agent. We read the whole body only for part of the documents; for the rest we read the lines around the named IDs and the AI's quoted evidence. We did not sort the IDs the body names that the AI did not choose (18 in one bundle). We used one AI model and four bundles, all our own. We have not measured whether finding the 30 real cases changed what people did afterwards, and we have not run it on a bundle written by someone else.
