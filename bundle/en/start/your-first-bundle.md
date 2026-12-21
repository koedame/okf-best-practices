---
type: Playbook
title: "OKF first bundle: our extension prefix was in 22 files when we renamed it after a day and a half; a prefix we adopted the next day was in about 2,100 a week later"
description: "How do you start your first OKF bundle? Start with one directory you already maintain. Add a root index.md with okf_version, give each page type, title and description after reading it, list every page in an index, and adopt five rules on the first day. The rule we added late, the extension prefix, cost a rename in 22 files; a prefix a week in use was in about 2,100."
tags: [getting-started, bundle, index]
x-okfbp-nav-title: "Your first bundle"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF first bundle: our extension prefix was in 22 files when we renamed it after a day and a half; a prefix we adopted the next day was in about 2,100 a week later

Turn one directory you already maintain into a [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md): a root `index.md`, three frontmatter keys on every page, and an index line for each page. Adopt five rules at the same time. We started with most of them, and the one we added late, the extension prefix, cost us a rename.

The title is `measured`: from version-control history we counted the files that carried each prefix on given days. The steps and the five rules are `experienced`, from migrating about 360 pages and about 1,000 reference cards into OKF v0.3. We did not time a first bundle from scratch, so this page gives no duration.

![A first bundle is one directory with a root index, three keys per page and one index line per page, checked by a validator and your own checker.](first-bundle-steps.svg)

## Step 1: Pick one directory and keep its paths

One directory becomes one bundle. Choose one people already use, such as a folder of how-to pages or design records. Do not move or rename files: other pages, scripts and links point to those paths. Add frontmatter and index lines, and leave the file layout alone. See [Migrate one directory at a time](../adopt/migrate-one-directory-at-a-time.md) and [Keep paths stable](../adopt/keep-paths-stable.md).

If your project is new and there is no directory to move, this step does not apply. The rest of the steps still do, but a bundle written from nothing fills quickly with pages that nothing checks yet. See [Start a bundle from nothing as a marked draft, and turn every check on when code and tests arrive](starting-from-nothing.md).

Pages you have not converted yet can stay where they are. A `.md` file without `type` is not a concept, and consumers skip it (OKF v0.3 §3.2). See [Mixed bundles are valid](../adopt/mixed-bundles-are-valid.md).

## Step 2: Write the root index

The bundle-root `index.md` is the only index with frontmatter. Its keys are optional, but the specification says producers should declare `okf_version` (OKF v0.3 §8.1). Quote the version so YAML reads it as a string (OKF v0.3 §4).

```markdown
---
okf_version: "0.3"
title: Acme support handbook
description: How the Acme support team onboards staff, handles tickets and uses the billing API.
license: CC-BY-4.0
---

# Acme support handbook

## Onboarding

* [First week for new support staff](onboarding/first-week.md) - The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.

## Reference

* [Billing API](reference/billing-api.md) - Endpoints, rate limits and error codes support staff use to look up a customer's invoices.
```

The root `description` is for selection: "An agent that has access to many bundles can read this sentence to select a bundle." (OKF v0.3 §8.1).

## Step 3: Add three keys to each page, after reading it

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
---
```

Write each `description` after reading the page, not from its file name. A description written without reading misleads everyone who reads the index. See [Write descriptions by reading](../frontmatter/write-descriptions-by-reading.md). If the page already has frontmatter that a tool reads, add the three keys at the top and leave the existing keys alone. See [Add keys without breaking existing ones](../frontmatter/add-keys-without-breaking-existing-ones.md).

## Step 4: Give every page an index line

Each entry is `* [Title](url) - description`, and it should carry the concept's `description` (OKF v0.3 §8). Lower-level `index.md` files have no frontmatter (OKF v0.3 §8). Split a large group into its own lower-level index rather than letting the root index grow without limit. See [Indexes grow](../index-and-log/indexes-grow.md).

## Step 5: Start the log

`log.md` takes dated headings, newest first, and no frontmatter (OKF v0.3 §9). Write one line in the same change that alters the bundle's structure. See [Write the log in the same change](../index-and-log/write-the-log-in-the-same-change.md).

```markdown
## YYYY-MM-DD

