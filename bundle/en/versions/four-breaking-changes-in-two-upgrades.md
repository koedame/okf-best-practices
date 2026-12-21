---
type: Pitfall
title: "OKF v0.3 breaking changes: four listed breaking changes in two upgrades, and one unlisted"
description: "What broke between OKF v0.1 and v0.3: the specification lists four breaking changes, two in each upgrade. Comparing the text of each version, we found the same two in the first upgrade and one more in the second, which the list calls a clarification. Before 1.0 that is allowed, so keep frontmatter to the keys that have stayed stable and pin the version you target."
tags: [versions, breaking-changes, adoption]
x-okfbp-nav-title: "Breaking changes in two upgrades"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF v0.3 breaking changes: four listed breaking changes in two upgrades, and one unlisted

OKF is not at 1.0. It went from v0.1 to v0.3, and the specification lists two breaking changes for each upgrade. When we compared the text of all three versions ourselves, we found the same two in the first upgrade and a third one in the second. If you adopt it now, plan for the next break: keep your frontmatter to the keys that have not moved, and record which version, and which text of it, you follow.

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

Measured, for the claim in the title. For both upgrades, we did not rely on the change lists. We read every sentence with a normative keyword, classified each one, and only then compared our result with the lists.

For v0.1 to v0.2, we paired each of the about 25 normative sentences in v0.1 with the v0.2 text. Two rules broke: changes 1 and 2. The rest were kept, reworded, or made stricter only for consumers, such as a MUST NOT where v0.1 said SHOULD NOT. The v0.1 text survives in the history of the public repository where the specification was first published.

For v0.2 to v0.3, we read every changed normative line between the final v0.2 text and the v0.3 text, about 90 lines. That found changes 3 and 4, and change 5.

We then built small bundles, one for each candidate change and one control with only `type`, `title` and `description`. We ran them through the official code of each version: the code published with v0.1, the v0.2 reference agent, and the v0.3 reference agent, validator and scanner. We declared each bundle's version as the older one, the newer one, and none. The control showed no difference between v0.2 and v0.3. The others showed the differences described above.

Two findings sit outside the count. The code published with v0.1 rejected any concept without `timestamp`, although the v0.1 text calls it optional, so even our control failed there. And v0.1 let producers add any key. A bundle that used `status`, `verified` or `stale_after` with a meaning of its own is read differently by the v0.2 and v0.3 tools. We count neither, because neither breaks a rule the v0.1 text set. Another reader might sort these edge cases differently, so your count could differ by one or two.

What remains experience is the upgrade itself. We moved one of our bundles from v0.2 to v0.3 by hand; the others were created at v0.3. The v0.3 dates come from the specification repository's public commit history. The advice to keep frontmatter to stable keys and pin the version is our reasoning from these counts.

We also counted once how many of our pages the v0.2 to v0.3 changes can reach. Across about 4,200 pages, we counted which ones use a path field without a leading `/` or carry a `verified` event. About 830 (20%) do, almost all in two bundles that our traceability tool writes. About 500 (12%) use no specification key beyond `type`, `title`, `description` and `tags`. None of our relative paths resolves today only from the bundle root, so none is left in the v0.2 reading. These are counts of pages the changes could reach, taken after the upgrade. We did not reconstruct how many pages needed an edit at the time; the one upgrade commit we checked changed six files, one of them a page.
