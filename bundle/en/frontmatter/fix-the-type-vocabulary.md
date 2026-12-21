---
type: Practice
title: "OKF type vocabulary: fix your type vocabulary in one small table"
description: "How to keep the OKF type key consistent: the specification does not register type values, so nothing outside your bundle stops near-synonyms. Fix the list yourself. In a test where LLM writers typed 20 pages without seeing other pages' types, 35% of their types were outside our table without it, and none with it. Keep the allowed types in one table, reject anything else with the table in the message, and change the table, the writing rules and the check in the same change."
tags: [frontmatter, type, checks]
x-okfbp-nav-title: "Fix the type vocabulary"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF type vocabulary: fix your type vocabulary in one small table

Any string is a valid `type`, so nothing outside your bundle will stop `Playbook`, `Runbook` and `How-to` from meaning the same thing in three directories. We keep the allowed types in one table of about a dozen entries, and a check rejects anything else. This is a rule we set and enforce. In a test with LLM writers who could not see other pages' types, the writers without the table used 18 different type names for 8 kinds of page. The writers with the table stayed inside it.

## What the specification leaves open

In the [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md), `type` is a short string such as `Metric`, `Playbook` or `Reference`. "OKF does not register type values centrally. Consumers MUST accept unknown types" (OKF v0.3 §4.1). That is right for a format meant to cross organizations: a reader must not reject a bundle because its types are new. It also means the only place a vocabulary can be fixed is on the producer side, in your own bundle.

## What we did

The allowed types live in one configuration table. The writing rules for the bundle carry the same list with one line on when to use each type. A checker we wrote reads the table and rejects any page whose `type` is not in it.

Here is the vocabulary this guide uses, as a table you can copy and adapt:

| type | Use it for |
|---|---|
| Overview | An entry point that explains what a section or bundle is |
| Concept | An idea or a part of the format, explained |
| Practice | Something to do, with how we know it works |
| Pitfall | Something that went wrong, and what we did about it |
| Comparison | OKF next to another approach |
| Playbook | Steps to follow in order |
| Reference | Facts to look up: terms, keys, settings |
| Policy | A rule this bundle follows |

The checker reads the list from configuration:

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

When a page uses a type outside the list, the message carries the whole vocabulary and says where a new type would go, so the writer can pick an existing type or add one without searching:

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

Adding a type is one change that touches three places: the table, the line in the writing rules, and any check that depends on the type. Splitting them lets the rules describe a type the checker rejects, or the checker accept a type nobody has explained.

Types also fall out of use. When a group of design pages moved to a different tool, their types stayed in the table so the remaining pages still pass, and the writing rules mark them as not for new pages. Today our table has 12 types. About 1,700 pages in the checked bundles use 7 of them, and 5 have no pages at all. The table has not changed since we created it.

## What a table changes for a writer

We gave LLM writers 20 pages of this guide, each as a title and first paragraph, and asked for the `type` of each. The pages covered all eight types in the table above. Every writer saw the specification's sentence on `type` with its examples, and nothing else about types: no other pages and their types. Half the writers also got the table and were told to choose from it. Eight writers ran in each condition, each with the pages in a different order.

| | Without the table | With the table |
|---|---|---|
| Types outside the table (of 160) | 56 (35%) | 0 |
| Different type names used | 18 | 8 |
| Different types given to one page by eight writers (average) | 2.75 | 1.30 |
| Same type as the page actually has (of 160) | 58 (36%) | 105 (66%) |

Without the table, the names drifted in the way the table is meant to stop. One comparison page got five names from eight writers: `Analysis`, `Comparison`, `Experience Report`, `Explanation` and `Finding`. Pages explaining an idea got `Concept`, `Explainer`, `Explanation`, `Reference` and `Specification`. Pages of steps got `Guide` twelve times and never `Playbook`, although the specification's sentence names it. With the table, every type was one of the eight. The difference in types outside the table is far larger than chance (p < 0.001). With the table, the eight writers gave fewer different types to the same page on 11 of 20 pages, and more on 2.

The table fixes the names, not the judgement. Even with it, a third of the types differed from the ones the pages actually carry.

An earlier test showed when the drift stays small. Writers who also saw three neighbouring pages with their types reused those types: 4 of 60 types (7%) were outside the table, all near-synonyms such as `Guide`. Writers in a real bundle often cannot see such neighbours, because they work in another directory or at another time.

## One vocabulary per bundle

Later we brought in a traceability tool that has its own fixed type names, such as `Requirement` and `Detailed Design`, and checks them against document identifiers. We expected its vocabulary and ours to collide in a shared bundle, so we kept its documents in a separate bundle with its own checker. The two lists do overlap in meaning: about 220 of our pages are `Decision` and about 260 of the tool's are `Decision Record`, and our `Playbook` sits next to its `Operations Guide`. In one bundle, a reader filtering by type would have had to know both names. Each bundle has one vocabulary and one tool that enforces it. A page never has to satisfy two lists.

## What it costs, and when not to do it

The cost is friction each time a new kind of page appears. It needs a short decision and a three-place change before the page can merge. That friction is the point: it forces the question "is this a new kind, or a Playbook with a different name?"

Keep the restriction on the producer side only. A tool that reads other people's bundles must accept types it has never seen (OKF v0.3 §4.1, §11).

A small bundle with one writer may not need the check. The value grows with the number of writers, and with readers such as agents that filter by `type`.

## How we know

Measured, for the claim in the title: without a fixed table, writers drift to near-synonyms, and with one they do not. The test was one LLM model, 20 pages of this guide and eight writers per condition, scored by a script by exact match with the table's names. Before the runs we wrote down what would count against the claim, including fewer than 10% of types outside the table without it, and a p-value of 0.05 or more. Neither happened. The eight writers are the same model given the pages in different orders, so they are less independent than eight people. We did not test human writers, or a bundle growing over months.

The rest is experienced or reasoned. We set the table before most pages existed and have enforced it since. We have no count of rejected pages: the check runs before a commit and keeps no record. The decision to keep the traceability tool in its own bundle was anticipated: we avoided the collision rather than paying for it.

Some parts we counted, in one repository kept by a small team. A script read the type of every Markdown file with frontmatter. About 1,700 pages in the checked bundles use 7 of the 12 types. About 2,500 pages under the traceability tool use its 29 types, with the overlaps named above. About 130 pages under neither check use 18 types, and only one of those is outside both lists (a lowercase `tech`). The version history shows the table unchanged since it was created. On a copy, we changed one page's type from `Playbook` to `Runbook`: the official validator reported nothing, and our checker rejected it with the full list in the message. We found no large bundle without a vocabulary check to compare with.