- **Update** Converted the onboarding pages to OKF concepts.
```

This step is optional in the specification, and our own use of it is narrow. Our bundle of design pages keeps a log. About 20 bundles we keep for separate projects never started one; their structural changes are recorded only in commit messages, and we found no record of a problem caused by that. If every reader of your bundle also reads its version-control history, you can skip this step and add a log later.

## Step 6: Check it

Run the validator published in the specification repository, then a check of your own rules. The validator confirms conformance. It does not know your rules. See [The official validator is a floor](../checks/the-official-validator-is-a-floor.md).

## Five rules to adopt on day one

1. **Require `type`, `title` and `description`.** The specification requires only `type` (OKF v0.3 §4.1). Without the other two, the index has nothing to show. See [Require three keys](../frontmatter/require-three-keys.md).
2. **Fix the type vocabulary in a small table.** Types are not registered centrally (OKF v0.3 §4.1), so you decide them. Change the table and the checker in the same change. Pages copied from a template can keep the template's type, so check for that. See [Fix the type vocabulary](../frontmatter/fix-the-type-vocabulary.md) and [Template type left behind](../frontmatter/template-type-left-behind.md).
3. **Every concept is reachable from an index, and the check prints the missing line.** See [Every concept reachable from an index](../index-and-log/every-concept-reachable-from-an-index.md).
4. **Choose your extension prefix now.** The specification asks for `x-<producer>-<name>` (OKF v0.3 §4.1). We renamed ours about a day and a half after we first used it, and the rename touched 22 files: 17 pages and the log of that bundle, two decision records elsewhere, and the checker and its test. A traceability tool's prefix that we adopted the next day, and never renamed, was in 32 files on its first day and about 2,100 a week later. See [Choose your prefix early](../extensions/choose-your-prefix-early.md).
5. **Enforce the rules with a check, not only a written rule.** Run it in your tests and before changes merge. A written rule alone misses the edits made while doing something else. See [Enforce with a check, not only prose](../checks/enforce-with-checks-not-prose.md).

We adopted these rules while migrating pages that already existed. One project bundle that started with no code and no tests did it differently: it began in a mode that relaxed its checks, and turned every rule on about 22 hours later, once its code and test results were linked and the checks reported no warnings. A new bundle has little for some rules to check at first; see [Start a bundle from nothing as a marked draft, and turn every check on when code and tests arrive](starting-from-nothing.md).

A rules file for a checker can be this small:

```yaml
# okf-rules.yaml, read by your own checker
required_keys: [type, title, description]
types: [Overview, Playbook, Reference, Policy, Decision]
extension_prefix: x-acme-
```

And a useful failure tells the writer the exact line to add:

```text
onboarding/escalation.md: not reachable from any index
  add this line to onboarding/index.md:
  * [Escalating a ticket](escalation.md) - When and how support staff hand a ticket to the on-call engineer.
```

## What it costs, and when to stop here

Each page you add costs one index line, and the checker is code you maintain. If your directory has a dozen pages and search already finds them, read [When not to use OKF](when-not-to-use-okf.md) before going further.

## How we know

Measured, for the claim in the title. We counted, in our repository's version-control history, the files that contained each prefix at the moment of first use, and 1, 2, 7, 14 and 21 days later. Our own prefix was in 20 files on its first day. The rename, about 34 hours after first use, changed about 35 lines in 22 files: 17 pages in the bundle, the bundle's log, two decision records that named it, and two code files. The traceability tool's prefix was in 32 files on its first day, about 290 a day later, about 2,100 after a week and about 3,300 after three weeks. Most of that growth is documents the tool generated or took in across many bundles, not one hand-written bundle growing. We did not rename that prefix, so the cost of renaming it after a week is the file count, not a measured effort.

This part we also measured: we built the example bundle from Step 2 and Step 3 (a root index, two pages, a log) and ran the official validator and the concept-listing script published with the specification. The validator reported 0 errors and 0 warnings, and the script listed both pages with their types. That shows the examples conform; it does not show that the five rules are the right ones.

Not counted, and still experience: that these five rules are the ones to start with. Rules 1, 3 and 5 were part of our decision to adopt OKF and ran through the whole migration. The index check prints the line to add, because agents writing pages forgot index entries and wrote paths the wrong way. We have not measured the time a first bundle takes.

Later we counted about 20 bundles kept for separate projects. Two parts of this page did not hold for all of them. Step 1 assumes a directory to move; three of those projects were new, had none, and wrote their bundles from nothing. Step 5 was skipped everywhere: none of those bundles has a `log.md`. The steps above are still the ones we followed for our main bundle.
