---
type: Pitfall
title: "OKF stale_after dates: a date-only stale_after is a different moment to each reader, so write the offset"
description: "How should you write stale_after in OKF? OKF v0.3 reads stale_after 2027-03-31 as midnight UTC. Seven of the 15 ways of parsing it that we ran read it as local midnight instead, and an LLM agent without the specification kept the whole named day fresh, wrong on 15 of 30 boundary checks. Write a quoted date-time with an offset, at the moment you mean."
tags: [trust, staleness, lifecycle, yaml]
x-okfbp-nav-title: "Date-only deadlines"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF stale_after dates: a date-only stale_after is a different moment to each reader, so write the offset

A bare date such as `2027-03-31` names a day, and a day starts at a different moment in every time zone. OKF v0.3 fixes the meaning as midnight UTC, but common parsers and agents do not know that rule. A date-time with an offset meant the same moment to every reader we tried.

## What happened

The meaning of a date-only timestamp moved twice. The v0.2 text gave no time zone for it. After that release, the text was changed to require a date-time with an offset. v0.3 accepts a date only again and says it means the start of that day in UTC, while a date-time without an offset stays invalid (OKF v0.3 §5, §13.2).

The reference implementation in the OKF repository followed the same path. Its staleness check first compared the reader's local calendar date. The stricter version then skipped any value without an offset, so a date-only `stale_after` never made a page stale. The v0.3 version reads it as midnight UTC and treats a malformed value as stale.

The specification is clear now, but a date-only value is still easy to write. The OKF repository's page-writing template asks for `stale_after` as a date at the end of the review cycle, though the same material notes that a date means 00:00 UTC. A person who types `2027-03-31` there may well mean "good through March 31", which is not what v0.3 says.

## Why it happens

A date has no time of day, so every reader fills one in. The standard libraries of Python and Ruby, PyYAML, Psych and GNU date fill in local midnight. JavaScript's `Date` fills in midnight UTC for a date only, but local time for a date-time without an offset.

YAML adds a second step. A YAML 1.1 loader turns an unquoted timestamp into a date or time object before your code sees the string. For a date-time without an offset, two of the readers we ran gave a different moment depending only on the quotes.

The writer's intent adds a third. A page that is "valid through March 31" becomes stale at the next local midnight. The v0.3 reading is midnight UTC at the start of March 31, which is 10 to 35 hours earlier, depending on the zone.

## What we measured

We read four forms of one timestamp in six time zones, from UTC+14 to UTC−11, with 15 ways of reading it. A reader "moved" when its moment changed with the machine's time zone.

| Value | Readers whose moment moved | Readers that matched OKF v0.3 |
|---|---|---|
| `2026-12-31` | 7 of 15, by up to 25 hours | 8 of 15 |
| `2026-12-31T00:00:00` (no offset) | 13 of 15, by up to 25 hours | 0 of 15: none rejected it, although v0.3 calls it invalid |
| `2026-12-31T00:00:00Z` | 0 of 15 | 15 of 15 |
| `2026-12-31T00:00:00+09:00` | 0 of 15 | 15 of 15 |

We then ran simple staleness checks every hour from 48 hours before to 48 hours after the date, in each zone. For the date-only value, checks that compare local dates, compare strings or parse without a zone disagreed between zones in 25 of 97 hours. The stricter reference version called the page fresh at every hour after the deadline. The v0.3 version and a comparison of UTC dates never disagreed with the specification.

We asked an LLM agent whether a page was stale at given local times, eight checks per run and five runs per condition. Six checks fell on the boundary, where the v0.3 reading and a local reading differ.

| Condition | Boundary checks right | Other checks right |
|---|---|---|
| Date only, no specification text | 15 of 30 | 10 of 10 |
| Date-time with `Z`, no specification text | 30 of 30 | 10 of 10 |
| Date only, OKF v0.3 §5 included | 30 of 30 | 10 of 10 |
| Date-time with `Z`, OKF v0.3 §5 included | 30 of 30 | 10 of 10 |

