---
type: Pitfall
title: About a quarter of our log said nothing changed
description: About a quarter of the entries in our structural log recorded a fingerprint refresh with no change in content, and in about one in seven no page text changed at all. The same few pages appeared again and again. Separately, 20 lines sat above the first date heading, where neither our format check nor the official validator looked. Version-control history had the same problem at a larger scale; in about 20 project bundles, 58% to 96% of commits were automatic tool updates.
tags: [log, fingerprints, checks]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# About a quarter of our log said nothing changed

A log is useful when each line says something changed. In ours, about one in five entries said a page was re-confirmed with no change in what it says when we first counted, and about a quarter when we counted again more carefully. The real changes were still there, but a reader had to skip the noise to find them.

## What happened

Our design pages carry a fingerprint of the configuration files they describe. When a configuration file changes, the fingerprint no longer matches and the tests fail until someone rereads the page and refreshes the fingerprint. That is the point of the design: a page cannot silently fall out of step with what it describes.

The fingerprint covered the raw file, so any change failed the tests, including a change to a comment or one added line that did not affect what the page says. When we made that decision, we expected this and judged that rereading a page was a small cost. The decision did not weigh the log: each refresh was a structural change under our rules, so each one got a log line.

Our first count searched the log for one phrase and found about 55 of roughly 270 lines (21%). For this page we counted again. We searched every entry for all the phrases we had used for a refresh without a content change, and read each match:

| Entries in the log | Count | Share |
|---|---|---|
| All entries | about 280 | |
| Record a fingerprint refresh with no content change | 70 | 25% |
| ...and changed no page text at all | 42 | 15% |
| ...and also edited other pages | 28 | 10% |

The "no page text at all" entries record a change to a configuration file or code, and then that the pages describing it were reread and needed nothing. The mixed entries edit one page and list several others that only got a refresh.

We ran the same count at each of the roughly 290 versions of the log. The share was under 8% in the first few days, rose to a peak of 36% about a week in, and fell back to about 25% as later entries carried more real changes. Of the entries added in the last nine days, 18% still recorded a refresh with no content change.

The same pages appeared again and again. The 70 entries name 24 pages by identifier. One page appears in 16 of them, and 30 of the 70 (43%) name at least one of the same five pages. Some entries name pages by description instead of identifier, so the real repetition is higher than these numbers show.

![Our first count: about one in five log lines recorded no change in content.](log-noise.svg)

The noisy lines looked like this:

```markdown
* **Update** Refreshed the fingerprint of the session page; content unchanged.
* **Update** Refreshed the fingerprint of the session page after a comment-only change to its config file.
```

## A second problem in the same file

When we read the log closely, we found 17 lines above the first date heading. When we counted again for this page, there were 20. Each one was written on a day later than the first heading below it: writers kept adding new entries at the top of the file without opening a new date heading. The first stray line appeared one day after that heading, and their number grew on 7 different days. The [specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) requires date headings (OKF v0.3 §9), and an entry outside any heading has no date a reader can trust.

Our format check passed the file. It verifies that headings are dates and that they run newest first. It does not look at lines before the first heading. The official validator behaves the same way. We ran both on a copy of the log three ways:

| Change to the copy | Lines above the first heading | Official validator | Our checker |
|---|---|---|---|
| None | 20 | nothing reported | nothing reported |
| One more line above the first heading | 21 | nothing reported | nothing reported |
| First two date headings swapped (control) | 20 | warning on heading order | error on heading order |

Both checks catch headings out of order. Neither reports entries that sit outside every heading.

## What we did, and what is still open

We kept rereading mandatory. A refresh without reading the page would defeat the fingerprint. Later we moved the design pages onto one fingerprint mechanism shared with our other tools; see [one fingerprint mechanism](../staleness/one-fingerprint-mechanism.md). The practice of logging content-free refreshes stayed. This pitfall is not fixed.

Two changes would address it. We have not made either yet, so treat them as untested:

