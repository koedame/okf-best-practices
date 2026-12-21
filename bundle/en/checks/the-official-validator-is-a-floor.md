---
type: Practice
title: "OKF official validator: passing the official validator is the starting point"
description: "Is passing the official OKF validator enough? It found every one of our 14 bundles conformant and pointed us to 11 real link errors, which we fixed. The problems that actually cost us time came from rules the specification leaves to each team, so those need checks of your own."
tags: [checks, validation, conformance]
x-okfbp-nav-title: "The official validator is a floor"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF official validator: passing the official validator is the starting point

Run the official validator, fix what it finds, and keep it green. Then expect your real problems to come from somewhere it does not look: the rules your team added on top of the specification. In our bundles, the validator did its job and found real errors. Every incident that cost us time was in our own rules.

## What the official validator checks

The validator that ships with the specification's repository checks conformance as the specification defines it, and reports other findings as warnings and informational notes. Conformance is deliberately small. A bundle conforms when every `.md` file's frontmatter parses as a YAML mapping and the reserved files `index.md` and `log.md` follow their sections ([OKF v0.3 §11](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)). Only `type` is required on a concept (§4.1).

That is by design. The specification leaves most choices to each team: which types exist, which keys besides `type` are required, what a description must say, when a page counts as stale.

## What we ran and what it found

We ran the official validator on all 14 of our bundles.

- **Errors: 0.** All 14 bundles were conformant.
- **Findings we fixed: 11.**
  - 10 `superseded_by` values written as paths from the repository root, which do not resolve inside the bundle. The specification resolves them from the page's directory or from the bundle root with a leading `/` (§6, §6.2). One of them also pointed at a file name that did not exist.
  - 1 link that only worked inside another system's web interface, not inside the bundle.

  We also added the `superseded_by` rule to our own checker, so it is stopped before the validator would see it.
- **Findings we kept on purpose: about 3,000.** Each class is a choice we wrote down:

| Finding | About | Where | Why we kept it |
|---|---|---|---|
| `sources` entry without `resource` | 1,500 | a library of reference cards | the cards' `sources` has its own shape, read by their own script |
| key without the `x-` prefix (informational) | 1,100 | about 1,000 on the same cards, the rest in one other bundle | rewriting their frontmatter was not worth the risk |
| `.md` file that is not a concept | 340 | templates, generated output | listed in an exclusion table with reasons; the specification asks validators to warn (§3.2) |
| footnote without a matching `sources` entry | 17 | how-to pages | ordinary Markdown footnotes; we use `sources` only on design pages |

We later ran a second, community-maintained validator on six of the bundles. All six were conformant; its only warnings were the same generated files already excluded on purpose. It checks a few things our own checker does not (expired `stale_after`, timestamps without an offset, comma-separated `tags`); those found nothing in the bundles we ran it on.

We did not add the official validator as a second gate in our pipeline. With zero errors and its one class of real findings now covered by our checker, it would have added a YAML library dependency and a second checker to maintain, for nothing it was still catching. If it starts finding real problems again, we will add it.

If you run both, keep them as separate steps, so a failure says whether the specification or your own rules were broken:

```yaml
# .ci/docs.yml (illustrative)
docs-conformance:          # the specification's rules
  run: python3 -I vendor/okf/validate.py docs/ --json
  on: [pull_request]
docs-house-rules:          # the rules your team added
  run: ./tools/check-bundle docs/
  on: [pull_request, push_to_main]
```

## Where the problems actually came from

The incidents that cost us time were all in rules the specification does not have:

- Pages describing configuration files went unstamped and the main branch stayed red for 2 hours 39 minutes ([Unstamped changes break main](unstamped-changes-break-main.md)).
- A rule that every test must be linked to a design stopped unrelated work ([Don't block unrelated work](dont-block-unrelated-work.md)).
- Our tool that rewrites frontmatter broke four hand-written YAML forms. Only a round-trip test on real bundles exposed it; the conformance of the input says nothing about what a tool will do to it ([Keep every byte you did not touch](../extensions/preserve-what-you-did-not-touch.md)).
- A `type` copied from a template was left as `Template` ([Template type left behind](../frontmatter/template-type-left-behind.md)).

None of these is a conformance failure. A validator for the specification cannot know your stamp rule, your type vocabulary or your linking policy.

## What it costs, and when this does not apply

Running the official validator needs a Python environment with a YAML library. The first run asks for decisions: for each class of warning, fix it or keep it, and write the reason down where the next person will find it.

If your team adds no rules beyond the specification, the validator is the whole check, and that is a fine place to be.

Your own rules are a floor only where they have something to check. In twelve small project bundles (4 to 11 documents each), the official validator found every bundle conformant, and every one of our 12 house rules had 0 documents it applied to, because the bundles held only notes and security records. In six of them both checks stayed green for 8 days and confirmed nothing ([Zero subjects is not a pass](zero-subjects-is-not-a-pass.md)). In another small bundle, one page carried a `status` outside the specification's three values (OKF v0.3 §5.4), and our own checker reported nothing about it at the time; it has since gained a warning for such values.

## How we know

We measured it: one run of the official validator over 14 bundles, plus one run of a community validator over six of them. The counts above are from those runs, rounded. The list of incidents comes from our own records over the same period. Later we ran the official validator and our own checker once each on the twelve small project bundles: all conformant, and a status report showing each of the 12 house rules at 0 of 0. Your bundles will produce different warnings; run the validator on yours before deciding what to keep.
