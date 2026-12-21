---
type: Pitfall
title: "OKF package check: look inside the package before you ship it, or an empty entry file goes out"
description: "Why check the contents of an OKF agent skill package before release: one edit emptied its two main instruction files, every test passed, and 2 of about 350 releases went out empty. Replaying that release and planting 7 more defects, a check on the package contents caught 8 of 8; the other tests caught 1."
tags: [checks, packaging, skills]
x-okfbp-nav-title: "Look inside the package first"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---

# OKF package check: look inside the package before you ship it, or an empty entry file goes out

Tests that pass say your code works. They do not say the thing you hand to other people has anything in it. If you ship a package of files, add a check that opens the package contents right before you build it.

This page is `measured`. We replayed the release that went out empty and planted other defects into a later release. The check below caught every missing, empty or cut file. The rest of the test suite missed almost all of them.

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

- **It checks that files exist and are not empty. It does not check they are right.** A file full of the wrong text passes, unless it is shorter than the floor.
- **The size floor is a guess.** 2,000 bytes suited our reference pages. Pick a floor from your own smallest real page, and expect to adjust it.
- **If you ship nothing, you do not need it.** A bundle read in place, with no packaging step, has no "before you ship" moment. A check that every page parses is enough there.
- **Run it at the packaging step, not only in the normal test run.** A test that runs somewhere else can be skipped when someone builds by hand.

## What we measured

We read every release of the skill from version history, about 350 of them, and listed the files each one would package. Two releases shipped empty files: the two described above. Both came before the check. None of the later releases had an empty file, a missing reference page or a stub. That does not show the check prevented anything, because we cannot tell whether the same mistake happened again and was stopped.

Then we ran the tests on old trees. The release that went out empty still passed its own tests: 132 passed, 5 skipped, 0 failed. We added the package check to that tree, and it failed.

Last, we took the first release that had the check and planted seven defects, one at a time. We ran the package check and the rest of the suite separately.

| Defect | Rest of the suite | Package check |
|---|---|---|
| none (control) | passed | passed |
| entry file emptied | passed | failed |
| a linked reference page emptied | passed | failed |
| a linked reference page deleted | passed | failed |
| a linked reference page cut to 500 bytes | passed | failed |
| a shipped template emptied | failed | failed |
| entry text replaced with unrelated text, frontmatter kept | passed | failed |
| both files emptied, as in the real release | passed | failed |

With the real release, that is 8 defects. The package check caught 8 of 8 and the rest of the suite caught 1, because one other test happened to read that template. The unrelated text was caught only by size. The real check also requires the entry file to be longer than 15,000 characters, and the replacement was about 3,100. A wrong text above that floor would pass.

## How we know

This is `measured` for one project: the replay and the seeded defects above, on the skill's own history and tests. The incident itself happened once. Dates and sizes come from the version history and the change log. The claim that the package was published rests on that change log, not on download records. We did not measure other projects, packages built by hand, or how many mistakes the check has stopped since it was added.
