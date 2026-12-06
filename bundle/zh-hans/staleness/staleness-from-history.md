---
type: Practice
title: "过时可以从历史推出，而不必在 frontmatter 里放哈希"
description: "我们回放了约 5 个月的提交，一个只使用版本控制历史和每个页面里写出的文件路径的检测器，标记出了 54.2% 的真实修复；把与其依赖在同一次提交中被编辑的页面排除之后，达到 89.1%。只有当页面必须脱离其历史来检查时，才在 frontmatter 里存放哈希。"
tags: [staleness, history, sources]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /staleness/staleness-from-history.md
x-okfbp-source-sha256: "9bb43a7ee58fe98f99615ddf2bc495ec860aef4fef43837f3fb38f52860e5275"
---

# 过时可以从历史推出，而不必在 frontmatter 里放哈希

页面所描述的东西一变，它就过时了。你可以根据版本控制历史和页面正文里写出的路径检测到这一点，而不必在 frontmatter 里为每个来源加一个哈希。在我们的回放里，历史找出的候选项，与哈希会找出的相同。

## 发生了什么

我们想借用在维护 LLM wiki 的团队里见过的一种做法：给每个页面加上它所依据文件的哈希，当哈希不再匹配时，无需询问模型就把页面标记为过时。对我们的文档来说，这意味着给约 220 篇操作指南和规则加上带哈希的 `sources` 列表，这些文档大多描述脚本和配置文件。

在动手改每个页面之前，我们先问了一个更窄的问题。哈希记录的是每个来源在页面最后一次写成时的内容。版本控制已经保存着那个时刻。我们能不能从历史里算出同样的东西？

## 我们怎么做

检测器不读任何 frontmatter。对每个页面，它把最后一次编辑该页面的提交作为基线，并把正文里写出的、在仓库中存在的每个路径视为依赖。对其他页面的提及不算依赖（参见[链接不是依赖](../links/links-are-not-dependencies.md)）。

```text
for each page P:
    base = last commit that edited P
    deps = paths written in the body of P that exist in the repository,
           excluding other pages
    for each dependency D in deps:
        if content(D, now) != content(D, base):
            warn(P, D)     # the warning stays open until P is edited again
```

一条警告读起来是这样的：

```text
stale  guides/deploy-release.md
       depends on tools/release.sh, changed 3 commits after the page was last edited
```

如果之后你需要一个能在仓库之外独立验证的页面，到那时再加哈希就行。规范要求 `sources` 里的每个条目有 `resource`（OKF v0.3 §5.1），并允许生产者添加自己的、名为 `x-<producer>-<name>` 的键（OKF v0.3 §4.1）：

```yaml
sources:
  - id: release-script
    resource: ../tools/release.sh
    x-acme-sha256: "9f2c71d0b4e85a13"
```

## 代价，以及什么时候不该这样做

检测器没有动任何页面。没有什么需要添加，如果改主意了也没有什么需要移除。

它有一些局限，复制之前你应该知道：

- **只有完整路径才算。** 只用文件的基本名称来提到某个文件的页面，不算依赖它。在我们的回放里，约有 120 个真实修复因此被漏掉。
- **频繁变化的文件会让页面一直留在清单上。** 一个提到每天都在变的文件的页面，每次变化之后都会被标记。参见[记录你检查过且保持不变的页面](record-checked-and-unchanged.md)。
- **页面不能单独检查。** 页面里没有哈希，你就需要仓库历史才能知道它是否落后。如果你要和另一个团队或工具交换页面，就加上哈希。
- **召回率不是精确率。** 大多数警告并没有指向需要修复的页面。参见[十次只对一次的过时警告不该阻断](low-precision-means-no-blocking.md)。

如果你的页面与它们所描述的内容没有一起放在版本控制里，或者页面在流转时不带历史，就不要用这种做法。

## 我们怎么知道

这是 `measured`，来自一个仓库、一个小团队。

我们回放了约 150 天的历史，约 2,200 次提交。正确答案是页面 D 与依赖 S 的配对，需要同时满足下面几点：

1. S 是脚本、配置文件或其他代码，并且 D 在这次变更之前就已提到 S。
2. 在修改 S 的那次提交之后 14 天内，D 在另一次提交里被编辑。
3. D 在那次编辑中被删除的某一行，包含 S 的名称。

这样的配对约有 1,400 个。召回率是 S 变化的那一刻、检测器在 D 上已有一条打开的警告的配对所占的比例。它是 54.2%。

许多漏报是与对 S 的修改在同一次提交里被编辑的页面。那次编辑会把基线移到 S 的新内容上，所以仅凭历史无法预测之后的修复。这些配对就是“排除基线重置”所指的内容。把它们排除后留下约 850 个配对，这些配对上的召回率是 89.1%。

![仅靠历史标记出了 54.2% 的真实修复，把同一次提交中编辑页面的情况排除后是 89.1%；沿着页面之间的链接只多了 2.6 个百分点。](staleness-recall.svg)

另一个同时沿着页面之间链接走的变体达到了 56.8%，提高了 2.6 个百分点，而产生的警告约是前者的 14 倍。我们放弃了它。

这些数字没有告诉你的：

- 正确答案只是一个替代指标。一次修改了页面、却没有删去提到依赖名称的那一行的修复不被计入，而出于别的原因所做的编辑可能被算作修复。
- 这些页面是按路径提到文件的操作指南。用文字描述代码、不写路径的页面，不会给检测器任何可用的信息。
- 这是在一组文档上的一次运行。你的召回率取决于你的页面如何提及它们所描述的内容。