All 15 wrong answers called a stale page fresh, and the five runs gave the same answers each time. Its answers matched one reading on all 30 boundary checks: the named day stays fresh until it ends in the reader's own zone. We noticed that pattern after scoring, so treat it as a description, not a tested rule.

## What we do

Write the first moment the page is stale, as a quoted date-time with an offset. If a review is due "through March 31 in Tokyo", the page is stale from the start of April 1 there:

```yaml
---
type: Runbook
title: Rotate the acme-gateway signing key
stale_after: "2027-04-01T00:00:00+09:00"
x-acme-review-cycle: quarterly
---
```

`"2027-03-31T15:00:00Z"` is the same moment and also correct. The quotes keep a YAML 1.1 loader from turning the value into an object of its own kind.

Read with one rule, the one in the specification. A date only is midnight UTC, a date-time needs an offset, and anything else is malformed and therefore stale (OKF v0.3 §5, §5.5). A checker can also refuse date-only values in pages you write yourself:

```python
def check_stale_after(page):
    raw = page.frontmatter.get("stale_after")
    if raw is None:
        return
    if not isinstance(raw, str):
        warn(page, "quote stale_after so it stays a string")
    elif DATE_ONLY.fullmatch(raw):
        warn(page, "date only means 00:00 UTC; write the moment with an offset")
    elif parse_rfc3339_with_offset(raw) is None:
        error(page, "stale_after has no offset or cannot be parsed")
```

When an agent checks staleness for you, give it the rule. With the timestamp lines of §5 and §5.5 in the prompt, the agent above was right on all 30 boundary checks.

## What it costs, and when not to do it

- **Someone has to choose a zone.** "Through March 31" means a different moment in each office. A team spread across zones has to agree whose midnight counts, or write UTC.
- **The values are longer and harder to read.** `"2027-04-01T00:00:00+09:00"` says less at a glance than `2027-03-31`, and it names the next day.
- **You cannot fix other readers.** A consumer that reads a date as local midnight stays wrong. An offset removes the case where it matters: in our runs, every reader agreed on both offset values.

If a day or two does not matter, for example a yearly review, a date only is acceptable. Expect it to expire up to 35 hours before the end of that day as you would read it. If you do not use `stale_after` at all, nothing here applies; see [stale_after or history](stale-after-or-history.md).

## How we know

This is measured on made-up values, not on our pages. None of our pages carries a `stale_after`, and the example bundles in the OKF repository use no date-only values. Of their 79 timestamps, 44 are quoted date-times with an offset, and 35 are unquoted date-times in UTC.

- **Readers.** Python 3.13.13 `datetime.fromisoformat`, PyYAML 6.0.4, Node 24.22 `Date` and `Date.parse`, js-yaml 5.5.0, yaml 2.9.1 in its default and YAML 1.1 modes, Ruby 3.4.9 `Time.parse`, Psych 5.5.0 and GNU date 9.4. Each YAML loader read the value quoted and unquoted, in six time zones.
- **Checks.** Five versions of the reference implementation's staleness check, four hand-written checks and each reader above, every hour over 97 hours in six zones.
- **Zones.** For the 10 to 35 hours, we compared the two readings in the 563 regional zones of the time zone database, leaving out its fixed-offset `Etc` entries, in December and in June. In 551 of them in December, the v0.3 reading came at least 12 hours before the end of the named local day.
- **Agent as reader.** One LLM agent, with no tools, answered 20 runs: four conditions, five runs each, eight checks per run. We fixed the answer key and the pass line before the runs. One model and one prompt are a small sample.
- **Agent as writer.** In 10 more runs, the same agent wrote `stale_after` for four "valid through" deadlines in four zones. All 40 values were date-times with an offset at the intended moment, so we found no sign that agents write date-only deadlines. Without the specification text, 12 of the 20 values had no quotes. We did not test how people write them.

We did not test Go, Java or Rust, other OKF tools, or days when clocks change. How the specification arrived at its rule is in [Breaking changes in two upgrades](../versions/four-breaking-changes-in-two-upgrades.md).
