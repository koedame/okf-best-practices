---
type: Pitfall
title: 只改 frontmatter 的提交会让过时页面隐形
description: 如果过时检测器按页面的最后一次提交确定页面日期，就会把添加 frontmatter 的提交当成一次编辑，正文早已过时的页面便从候选中消失。应当按最后一次修改正文的提交来确定每个页面的日期。
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# 只改 frontmatter 的提交会让过时页面隐形

把页面迁移到 OKF，就会有一次给所有页面加上 frontmatter 的提交。如果你靠 git 历史检测过时页面，这次提交看上去就像一次新的编辑，恰恰把你最需要看到的页面藏了起来。我们在迁移之前就预见到这一点，先改了检测器。

## 本来会发生什么

我们的过时检测器读取 git 历史。它查看页面提到的文件，如果其中某个文件在页面最后一次编辑之后有了变化，就把页面列为待评审的候选。所谓“最后一次编辑”，指的是改动过该页面的最新一次提交。

迁移提交会改动每个页面，但只改 frontmatter。在检测器看来，每个迁移过的页面都会变得比它所描述的代码更新。正文已经过时几个月的页面，会在迁移当天退出候选列表；而且我们改动文件最多的时候，正是这个列表缩得最快的时候。

![按最后一次修改正文的提交确定日期，过时页面在迁移之后仍留在列表中。](frontmatter-only-commits-hide-stale-pages.svg)

## 我们的做法

在迁移任何页面之前，我们先改了“什么算编辑”的定义。现在检测器按最后一次修改正文的提交来确定页面日期。这里的正文，指 frontmatter 块及紧随其后的空行之后的全部内容。只改 frontmatter 的提交不计入。

```python
def body(text):
    # drop the frontmatter block and the blank lines right after it
    if text.startswith("---\n"):
        end = text.index("\n---\n", 4) + len("\n---\n")
        text = text[end:].lstrip("\n")
    return text

def baseline(path):
    for commit in history(path):                 # newest first
        before = body(read(path, commit.parent))
        after = body(read(path, commit))
        if before != after:
            return commit                        # last commit that changed the body
    return first_commit(path)
```

“已有人检查过、内容未改的页面”的记录也用同样的规则。只要正文和检查时一致，记录里的条目就一直有效，所以给检查过的页面加 frontmatter，不会让那次检查作废。见[记录已检查且未改动的页面](../staleness/record-checked-and-unchanged.md)。

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)对自己的时间戳也划了同样的界线。`generated.at` 标记内容最近一次有意义的变更，修改空白、调整格式、修复链接都不更新它 (OKF v0.3 §5.2)。只改元数据的提交，也没有对页面所讲的内容做有意义的变更。

## 代价与不适用的场景

改动只有一个函数和它的测试。副作用是有意为之的：改写 `description` 或 `status` 的提交不算评审过页面，因为读者依赖的正文没有变。

这只适用于按版本控制历史确定页面日期的情况。如果你用明确的日期 (`stale_after`，OKF v0.3 §5.5) 或页面所描述文件的指纹来判断过时，只改 frontmatter 的提交什么也不会影响。更全面的做法见[从历史中检测过时](../staleness/staleness-from-history.md)。

以后每次批量修改元数据，例如加标签、给扩展键改名、统一引号，都会再碰到同样的陷阱。把日期的确定方式改好一次，此后每一次批量修改元数据都不会出问题。

## 证据

证据等级：预判 (`anticipated`)。这项改动在迁移开始之前就做好了，所以我们没见过完整的迁移会藏起多少页面，也就说不出不改会造成多大损失。

不过我们确实测量了一件事。在当时的主分支上比较新旧两种日期确定方式时，检测器跟踪的约 150 个页面中，有 4 个页面的基线退回到了更早的提交。这 4 次中，较新的那次提交都只是给一组规则文件加了一个元数据键。也就是说，早在 OKF 迁移开始之前，只改元数据的提交就已经在小范围内让日期发生偏移。这四个页面是否会改变候选列表，我们没有检查。你那里的数字，取决于修改元数据的频率，以及一次迁移多少页面。
