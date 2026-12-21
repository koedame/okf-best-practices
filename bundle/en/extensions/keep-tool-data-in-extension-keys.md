---
type: Practice
title: "OKF x- extension keys: tool values under plain keys that a later spec version defined drew a validator warning 4 times in 4, and under x- keys 0 in 4; about 620 non-OKF frontmatter blocks had no such key"
description: "Where a tool should keep its data in OKF frontmatter: in x-<producer>- keys, with standard keys only for what they mean in the specification. Any OKF consumer can then read your pages, and no future specification version can collide with your keys. On copies, a later version's meaning overrode plain keys; in real files from other tools, we found no such collision yet."
tags: [extensions, frontmatter, tools]
x-okfbp-nav-title: "Tool data in x- keys"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF x- extension keys: tool values under plain keys that a later spec version defined drew a validator warning 4 times in 4, and under x- keys 0 in 4; about 620 non-OKF frontmatter blocks had no such key

If a tool writes its own data into frontmatter, put all of it under `x-<producer>-` keys. Use the standard keys only for what the specification defines them to mean. A consumer that has never heard of your tool can then read every page, and your keys cannot collide with a future version of the specification. That advice is reasoned from the specification. What we measured is what a validator does with a plain key that a later version defined, and how often such keys turned up in real files.

## What the specification guarantees

Three rules make this safe (all from [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)):

- "Future OKF versions will not define keys that start with `x-`." Producers SHOULD name their own keys `x-<producer>-<name>` (§4.1).
- Consumers MUST NOT reject a concept because of a key they do not know (§4.1, §11).
- A producer that changes an existing file MUST keep the keys it does not know (§4.1).

A key without `x-` has none of the first guarantee. If you invent `owner:` or `links:` today, a later version may define the same name with a different meaning, and your pages will then say something you did not intend.

## What we did

Our traceability tool writes a lot of frontmatter: links between documents with a relation type, the fingerprint of each linked document at the time it was last checked, the code paths a document describes, and the version of the tool's document shape. Its interface lists a few dozen keys. Every one of them starts with the tool's prefix. The only other thing it adds is one marker comment in the body.

From the standard keys, it writes only four, and only with their specification meaning: `generated`, `verified`, `status` and `superseded_by` (§5.2, §5.4).

```yaml
---
type: Module
title: Export pipeline
description: Turns stored records into the nightly export files.
status: stable
generated:
  by: team:acme
x-acme-paths: [src/export/]
x-acme-relations:
  - type: implements
    target: REQ-0012
    checked_fingerprint: 9b2e41c07d5a3f18
x-acme-fingerprint: 4c7d0e9a12b3f655
x-acme-shape-version: "3"
---
```

We split the tool's keys into two groups and wrote the split down:

- **Keys a person writes**: the relation type, the target, the code path. A person edits them by hand.
- **Keys the tool writes**: the fingerprints, the checked fingerprint of each target, `generated`, `verified`. Nobody edits them by hand; the tool rewrites them when something is confirmed.

That split is not in the specification. It exists so a reviewer can tell from a diff whether a person changed meaning or a tool recorded a check.

## A contrast from the same repository

Not all of our pages follow this. A library of about 1,000 reference cards uses plain keys such as `id` and `name`, written before we adopted OKF and read by a script of their own. The official validator reports one informational finding per card, about 1,000 in all, covering about 7,300 uses of plain keys. We left them, because rewriting the cards' frontmatter was not worth the risk to the script that reads them ([Add keys without breaking existing ones](../frontmatter/add-keys-without-breaking-existing-ones.md)). They are valid OKF. They are also exactly the keys a future version could collide with.

## What it costs, and when not to do it

- Keys get longer. `x-acme-relations` is less pleasant to type than `relations`.
- Generic tools see your keys but do not understand them. A viewer that draws the bundle graph will not draw an edge from `x-acme-relations`. If a relationship matters to readers who do not run your tool, put it in the body as an ordinary link too; see [Generic tools ignore your extensions](../limits/generic-tools-ignore-your-extensions.md).
- You still need to choose the producer name well; see [Choose your prefix early](choose-your-prefix-early.md).

If a standard key already means what you want, use it instead of inventing an extension. Do not write `x-acme-deprecated: true` when `status: deprecated` exists (§5.4).

If you have existing frontmatter with plain keys that other scripts read, you do not have to rename them to adopt OKF. Leave them, and use `x-` for everything new.

## How we know

Measured, for the claim in the title. The collision counts and the validator runs below are what the title reports. The advice itself is an argument from the specification: we designed our tool this way from the start, so we have no "before" to compare with. The key count comes from our own interface list.

The reference-card figures are measured: we ran the official validator once over every bundle we keep. The bundles our tool writes, about 3,400 pages, produced no findings for plain keys. The cards produced one finding each, about 1,000, for about 7,300 uses of 8 plain key names. None of those names is a top-level key the specification defines today, although one, `id`, is already used inside `sources` entries (OKF v0.3 §5.1). That shows the state of our bundles, not the central claim, which is about what a future version may do.

We also replayed the specification's history against our files. Two version bumps added 12 top-level keys, such as `status`, `generated`, `verified` and `sources`. We took about 400 frontmatter blocks that are not OKF pages: files from third-party packages, and files we wrote without an OKF tool, such as agent definitions and site pages. None used a plain key with any of those 12 names. Neither did the about 40 key names our tool uses, once their prefix is removed. So in our files, the collision the rule guards against would not have happened yet. We then widened the replay to every Markdown file that other people's packages had left on one machine: about 2,700 files, about 220 of them with frontmatter. None used a plain key with any of the 12 names either. Those blocks are mostly issue templates, manual pages and agent definitions, a narrow mix.

What a collision would do we checked on copies, one run each. We put four tool values under plain keys that the specification later defined, such as `status: checked` and `verified: true`. The official validator read each one with the specification's meaning and warned that a consumer would ignore it or treat the page as not current: 4 of 4. The same four values under `x-` keys drew no warning, and neither did a fifth key whose name the specification does not define: 0 of 5. These were values we made up, not collisions that happened. So the mechanism is real, and in the files we could count it has not been triggered. Those files are a narrow sample. To measure how often it happens, we would count plain keys with those 12 names in the frontmatter of about 1,000 public documentation sites and decision records, where `status` and `sources` are common, and check that the validator misreads them.
