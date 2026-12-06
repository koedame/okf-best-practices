---
type: Pitfall
title: 只改 frontmatter 的提交会让过时页面隐形
description: 按页面最后一次提交来确定页面日期的过时检测器，会把添加 frontmatter 的那次提交当作一次编辑，于是正文已经过时的页面就从它的候选中消失了。应当按最后一次修改了正文的提交来确定每个页面的日期。
tags: [frontmatter, staleness, migration]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/frontmatter-only-commits-hide-stale-pages.md
x-okfbp-source-sha256: "d36646638774895be03ff9a2e9fc549c6710eb7fedacae8e309dc5d0b67c1b5d"
---

# 只改 frontmatter 的提交会让过时页面隐形

把页面迁移到 OKF，意味着会有一次提交给每个页面都加上 frontmatter。如果你根据 git 历史来检测过时页面，这次提交看起来就像一次新的编辑，把你最需要看到的页面藏了起来。我们在迁移之前就预料到了这一点，并先改了检测器。

## 本来会发生什么

我们用一个读取 git 历史的过时检测器。它查看页面所谈到的文件，如果其中某个文件在页面最后一次编辑之后发生了变化，这个页面就成为待评审的候选。“最后一次编辑”指的是触及该页面的最新一次提交。

一次迁移提交会触及每个页面，却只改变它们的 frontmatter。在检测器看来，每个已迁移的页面都会变得比它所描述的代码更新。正文已经过时数月的页面，会在迁移的当天就离开候选列表，而这个列表会在我们改动文件最多的时候缩小得最快。

![按最后一次正文修改来确定日期，迁移之后过时的页面仍留在列表中。](frontmatter-only-commits-hide-stale-pages.svg)

## 我们做了什么

在迁移任何页面之前，我们改变了什么算作编辑。检测器现在按最后一次修改了正文的提交来确定页面的日期，这里的正文指 frontmatter 块以及紧随其后的空行之后的所有内容。只改 frontmatter 的提交会被忽略。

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

我们把同样的规则用到了“有人检查过且没有改动的页面”的记录上。只要正文与检查时相同，这份记录中的条目就一直有效，所以给一个检查过的页面添加 frontmatter，不会让这次检查作废。见[记录已检查且未改动的页面](../staleness/record-checked-and-unchanged.md)。

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)对它自己的时间戳划了同样的线。`generated.at` 标记内容最近一次有意义的变更，空白、格式和链接修复不会更新它 (OKF v0.3 §5.2)。只改元数据的提交，不是对页面所说内容的有意义的变更。

## 代价，以及何时不适用

这次改动是一个函数加上它的测试。副作用是有意的：改写 `description` 或 `status` 的提交不算评审了这个页面，因为读者所依赖的正文没有变化。

这只适用于你根据版本控制历史来确定页面日期的情形。如果你用一个明确的日期 (`stale_after`，OKF v0.3 §5.5) 或者页面所描述文件的指纹来标记过时，那么只改 frontmatter 的提交不会移动任何东西。更广泛的做法见[从历史中检测过时](../staleness/staleness-from-history.md)。

每当你做批量的元数据变更时，同样的陷阱都会再次出现：添加标签、重命名扩展键、统一引号。把日期的确定方式修好一次，之后每一次元数据批量变更就都是安全的。

## 我们怎么知道

这是 `anticipated`。我们在迁移开始之前就做了这项改动，所以从未见过完整的迁移会隐藏多少页面，也就无法说出这个代价。

我们确实测量了一件事。我们在当时的主分支上比较了旧的和新的日期确定方式，检测器跟踪的约 150 个页面中，有 4 个的基线退回到了更早的一次提交。每一次，较新的那次提交都是给一组规则文件加了一个元数据键，没有别的。所以在任何 OKF 迁移开始之前，只改元数据的提交就已经在小范围内移动日期了。我们没有检查这四个页面是否会改变候选列表。你的数字将取决于你改动元数据的频率，以及你一次迁移多少个页面。
