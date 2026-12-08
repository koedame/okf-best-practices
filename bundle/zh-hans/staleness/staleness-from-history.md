---
type: Practice
title: "可以用版本历史检测过时，不必在 frontmatter 里存哈希"
description: "我们回放了约 5 个月的提交：检测器只用版本控制历史和页面里写出的文件路径，就标记出了 54.2% 的真实修复；排除页面与依赖在同一次提交中一起改动的情况后，比例达到 89.1%。只有页面必须脱离历史单独检查时，才需要在 frontmatter 里存哈希。"
tags: [staleness, history, sources]
x-okfbp-nav-title: "从历史检测过时"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/staleness-from-history.md
x-okfbp-source-sha256: "7623a0e013fd8adf826c37d44d2e197d61a5bf45978e8bfe3bd4ddb51d7db4f0"
---

# 可以用版本历史检测过时，不必在 frontmatter 里存哈希

页面所描述的东西一旦变化，页面就过时了。要检测这一点，可以用版本控制历史和页面正文里写出的路径，不必在 frontmatter 里为每个来源加哈希。在我们的回放中，靠历史找出的候选，和用哈希能找出的完全一样。

## 经过

我们在一些让 LLM 维护 wiki 的团队那里见过一种做法，想拿来用：给每个页面附上它所依据的文件的哈希，一旦哈希对不上，不用问模型就把页面标为过时。用到我们的文档上，就得给约 220 篇操作指南和规则加上带哈希的 `sources` 列表，这些文档大多描述的是脚本和配置文件。

在逐页改动之前，我们先问了一个范围更小的问题：哈希记录的是页面最后一次写成时每个来源的内容，而版本控制里已经保存着那个时刻。能不能直接从历史里算出同样的东西？

## 我们的做法

检测器不读任何 frontmatter。对每个页面，它以最后一次编辑该页面的提交为基线，并把正文里写到、仓库里也确实存在的每个路径都当作依赖。提到其他页面不算依赖 (参见[链接不是依赖](../links/links-are-not-dependencies.md))。

```text
for each page P:
    base = last commit that edited P
    deps = paths written in the body of P that exist in the repository,
           excluding other pages
    for each dependency D in deps:
        if content(D, now) != content(D, base):
            warn(P, D)     # the warning stays open until P is edited again
```

警告长这样：

```text
stale  guides/deploy-release.md
       depends on tools/release.sh, changed 3 commits after the page was last edited
```

如果以后需要让页面脱离仓库也能单独验证，到时再加哈希就行。规范要求 `sources` 的每个条目都有 `resource` (OKF v0.3 §5.1)，并允许生产者添加名为 `x-<producer>-<name>` 的自有键 (OKF v0.3 §4.1)：

```yaml
sources:
  - id: release-script
    resource: ../tools/release.sh
    x-acme-sha256: "9f2c71d0b4e85a13"
```

## 代价与不适用的场景

检测器一个页面都没有改。既不用往页面里加东西，改主意时也没什么要删的。

照搬之前，你应该知道它的几点局限：

- **只认完整路径**。页面如果只写文件名 (不带目录)，就不算依赖这个文件。在我们的回放中，有约 120 个真实修复因此漏掉了。
- **频繁变化的文件会让页面一直留在清单上**。页面如果提到一个每天都在变的文件，每次变化之后都会被标记。参见[记录检查后未改动的页面](record-checked-and-unchanged.md)。
- **页面无法脱离仓库单独检查**。页面里没有哈希，就要靠仓库历史才能判断它是否落后。如果要和别的团队或工具交换页面，就加上哈希。
- **召回率不等于精确率**。大多数警告指向的页面并不需要修复。参见[十次只对一次的过时警告不该阻断](low-precision-means-no-blocking.md)。

如果页面和它描述的内容不在同一个版本控制里，或者页面流转时不带历史，就不要用这种做法。

## 证据

证据等级：实测 (`measured`)。数据来自一个仓库、一个小团队。

我们回放了约 150 天、约 2,200 次提交的历史。正确答案是页面 D 与依赖 S 组成的配对，须同时满足以下几点：

1. S 是脚本、配置文件或其他代码，且 D 在这次变更之前就已经提到 S。
2. 在修改 S 的提交之后 14 天内，另有一次提交编辑了 D。
3. 那次编辑从 D 中删掉的某一行包含 S 的名称。

这样的配对约有 1,400 个。召回率这样算：看 S 发生变化的那一刻，检测器是否已经对 D 有一条未关闭的警告，统计“有”的配对所占的比例。结果是 54.2%。

漏报里有很多是页面和 S 在同一次提交中一起改动的情况。这次编辑把基线移到了 S 的新内容上，所以单靠历史预测不到之后的修复。我们把这类配对称为基线重置。排除它们后剩下约 850 个配对，召回率是 89.1%。

![仅靠历史就标记出了 54.2% 的真实修复，排除在同一次提交中编辑页面的情况后是 89.1%；沿页面之间的链接追踪只多出 2.6 个百分点。](staleness-recall.svg)

另一个变体还会沿页面之间的链接追踪，召回率达到 56.8%，提高了 2.6 个百分点，但警告数量约为前者的 14 倍。我们放弃了这个变体。

这些数字说明不了的：

- 正确答案只是一个替代指标。如果修复改了页面，却没有删掉写着依赖名称的那一行，就不会计入；出于别的原因做的编辑，反而可能被算成修复。
- 这些页面是按路径提到文件的操作指南。如果页面只用文字描述代码而不写路径，检测器就得不到任何可用的信息。
- 这只是在一组文档上跑了一次。你的召回率取决于你的页面怎样提到所描述的内容。
