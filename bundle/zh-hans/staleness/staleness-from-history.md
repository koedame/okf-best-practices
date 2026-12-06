---
type: Practice
title: "可以用版本历史检测过时，不必在 frontmatter 里存哈希"
description: "我们回放了约 5 个月的提交：检测器只用版本控制历史和页面里写出的文件路径，就标记出了 54.2% 的真实修复；把与依赖在同一次提交中编辑的页面排除后，比例达到 89.1%。只有页面必须脱离历史单独检查时，才需要在 frontmatter 里存哈希。"
tags: [staleness, history, sources]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/staleness-from-history.md
x-okfbp-source-sha256: "9bb43a7ee58fe98f99615ddf2bc495ec860aef4fef43837f3fb38f52860e5275"
---

# 可以用版本历史检测过时，不必在 frontmatter 里存哈希

页面所描述的东西一旦变化，页面就过时了。要检测这一点，可以用版本控制历史和页面正文里写出的路径，不必在 frontmatter 里为每个来源加哈希。在我们的回放中，用历史找出的候选与用哈希本来会找出的完全相同。

## 经过

有些团队让 LLM 维护 wiki，我们在那里见过一种做法，想拿来用：给每个页面附上其依据文件的哈希，哈希对不上时，不用问模型就把页面标为过时。放到我们的文档上，就意味着要给约 220 篇操作指南和规则加上带哈希的 `sources` 列表，这些文档大多描述脚本和配置文件。

在逐页改动之前，我们先问了一个范围更小的问题：哈希记录的是页面最后一次写成时每个来源的内容，而版本控制里已经保存着那个时刻。能不能直接从历史里算出同样的东西？

## 我们的做法

检测器不读任何 frontmatter。对每个页面，它以最后一次编辑该页面的提交为基线，并把正文中写出、且在仓库里确实存在的每个路径都当作依赖。提到其他页面不算依赖 (参见[链接不是依赖](../links/links-are-not-dependencies.md))。

```text
for each page P:
    base = last commit that edited P
    deps = paths written in the body of P that exist in the repository,
           excluding other pages
    for each dependency D in deps:
        if content(D, now) != content(D, base):
            warn(P, D)     # the warning stays open until P is edited again
```

警告的样子如下：

```text
stale  guides/deploy-release.md
       depends on tools/release.sh, changed 3 commits after the page was last edited
```

如果以后需要能在仓库之外独立验证的页面，到时再加哈希即可。规范要求 `sources` 的每个条目都有 `resource` (OKF v0.3 §5.1)，并允许生产者添加名为 `x-<producer>-<name>` 的自有键 (OKF v0.3 §4.1)：

```yaml
sources:
  - id: release-script
    resource: ../tools/release.sh
    x-acme-sha256: "9f2c71d0b4e85a13"
```

## 代价与不适用的场景

检测器不改动任何页面。没有需要添加的东西，改变主意时也没有需要删除的东西。

这种做法有几点局限，照搬之前应该了解：

- **只认完整路径**。只写文件名 (不带目录) 的页面，不会被算作依赖该文件。在我们的回放中，约 120 个真实修复因此漏掉。
- **频繁变化的文件会让页面一直留在清单上**。页面如果提到一个每天都在变的文件，每次变化之后都会被标记。参见[记录检查后未改动的页面](record-checked-and-unchanged.md)。
- **页面无法脱离仓库单独检查**。页面里没有哈希，就要靠仓库历史才能判断它是否落后。如果要和别的团队或工具交换页面，就加上哈希。
- **召回率不等于精确率**。大多数警告指向的页面并不需要修复。参见[十次只对一次的过时警告不该阻断](low-precision-means-no-blocking.md)。

如果页面与其描述的内容不在同一个版本控制里，或者页面流转时不带历史，就不要用这种做法。

## 证据

证据等级：实测 (`measured`)。数据来自一个仓库、一个小团队。

我们回放了约 150 天、约 2,200 次提交的历史。正确答案定义为页面 D 与依赖 S 的配对，且同时满足以下几点：

1. S 是脚本、配置文件或其他代码，且 D 在这次变更之前就已经提到 S。
2. 在修改 S 的提交之后 14 天内，D 在另一次提交中有编辑。
3. D 在那次编辑中删除的某一行包含 S 的名称。

这样的配对约有 1,400 个。召回率指的是：在 S 变化的时刻，检测器已经对 D 发出了未关闭警告的配对所占的比例。结果是 54.2%。

漏报中有很多是页面与 S 的修改在同一次提交中编辑的情况。这次编辑会把基线移到 S 的新内容上，所以单靠历史无法预测之后的修复。“排除基线重置”指的就是这些配对。排除后剩下约 850 个配对，在这些配对上召回率是 89.1%。

![仅靠历史就标记出了 54.2% 的真实修复，排除在同一次提交中编辑页面的情况后是 89.1%；沿页面之间的链接追踪只多出 2.6 个百分点。](staleness-recall.svg)

另一个变体还会沿页面之间的链接追踪，召回率达到 56.8%，提高了 2.6 个百分点，但警告数量约为前者的 14 倍。我们放弃了这个变体。

这些数字说明不了的：

- 正确答案只是替代指标。修改了页面、却没有删掉提到依赖名称那一行的修复不会被计入；出于其他原因的编辑则可能被算成修复。
- 这些页面是按路径提到文件的操作指南。如果页面只用文字描述代码而不写路径，检测器就得不到任何可用的信息。
- 这只是在一组文档上跑了一次。你的召回率取决于页面如何提到它们所描述的内容。
