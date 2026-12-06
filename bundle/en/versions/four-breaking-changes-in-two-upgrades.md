---
type: Pitfall
title: Four breaking changes in two upgrades
description: From v0.1 to v0.3, the OKF specification made four breaking changes, two in each upgrade. Before 1.0 that is allowed, so keep frontmatter to the keys that have stayed stable and pin the version you target.
tags: [versions, breaking-changes, adoption]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Four breaking changes in two upgrades

OKF is not at 1.0. It went from v0.1 to v0.3, and each upgrade broke two things. If you adopt it now, plan for the next break: keep your frontmatter to the keys that have not moved, and record which version, and which text of it, you follow.

## What happened

![OKF made four breaking changes across two upgrades before 1.0, two in each upgrade.](okf-version-timeline.svg)

The specification's own change lists name the breaking changes. From v0.1 to v0.2 (OKF v0.3 Appendix B.1):

1. **`generated.at` replaced `timestamp`.** A consumer may fall back to the old `timestamp` when `generated` is missing.

   ```yaml
   # v0.1
   timestamp: "<when the content last changed>"
   # v0.2 and later
   generated: { by: writer-agent/1.0, at: "<when the content last changed>" }
   ```

2. **Frontmatter `sources` replaced the `# Citations` list in the body.** A consumer may still parse an old `# Citations` section.

From v0.2 to v0.3 (OKF v0.3 §13.1):

3. **A path field without a leading `/` resolves from the directory of the file that contains it.** A bare path written from the bundle root, as v0.2 examples did, no longer resolves. For bundles that declare 0.2 or earlier, or no version, a consumer may try the bundle root as a fallback (OKF v0.3 §6.2).

   ```yaml
   # in the file guides/deploy.md
   superseded_by: guides/deploy-v2.md     # v0.2 reading: from the bundle root
                                          # v0.3 reading: guides/guides/deploy-v2.md
   superseded_by: deploy-v2.md            # v0.3: from this file's directory
   superseded_by: /guides/deploy-v2.md    # both versions: a leading / means the bundle root
   ```

4. **The trust tier comes only from current verifications.** A `verified` event counts only if its time is at or after `generated.at` (OKF v0.3 §5.3). A page edited after a human review drops from human-reviewed. There is no fallback.

v0.3 also added `superseded_by`, `title`, `description` and `license` in the bundle-root index, and rules for `x-` extension keys (OKF v0.3 §13.3). It clarified several rules without breaking them, including the timestamp format and how links and paths resolve (OKF v0.3 §13.2).

None of this breaks the rules. Before 1.0, a minor version may contain breaking changes, as long as the changes section lists each one (OKF v0.3 §12). The specification does not say when 1.0 will come or what it requires.

## What we did

Some of our bundles were written to v0.2, and we moved them to v0.3.

- **We pinned the version.** Each bundle's root `index.md` declares `okf_version: "0.3"`, and our checker fails if the value is different. Raising it is a deliberate change.
- **We kept hand-written frontmatter to three keys.** Pages that people and agents write by hand carry `type`, `title` and `description`. None of the four breaking changes touched them, so those pages needed no edit when the version changed. Pages that our traceability tool writes also carry `generated` and `sources`, so the changes could reach them.
- **We reread the vocabulary at each upgrade.** When the version goes up, we review our type list and required keys against the new text.
- **We record the commit, not only the version number.** On the day v0.3 dropped its draft label, the sentence defining keywords such as MUST and SHOULD was also removed from the text. The specification says that after a version is released, a change to its normative text requires a new version (OKF v0.3 §12). The specification did not say whether that edit counts as a change to normative text. Recording the commit you read makes the question answerable later.

```yaml
# bundle-root index.md
---
okf_version: "0.3"
title: Operations handbook
description: How our services are deployed, monitored and recovered.
---
```

## What it costs, and when it matters less

The churn was one reason we first decided not to adopt: the cost of following the format arrived before any measured benefit (see [Measure before you adopt](../adopt/measure-before-you-adopt.md)). Every upgrade costs a review of your vocabulary, your checker, and any page that uses path fields or verifications.

If your pages use only `type`, `title` and `description`, the four changes would not have touched them. The breaks fell on `sources`, path fields and trust tiers. The more of those you use, the more each upgrade costs you.

## How we know

This is `experienced`. We moved our own bundles from v0.2 to v0.3. The list of four changes is taken from the specification's change sections (OKF v0.3 Appendix B.1 and §13.1), not from our own count. The v0.3 dates come from the specification repository's public commit history.

One part is measured: how many of our pages the v0.2 to v0.3 changes can reach. Across about 4,200 pages, we counted once which ones use a path field without a leading `/` or carry a `verified` event. About 830 (20%) do, almost all in two bundles that our traceability tool writes. About 500 (12%) use no specification key beyond `type`, `title`, `description` and `tags`. None of our relative paths resolves today only from the bundle root, so none is left in the v0.2 reading. These are counts of pages the changes could reach, taken after the upgrade. We did not reconstruct how many pages needed an edit at the time; the one upgrade commit we checked changed six files, one of them a page.
