---
type: Practice
title: "OKF human review: people judged through decisions on open questions, not through reviews"
description: "How people's judgment enters an OKF bundle in practice: through decisions on open questions, not reviews. In the bundles of about 20 projects, no document had a human review, and 18 of 38 decisions in one bundle came this way. Plan for that route, record each decision where the tool reads it, and expect decisions to queue behind one person."
tags: [people, review, decisions, agents]
x-okfbp-nav-title: "Judgment through decisions"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF human review: people judged through decisions on open questions, not through reviews

When we counted the traceability bundles of about 20 projects, people had reviewed none of their documents. They had still shaped them, by deciding open questions that agents raised. If that is how judgment reaches your bundle, design for it: write questions a person can answer, record the answer where the tool can read it, and watch the queue of questions as closely as the queue of reviews.

## What happened

**Reviews: none.** Not one document in any of those bundles carried a human `verified` event, even in bundles that had narrowed human review to needs and requirements (0 of 22, 0 of 20, 0 of 18). See [When an agent rewrites a page, the human review becomes history](../trust/ai-edits-demote-human-review.md).

**Decisions: many.** In one bundle of about 210 documents, the owner decided 18 of 38 open questions directly and left 14 to an agent, which recorded each under its own model's name. In a bundle of about 90 documents, a person made 10 decisions and no reviews. Those decisions changed requirements and designs, and agents carried the changes downstream.

**Finding defects: agents.** In the bundle of about 210 documents, independent reviewing agents ran several rounds. One round read 867 pairs of documents and raised 226 findings. Of the 25 defects recorded in that bundle when we counted, 24 were found by agents and 1 by a person.

**The review queue stood still.** In the same bundle, one top-level need was waiting for a human review, with 171 items downstream of it: 24 documents, 95 tests and 52 code files. The release verdict stayed at "cannot release".

**The decision queue grew.** In the largest bundle, about 1,400 documents, an agent read the documents against each other after they were moved in. It fixed 28 inconsistencies itself and raised 14 questions for the owner, each with options and a recommendation. Four days later all 14 were still undecided. Together they held up 49 documents and 400 tests.

**Decisions came in bursts.** In the bundle of about 90 documents, a person decided eight questions in about 40 minutes, seven of them within 18 minutes. Agents then re-checked the affected links: 20 re-checks on 14 documents within 10 minutes. The checker that times confirmations flagged the burst, and when we counted, the warning was still open with no reason recorded. See [Never confirm what you did not read](../agents/never-confirm-what-you-did-not-read.md).

**A decision written only in prose did not count.** In another bundle, a question has a "Decision" section in its body, but no decision field in its frontmatter. The tool still counts that question as open.

**The tool said nothing was ready, and work went on.** In the largest bundle, every document was a draft and none was reviewed. The tool's status screen reported 0 items ready to start and 422 waiting. The bundle still took about 180 commits in 9 days, because its configuration blocks on nothing. A comment in that configuration says where to block will be decided with the owner later.

## What we did

**Split agent review findings by who may decide.** In the bundle of about 90 documents, one agent review round read 389 pairs of documents and raised 96 findings. Agents fixed the 44 at design level. The 52 that touched requirements went into 8 open questions for the owner instead. Every review record says, in its own text, that it is an agent's review and does not count as a human review. Across 12 such rounds, the records hold 537 items.

**Write questions a person can answer quickly.** Each question names the options and the recommended one, so deciding takes a sentence.

**Record the decision in a field the tool reads.** Our traceability tool counts a question as decided only when the decision is in its frontmatter:

```yaml
---
type: Open Question
title: Should a failed job retry more than five times?
description: Decided. Five retries, then the job moves to the dead-letter queue.
status: stable
x-acme-decided:
  by: "human:alex"
  at: "<date-time of the decision>"
---
```

When the owner leaves the choice to an agent, the bundle of about 210 documents writes the agent as the decider, so the record does not claim a person chose:

```yaml
x-acme-decided:
  by: "acme-agent/model-x"   # the owner delegated this one
  at: "<date-time of the decision>"
```

**Not yet fixed.** The decision written only in prose is still counted as open. The burst warning is still unanswered. The 14 undecided questions are still waiting. We report these as they stand.

## What it costs, and when not to do it

- **A decision is not a review.** A person who answers a question has not read the requirement it changes. A release check that requires reviewed requirements stays blocked, as it did here.
- **One person becomes the queue.** Agents can raise questions much faster than one owner can answer them. Count open questions and the documents they hold up, and show both.
- **Bursts look like rushing.** A person who decides eight questions in one sitting sets off a burst of re-checks. Either spread the follow-up out by reading each change, or record why it could be read that fast. Waiting between confirmations does not make them read.
- **"Nothing is ready" stops meaning anything.** If the tool says no work is ready while work continues, people learn to ignore it. Decide early what should block, or turn that signal off.

If your documents need a person's sign-off, for example for regulatory reasons, decisions on questions do not replace it. You need reviews, and reviewers.

## How we know

Measured. We read the frontmatter of every document in each bundle once, one to two weeks after most of the bundles were created, and counted `verified` events, decision fields, defect records and who wrote them. The queue sizes, the "ready" count and the release verdicts come from the tool's status output on the same day; the burst comes from its checker output and the times recorded in each decision field. The split of agent review findings comes from the review records and commit messages of one bundle.

We counted recorded judgments only. A person may have read documents without recording it. We did not judge whether the decisions were good, or whether the 24 defects found by agents were all real. Most bundles were young, so these counts describe a project's first weeks. Your numbers may differ.
