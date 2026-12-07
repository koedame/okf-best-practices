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

## Writing a checker of your own

This skill does not ship a checker. Which `type` values, required keys and extension-key prefix a bundle uses differs
from project to project, so a shared tool would either ignore those rules or carry a configuration language of its
own. Each project or team writes the small checker its bundle needs. A skill can carry scripts (an Agent Skills
directory may hold a `scripts/` folder), but this one deliberately holds none, so installing it never puts code on a
reader's machine that the reader did not choose to write or read.

What to build, in the order it works best:

1. **Input.** A bundle root, defaulting to the current directory. Skip directories whose names start with a dot. Read
   only `.md` files.
2. **Pass 1, per file.** Frontmatter (checks 1, 3, 7, 8), required keys and `type` (check 2), and the files that must
   have no frontmatter (check 4). Collect a finding and carry on; do not stop at the first one.
3. **Pass 2, across files.** The log headings (check 5), index reachability (check 6) and links (check 9). These need
   the whole file list, so they run after pass 1.
4. **Output.** One line per finding, `<severity> <code> <path>: <message>`, where the message is the fix (the line to
   add, the key to quote). End with a count line. Offer `--json` for scripts.
5. **Exit status.** `0` when there are no errors, `1` when there are errors, `2` when the checker could not do its job
   (bad arguments, an unreadable file, zero files found). Never exit `0` after reading nothing.
6. **Severity.** `error` for checks 1 to 8, `warning` for checks 9 and 10. Let a project promote a warning to an error
   with a flag, not demote an error.
7. **Per-bundle settings.** Keep the type list, the required keys and the extension-key prefix in one place at the top
   of the file or in a small config file.
8. **Tests.** One small fixture bundle per check that must fail, and one that must pass. Name the tests as sentences
   ("when a page is not listed in any index, the checker reports it").

A reference implementation to read, or to copy and adjust, is the `tools/` directory of
<https://github.com/koedame/okf-best-practices>: `check-bundle` in Node.js 22 with one dependency (`yaml`), and its
tests under `tools/test/`. It was written for that repository, so it also checks translations against a glossary; drop
those parts. It is a worked example, not a supported tool: no compatibility promise, and the repository does not take
issues or pull requests. Rust is a good choice for a checker you publish yourself, because a single binary needs no
runtime on the reader's machine; for a checker used by one team, use the language the team already runs in CI.

Do not send a bundle to a remote service to be checked. Run the checker where the bundle already is.

## Running checks for a team

- Run the checks in the test suite and again before a change reaches the main branch.
- Make the checker fail when it cannot run (a missing tool, an unreadable file, zero files found). A checker that
  passes when it reads nothing hides every later mistake.
- Print the exact fix with each failure: the line to add, the key to quote, the index to edit.
- Keep the checker fast enough to run on every save; a slow one is skipped.
