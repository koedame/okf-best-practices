---
type: Pitfall
title: "OKF YAML round trip: loading frontmatter and writing it back rewrites keys you did not touch"
description: "Why adding one OKF frontmatter key with a YAML library rewrites other keys. Loading a page's frontmatter and dumping it back changed the quoting, wrapping or order of other keys on all 158 pages we tried, and YAML 1.1 libraries also changed timestamps, yes and no, and numbers with leading zeros. To change one key, insert or replace that line; a YAML 1.2 round-trip API kept the values but not the bytes."
tags: [frontmatter, yaml, timestamps, tools, measurement]
x-okfbp-nav-title: "Round trips rewrite untouched keys"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF YAML round trip: loading frontmatter and writing it back rewrites keys you did not touch

A script that loads a page's frontmatter into a dictionary, sets one key and dumps the dictionary back rewrites every other key on the way. Some libraries change only how the values are written; others change the values themselves, and a few write timestamps in a form the specification does not allow.

## What happened

The OKF repository's commit [3dc3029](https://github.com/open-knowledge-format/open-knowledge-format/commit/3dc3029) records a bug in the reference implementation's Python code. PyYAML follows YAML 1.1, so `safe_load` turned timestamps into date and datetime objects, and `safe_dump` wrote `generated.at` back as `2026-06-30 14:00:00+00:00`. That form has a space and no `T`, so it is not one of the two timestamp forms the specification allows (OKF v0.3 §5).