- Fingerprint normalized content instead of raw bytes, so a comment-only change does not fail the tests. See [fingerprint normalized content](../extensions/fingerprint-normalized-content.md).
- Do not log a refresh that changed no content. The fingerprint already records that the page was checked; the log can be kept for changes in meaning.

For the second problem, the check should reject any non-blank line above the first heading and say where it belongs:

```python
lines = log_path.read_text().splitlines()
first = next((i for i, line in enumerate(lines) if line.startswith("## ")), len(lines))
stray = [line for line in lines[:first] if line.strip()]
if stray:
    print(f"{log_path}: {len(stray)} lines above the first date heading. "
          f"Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)")
```

```text
design/log.md: 20 lines above the first date heading. Move each under a '## YYYY-MM-DD' heading for the day it happened (OKF v0.3 §9)
```

## The same noise in version-control history

Most of our project bundles keep no log, so their record of change is the commit history. We counted about 20 of them, and the history had the same problem as our log, at a larger scale.

Our traceability tool records, in one small file per bundle, which tool version the bundle was last upgraded to. A scheduled job takes each new tool version once its tests pass, runs the upgrade in every bundle, and commits the result. Over eight days the tool went through 90 minor versions in 109 upgrade commits. In most bundles each of those commits changed one line: the recorded version.

| Bundles | Commits that were automatic tool updates |
|---|---|
| Six small bundles, 4 to 9 documents each | 92% to 96% |
| Six more small bundles, 9 to 11 documents each | 89% to 91% |
| Seven bundles with 8 to about 1,400 documents | 58% to 93% |
| A new bundle of about 210 documents, where upgrades also rewrote documents | 41% |
| A bundle one day old | 1 of 9 |

In 19 of the 21 bundles, 58% to 96% of the commits were these updates. In the twelve small bundles, the updates changed no document at all; only the version file changed.

This made the history misleading from outside:

- **Commit counts do not show activity.** In one small bundle, 109 commits touched it and none was written by a person for the bundle. In another, the code had not changed for a month before the bundle was created; 107 of its 114 commits were tool updates.
- **Updates continue after the work stops.** In a bundle for a project with a physical device, all non-automatic commits fell on its first two days. For the five days after that, every commit was a tool update. Its history looks alive.
- **Real changes are hidden among the updates.** The six smallest bundles had 4 to 20 commits that changed content, spread among about 105 updates.

One thing helped. Because the upgrade changed only the version file, which sits outside the documents directory, a history limited to the documents directory shows no updates at all. We have not changed how the version is recorded, so this is a reading habit, not a fix.

## When to watch for this

Any rule that forces a log line for a mechanical event will fill the log with that event. If you pair fingerprints with a log, decide up front which events count as a change in meaning. A mark that says "only trivial" has its own risk when used on a real change; see [trivial stamps hide real changes](../trust/trivial-stamps-hide-real-changes.md).

## How we know

We measured this on one log kept by a small team, about 300 lines at the time of the count.

- Content-free entries: we searched every entry for each phrase we had used for a refresh without a content change, then read all 70 matches and split them into entries that changed no page text and entries that also edited pages. The search alone misfiled 8 of the 70; the numbers above are after reading. Entries worded in a way we did not search for are missed, so the true share may be higher. The first count (about 55, 21%) used a single phrase.
- Trend: the same search, run at every version of the log in its history.
- Lines above the first heading: counted by a script at every version, and dated from the version history of each line.
- Checks: one run each of our checker and the official validator on copies with the three changes in the table.

- Version-control history: for each of about 20 project bundles, every commit that touched the bundle, classified by subject line and by the files it changed. An automatic tool update is a commit whose subject names a tool upgrade; for the twelve small bundles we also checked that the version file was the only file it changed. One pass, at one point in time, about eight days after most of the bundles were created.

The shares depend on how a team words its log entries and on how often its configuration files change. The shares in the history depend on how often the tool released and how much the bundle changed for other reasons. We have not measured how much time the noise costs a reader.
