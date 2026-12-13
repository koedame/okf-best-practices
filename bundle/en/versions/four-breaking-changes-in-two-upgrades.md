---
type: Pitfall
title: Four listed breaking changes in two upgrades, and one unlisted
description: From v0.1 to v0.3, the OKF specification lists four breaking changes, two in each upgrade. Comparing the v0.2 and v0.3 text, we found one more that the list calls a clarification. Before 1.0 that is allowed, so keep frontmatter to the keys that have stayed stable and pin the version you target.
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "Breaking changes in two upgrades"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Four listed breaking changes in two upgrades, and one unlisted

OKF is not at 1.0. It went from v0.1 to v0.3, and the specification lists two breaking changes for each upgrade. When we compared the v0.2 and v0.3 text ourselves, we found a third one in the second upgrade. If you adopt it now, plan for the next break: keep your frontmatter to the keys that have not moved, and record which version, and which text of it, you follow.

## What happened

![The OKF specification lists four breaking changes across two upgrades before 1.0, two in each upgrade.](okf-version-timeline.svg)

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

### One change the list does not name

We compared the v0.2 and v0.3 text sentence by sentence, looking for any rule that makes a valid v0.2 bundle invalid or read differently. Besides changes 3 and 4, we found one.

5. **Files and directories whose names start with `.` are no longer part of the bundle** (OKF v0.3 §3.2). v0.2 said that every `.md` file other than `index.md` and `log.md` is a concept. A concept kept in a directory such as `.drafts/` is now skipped, whatever version the bundle declares. The official v0.3 validator says nothing, and the official scanner lists one concept fewer.

v0.3 lists this as a clarification (OKF v0.3 §13.2). The specification defines a breaking change in terms of fields and values (OKF v0.3 §12), and this rule is about files, so it can be read either way. We count it because a consumer reads the same v0.2 bundle differently.

Two more changes sit at the edge, and we did not count them. The official v0.3 validator rejects a `log.md` that has frontmatter, which v0.2 did not mention. A `verified` event without `at` used to give its tier and is now ignored, but v0.2 already described every event as having both keys.

v0.2 also changed after its release. Its first text defined `stale_after`, `last_modified` and `usage_window` as dates. A later edit of the same version made them date-times with an offset. v0.3 accepts date-only values again, with a fixed meaning (OKF v0.3 §13.2).

v0.3 also added `superseded_by`, `title`, `description` and `license` in the bundle-root index, and rules for `x-` extension keys (OKF v0.3 §13.3). It clarified several rules without breaking them, including the timestamp format and how links and paths resolve (OKF v0.3 §13.2).

None of this breaks the rules. Before 1.0, a minor version may contain breaking changes, as long as the changes section lists each one (OKF v0.3 §12). The specification does not say when 1.0 will come or what it requires.

## What we did

One of our bundles was written to v0.2, and we moved it to v0.3. The others were created at v0.3.

- **We pinned the version.** Each bundle's root `index.md` declares `okf_version: "0.3"`, and our checker fails if the value is different. Raising it is a deliberate change.
- **We kept hand-written frontmatter to three keys.** Pages that people and agents write by hand carry `type`, `title` and `description`. None of the listed breaking changes touched them, so those pages needed no edit when the version changed. Pages that our traceability tool writes also carry `generated` and `sources`, so the changes could reach them.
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

If your pages use only `type`, `title` and `description`, and none sits in a directory whose name starts with `.`, none of these changes would have touched them. The breaks fell on `sources`, path fields, trust tiers and where a concept may live. The more of those you use, the more each upgrade costs you.

## How we know

This is `experienced`. We moved one of our bundles from v0.2 to v0.3 by hand; the others were created at v0.3. The v0.3 dates come from the specification repository's public commit history.

Part of the headline is measured. For v0.2 to v0.3, we did not rely on the change list. We read every changed sentence with a normative keyword between the final v0.2 text and the v0.3 text, about 90 lines, and classified each one before comparing with the list. That found changes 3 and 4, and change 5.

We then built small bundles, one for each candidate change and one control with only `type`, `title` and `description`. We ran each through the official v0.2 reference agent and the official v0.3 reference agent, validator and scanner, declaring 0.2, 0.3 and no version. The control showed no difference. The others showed the differences described above.

We could not do the same for v0.1 to v0.2, because we found no copy of the v0.1 text. Changes 1 and 2 are still taken from the specification's list (OKF v0.3 Appendix B.1), so the page stays at this level.

One part is measured: how many of our pages the v0.2 to v0.3 changes can reach. Across about 4,200 pages, we counted once which ones use a path field without a leading `/` or carry a `verified` event. About 830 (20%) do, almost all in two bundles that our traceability tool writes. About 500 (12%) use no specification key beyond `type`, `title`, `description` and `tags`. None of our relative paths resolves today only from the bundle root, so none is left in the v0.2 reading. These are counts of pages the changes could reach, taken after the upgrade. We did not reconstruct how many pages needed an edit at the time; the one upgrade commit we checked changed six files, one of them a page.