The fix stopped the loader from resolving timestamps, so every value stays the string the author wrote. A later commit, [56e30af](https://github.com/open-knowledge-format/open-knowledge-format/commit/56e30af), had to keep each timestamp's original quoting on rewrite, because the rewrite was still producing diffs that only added or removed quotes. A third commit, [f07e001](https://github.com/open-knowledge-format/open-knowledge-format/commit/f07e001), turned comma-separated `tags` strings into lists, because a scalar `tags` value is one tag (OKF v0.3 §11.2).

The specification already asks for the opposite of a full rewrite: a producer that modifies an existing file should not re-serialize values it did not change (OKF v0.3 §4), and must keep keys it does not know (OKF v0.3 §4.1). We wanted to know how far each common library is from that, so we added one key to three sets of pages with five YAML libraries, several of their settings, and plain line insertion, and compared every other key before and after.

## Why it happens

**A library keeps the data, not the text.** Loading turns `"0.3"` and `'0.3'` into the same string, and drops comments. Dumping writes each value in the library's own style: its choice of quotes, its line width, its list style and, for PyYAML by default, keys sorted alphabetically. Nothing in the dictionary records how the file looked.

**YAML 1.1 reads more plain values as non-strings.** OKF frontmatter must parse as YAML 1.2 with the core schema (OKF v0.3 §4). YAML 1.1 libraries also resolve timestamps, `yes`, `no`, `on` and `off` as booleans, `0012` as the octal number 10, and `12:30` as the base-60 number 750. When such a library writes the value back, it writes `true`, `10` or `750`, and a YAML 1.2 reader now gets a different value from the one the author wrote. [What frontmatter alone could not do](../limits/what-yaml-alone-cannot-do.md) measures how far readers disagree on such values; a writer goes one step further and stores one reader's answer in the file.

**Timestamps come back in the library's format.** A library that turns a timestamp into a date object formats it again on the way out. PyYAML 6.0.4 wrote `2026-06-30 14:00:00+00:00`, Ruby's Psych 5.5.0 wrote `2026-06-30 14:00:00.000000000 Z`, and gray-matter 1.0.0 wrote `2026-06-30T14:00:00.000Z`. A date-time with `+09:00` came back from gray-matter as `05:00:00.000Z`, the same instant written in UTC.

**A YAML 1.2 writer can break YAML 1.1 readers.** The `yaml` package 2.9.1 removes quotes that YAML 1.2 does not need. On 44 of the 59 example pages it removed them from values such as timestamps, which a YAML 1.1 reader such as PyYAML then loads as another type.

## What we measured

Each writer loaded the frontmatter, added `x-acme-reviewed: done`, and wrote the page back. We then parsed both versions with the YAML 1.2 core schema and compared every key that was there before. "Value changed" means the parsed value or its type differs. "Text changed" means the value is the same but the key's lines differ.

We used three sets of pages. The 158 English pages of this guide that have frontmatter hold 1,082 keys, with no timestamps and no comments. The 59 example pages in the OKF repository's `bundles/` and `skills/` directories hold 417 keys and 79 timestamps. One made-up page holds 39 keys built to hit known traps, and two comments.

| Writer, default settings | Guide pages with only the new line changed | Example pages with a value changed | Timestamps no longer in a §5 form | Trap keys with a value changed | Comments kept |
|---|---|---|---|---|---|
| PyYAML 6.0.4 `safe_load` / `safe_dump` | 0 of 158 | 9 of 59 | 35 of 79 | 12 of 39 | 0 of 2 |
| Psych 5.5.0 with `Date` and `Time` permitted | 0 of 158 | 9 of 59 | 35 of 79 | 12 of 39 | 0 of 2 |
| gray-matter 1.0.0 (js-yaml 4.3.2 inside) | 0 of 158 | 9 of 59 | 0 of 79 | 7 of 39 | 0 of 2 |
| js-yaml 5.5.0 | 0 of 158 | 0 of 59 | 0 of 79 | 1 of 39 | 0 of 2 |
| `yaml` 2.9.1 `parse` / `stringify` | 0 of 158 | 0 of 59 | 0 of 79 | 1 of 39 | 0 of 2 |

No writer left a single guide page untouched apart from the new line. Between 503 and 664 of the 1,082 guide keys changed their text. About 300 only changed quotes, such as `"0.3"` to `'0.3'` (144 for the `yaml` package), about 200 were wrapped at 80 columns, and most of the rest were `[a, b]` lists rewritten one item per line. PyYAML with its defaults also sorted the keys of every page. The median diff for one added key was 14 to 18 lines, while the median guide page has 7 lines of frontmatter.

All the changed values were in one hand-written example bundle whose timestamps are not quoted; the generated bundles came back with no value changed. On the trap page, PyYAML and Psych changed timestamps, `yes`, `no`, `on`, `Off`, `0012`, `012` and `12:30`, and gray-matter changed timestamps and `1e3`. js-yaml and `yaml` changed only `1e3`, from the float to the integer `1000`. Psych's default `safe_load` refused the 9 pages with unquoted timestamps instead of changing them.

| Mitigation | Guide pages with only the new line changed | Example pages with any other key changed | Trap keys with a value changed | Comments kept |
|---|---|---|---|---|
| PyYAML loader without the timestamp resolver (the fix in 3dc3029) | 0 of 158 | 23 of 59 | 7 of 39 | 0 of 2 |
| PyYAML `BaseLoader` (every value a string) | 0 of 158 | 20 of 59 | 9 of 39 | 0 of 2 |
| js-yaml 5.5.0 with `CORE_SCHEMA` | 0 of 158 | 59 of 59 | 1 of 39 | 0 of 2 |
| `yaml` 2.9.1 Document API, default options | 0 of 158 | 59 of 59 | 0 of 39 | 2 of 2 |
| `yaml` 2.9.1 Document API, `lineWidth: 0` and `flowCollectionPadding: false` | 158 of 158 | 53 of 59 | 0 of 39 | 2 of 2 |
| Insert or replace the one line | 158 of 158 | 0 of 59 | 0 of 39 | 2 of 2 |

Turning off timestamp resolution in PyYAML kept every value on the example pages, but quoted every plain timestamp on the way out: the quote-only diff that 56e30af later fixed. It still turned `yes` into `true` and `0012` into `10`. `BaseLoader` made `required: true` and a count of `1240` into the strings `'true'` and `'1240'` on 3 example pages. The `yaml` Document API changed no value and kept both comments; with two options set it left all guide pages alone, but it still unwrapped long values that PyYAML had wrapped on 53 example pages. Only line insertion left every other key byte for byte on all three sets.

We also gave a coding agent the same job on a made-up bundle of 12 pages, 10 times. Every run inserted the line with `sed` and changed nothing else. In an exploratory second task, 10 more runs set `stale_after` to 180 days after `generated.at`; every run got the four values right and edited only those lines. No run loaded the frontmatter with a YAML library, so the risk we found is in load-and-dump scripts, not in the agent's own edits.

## What we did

Change frontmatter by line, not by loading and dumping it. A top-level key with a one-line value can be replaced or inserted with a few lines of code. Parse the result afterwards to check that nothing else moved.

```python
import re

def set_top_level_key(text, key, value_yaml):
    """Replace `key: ...` on its line, or add it before the closing ---."""
    lines = text.split("\n")
    if lines[0] != "---":
        raise ValueError("no frontmatter")
    end = lines.index("---", 1)
    pattern = re.compile(rf"^{re.escape(key)}:(\s|$)")
    for i in range(1, end):
        if pattern.match(lines[i]):
            if i + 1 < end and lines[i + 1].startswith((" ", "-")):
                raise ValueError(f"{key} spans several lines; edit it by hand")
            lines[i] = f"{key}: {value_yaml}"
            return "\n".join(lines)
    lines.insert(end, f"{key}: {value_yaml}")
    return "\n".join(lines)

page = set_top_level_key(page, "x-acme-reviewed", "done")
page = set_top_level_key(page, "stale_after", '"2026-12-27T14:00:00Z"')
```

Then compare the two versions with a YAML 1.2 core schema parser, so a slip in the line edit fails loudly:

```text
for each key in before:
    if key is the key we set: continue
    if parse_1_2(before)[key] != parse_1_2(after)[key]: fail "changed: " + key
if any key in after is not in before, other than the key we set: fail
```

When a change needs a real parser, such as a key inside a list of mappings, use an API that edits the parsed document rather than a dictionary, and turn off wrapping. With the `yaml` package that is `parseDocument(text)`, `doc.setIn(["x-acme-owner"], "data-team")`, and `doc.toString({ lineWidth: 0, flowCollectionPadding: false })`. Expect it to normalize a few scalars, such as `0012` to `12` and `1e3` to `1e+3`, and review the diff once on your own pages before trusting it.

If you must load and dump with a YAML 1.1 library, quote every timestamp, every `yes` or `no`, and every value with a leading zero when you write it, as the specification asks for values that look like numbers or booleans (OKF v0.3 §4). Write `tags` as a list, so no tool has to guess whether a comma separates tags (OKF v0.3 §11.2).

Two neighbouring pages cover related parts. [Add the OKF keys on top of the frontmatter you already have](add-keys-without-breaking-existing-ones.md) shows the line-insertion approach for a migration, and [Line breaks inside a sentence hide phrases from line-based search](../agents/wrapped-lines-hide-phrases-from-search.md) measures what the 80-column wrapping does to search. For a tool that rewrites frontmatter as its main job, [keep every byte you did not touch, and prove it on real bundles](../extensions/preserve-what-you-did-not-touch.md) shows how to test that on real pages.

## What it costs, and when not to do this

Line editing handles one-line values at the top level only. Lists, nested mappings and multi-line strings need a parser, and the function above refuses them instead of guessing. The parse-and-compare check costs one extra parse per page.

A full load and dump is fine once, when you are deliberately normalizing a bundle's style: one commit that rewrites every page and contains nothing else. It is also fine for files that one tool always writes and nobody edits by hand; in our test the generated example bundles came back with no value changed. Avoid it for pages that people write, and for any change meant to be one line in a review.

## How we know

We measured this. The writers were PyYAML 6.0.4 with libyaml, Ruby 3.4.9 with Psych 5.5.0, js-yaml 5.5.0, the `yaml` package 2.9.1 and gray-matter 1.0.0, on Python 3.13 and Node 24. Every writer ran once per page, because the output is deterministic: 158 pages of this guide, 59 example pages from the OKF repository at commit dfef2d1, and one made-up page.

We compared values with the `yaml` package's YAML 1.2 core schema, with integers and floats kept apart. We fixed the thresholds for calling each claim supported before we ran anything. The `yaml` Document API settings without wrapping were added after we saw the default results, so treat that row as exploratory.

The agent runs used one model at a low reasoning setting, 20 runs in total on 12 made-up pages; the `stale_after` task was exploratory. We did not test ruamel.yaml, libraries in other languages, an agent told to use a YAML library, or keys nested inside lists. The guide pages have no timestamps and none of the trap values, so they show the style changes but not the value changes; those come from the example and trap pages.
