---
type: Pitfall
title: Look inside the package before you ship it, or an empty entry file goes out
description: One edit that opened a file for writing before reading it emptied the two main instruction files of an agent skill. Every test passed, and two releases went out with empty files. Check what the package contains, right before you build it.
tags: [checks, packaging, skills]
x-okfbp-nav-title: "Look inside the package first"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
---

# Look inside the package before you ship it, or an empty entry file goes out

Tests that pass say your code works. They do not say the thing you hand to other people has anything in it. If you ship a package of files, add a check that opens the package contents right before you build it.

## What happened

We ship a skill for agents: an entry file, plus reference pages it links to. An agent was updating the skill and used one line that opened a file for writing before reading it. Opening a file for writing empties it. That line emptied the entry file (about 240 lines) and one of the reference pages (about 250 lines).

All tests passed, because none of them looked at what was in the files. The next two releases were built and published with those files empty. We restored the files from version history in a third release, about 20 minutes after the first wrong one. Our change log records that the two releases went out empty. We have not looked at download records, so we do not know whether anyone received them.

## What we did

We added a test that inspects what the skill ships, and made the packaging step run it before it makes the archive.

```python
def test_everything_the_skill_ships_is_there_and_not_empty():
    entry = read("skill/ENTRY.md")
    assert entry.has_frontmatter() and entry.description
    for link in entry.links_into("references/"):
        ref = path(link)
        assert ref.exists()
        assert ref.size > 2000          # a real page, not a stub or an empty file
    for f in shipped_files(suffixes=[".md", ".py", ".yaml", ".css", ".html"]):
        assert f.size > 0
```

```make
package:
	pytest -k ships          # before the archive, not after
	zip -r skill.zip skill/
```

What the check looks at:

- The entry file has frontmatter and a description.
- Every reference page the entry file links to exists and is bigger than 2,000 bytes.
- No shipped Markdown, script, config, style or HTML file is empty.

We also wrote one rule into the instructions for the agent that updates the skill: read a file before you write it.

## What it costs, and when not to do it

- **It checks that files exist and are not empty. It does not check they are right.** A file full of the wrong text passes.
- **The size floor is a guess.** 2,000 bytes suited our reference pages. Pick a floor from your own smallest real page, and expect to adjust it.
- **If you ship nothing, you do not need it.** A bundle read in place, with no packaging step, has no "before you ship" moment. A check that every page parses is enough there.
- **Run it at the packaging step, not only in the normal test run.** A test that runs somewhere else can be skipped when someone builds by hand.

We found no other release with the same problem.

## How we know

This happened to us once. We did not measure how often a package goes out empty, so we cannot say it is common. Dates and sizes come from the version history of the skill and its change log. The claim that the package was published rests on that change log, not on download records.
