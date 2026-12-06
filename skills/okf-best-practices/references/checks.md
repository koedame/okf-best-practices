# Checks

Run these after every batch of changes, from the bundle root. Section numbers refer to OKF v0.3.

## Checklist

| # | Check | Blocks a change? | § |
|---|---|---|---|
| 1 | Every `.md` file with frontmatter starts with a line that is exactly `---`, and the block parses as a YAML mapping without duplicate keys. | yes | §4, §11.1 |
| 2 | Every concept has the agreed required keys and a `type` from the agreed list. | yes | §4.1 |
| 3 | Values that look like numbers or booleans are quoted (`okf_version: "0.3"`). | yes | §4 |
| 4 | `log.md` and subdirectory `index.md` files have no frontmatter. | yes | §8, §9 |
| 5 | `log.md` date headings are `## YYYY-MM-DD`, newest first. | yes | §9 |
| 6 | Every concept is listed in an `index.md`, and every index is reachable from the root index. | yes | (bundle rule) |
| 7 | `status` is `draft`, `stable` or `deprecated`; `superseded_by` appears only with `deprecated`. | yes | §5.4 |
| 8 | Timestamps are dates or date-times with an offset. | yes | §5 |
| 9 | In-bundle links and path fields resolve. | no, report | §6.1 |
| 10 | `.md` files without `type` are intended (README, AGENTS and so on). | no, report | §3.2 |

Block only on findings that are almost always right. Report the rest as a list for a person to read: a check that
blocks on guesses gets switched off.

## Commands

Files with frontmatter whose first line is not exactly `---` (catches a BOM, leading spaces or a blank first line):

```sh
find . -name '*.md' -not -path '*/.*' -print0 |
  xargs -0 awk 'FNR==1 && $0!="---" && index($0, "---") {print FILENAME": first line is not exactly ---"}'
```

`log.md` or subdirectory `index.md` files that start with frontmatter:

```sh
find . -name log.md -not -path '*/.*' -exec awk 'FNR==1 && $0=="---" {print FILENAME": log.md has frontmatter"}' {} +
find . -mindepth 2 -name index.md -not -path '*/.*' -exec awk 'FNR==1 && $0=="---" {print FILENAME": subdirectory index has frontmatter"}' {} +
```

Log headings that are not dates, and dates out of order:

```sh
find . -name log.md -not -path '*/.*' -exec awk '
  /^## / { if ($0 !~ /^## [0-9]{4}-[0-9]{2}-[0-9]{2}$/) print FILENAME": bad heading: "$0
           else { d=substr($0,4); if (prev!="" && d>prev) print FILENAME": "d" is above an older date "prev; prev=d } }
  FNR==1 { prev="" }' {} +
```

Frontmatter that does not parse, has duplicate keys, lacks required keys or uses an unknown type. This needs Python 3
with PyYAML; set `TYPES` and `REQUIRED` to the bundle's rules:

```python
import pathlib, sys, yaml

TYPES = {"Overview", "Playbook", "Reference"}
REQUIRED = ("type", "title", "description")

class Strict(yaml.SafeLoader):
    pass

def no_duplicates(loader, node, deep=False):
    keys = [loader.construct_object(k, deep=deep) for k, _ in node.value]
    dup = {k for k in keys if keys.count(k) > 1}
    if dup:
        raise yaml.constructor.ConstructorError(None, None, f"duplicate keys: {sorted(dup)}", node.start_mark)
    return yaml.SafeLoader.construct_mapping(loader, node, deep)

Strict.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, no_duplicates)

failed = False
for path in sorted(pathlib.Path(".").rglob("*.md")):
    if any(part.startswith(".") for part in path.parts):
        continue
    lines = path.read_text(encoding="utf-8").split("\n")
    if lines[0] != "---":
        continue
    try:
        end = lines.index("---", 1)
        data = yaml.load("\n".join(lines[1:end]), Loader=Strict)
    except (ValueError, yaml.YAMLError) as error:
        print(f"{path}: frontmatter does not parse: {error}")
        failed = True
        continue
    if not isinstance(data, dict):
        print(f"{path}: frontmatter is not a mapping")
        failed = True
        continue
    if path.name in ("index.md", "log.md") or not data.get("type"):
        continue
    for key in REQUIRED:
        if not data.get(key):
            print(f"{path}: missing {key}")
            failed = True
    if data["type"] not in TYPES:
        print(f"{path}: type {data['type']!r} is not in the agreed list")
        failed = True
sys.exit(1 if failed else 0)
```

PyYAML implements YAML 1.1, which reads unquoted `yes`, `no`, `on` and `off` as booleans; YAML 1.2 does not. Quoting
such values (check 3) avoids the difference.

Concepts that no index lists (check 6). List the link targets of every `index.md`, then compare with the concepts. A
missing page should be reported with the line to add, for example:

```text
start/glossary.md is not listed. Add to start/index.md:
* [Glossary](glossary.md) - Terms used in this bundle and what they mean.
```

## The official validator

The specification repository ships a validator with its `okf-generate` skill:
<https://github.com/open-knowledge-format/open-knowledge-format/tree/main/skills/okf-generate/scripts>. It needs Python 3
and PyYAML. Ask the user before downloading and running code, then run it against the bundle root:

```sh
python3 validate.py <bundle-root>
```

It checks conformance (§11.1). Run your own rules (types, required keys, reachability) as well.

## Running checks for a team

- Run the checks in the test suite and again before a change reaches the main branch.
- Make the checker fail when it cannot run (a missing tool, an unreadable file, zero files found). A checker that
  passes when it reads nothing hides every later mistake.
- Print the exact fix with each failure: the line to add, the key to quote, the index to edit.
- Keep the checker fast enough to run on every save; a slow one is skipped.
