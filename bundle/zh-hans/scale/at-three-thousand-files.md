---
type: Concept
title: 约 3,000 个文件时发生了什么变化
description: 在多个 bundle 共约 3,000 个 Markdown 文件的规模上，格式本身撑住了，但有三样东西随规模增长：检查工具的运行时间、index 的长度，以及 bundle 周边工具的破损。每个目录一个 bundle，并对所有 bundle 只遍历一次，让它保持在可控范围内。
tags: [scale, performance, index]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/at-three-thousand-files.md
x-okfbp-source-sha256: "9271e06f90b98f39dcd4822c2ef2edcf5f8b35605bb4f17c5c6dd3a3b8334a08"
---

# 约 3,000 个文件时发生了什么变化

我们的各个 bundle 合计约有 3,000 个 Markdown 文件。在这个规模上，格式本身没有吃力。随文件数增长的，是检查工具花的时间、index 的长度，以及被 frontmatter 弄坏的 bundle 周边工具的数量。

这些数字来自对我们自己仓库的一次统计。页面更少但更长的集合，或者有更多智能体调用检查工具的集合，会看到不同的数字。

## 这 3,000 个文件是什么

我们统计了每个 bundle 里的每个 `.md` 文件，包括 `index.md` 和 `log.md`：约 3,100 个。大多数文件位于少数几个大 bundle 中。

![一个约有 1,400 个文件的集合，其中约 1,000 个是参考卡片，占全部文件的近一半；其他 bundle 各有几十到几百个文件。](at-three-thousand-files.svg)

| bundle | 文件数 |
|---|---|
| 参考卡片及其配套页面的集合 | 约 1,400，其中约 1,000 是卡片 |
| 可追溯性文档 (需求、设计、测试) | 约 350 |
| 决策记录 | 约 220 |
| 操作指南页面 | 约 190 |
| 档案页面 | 约 130 |
| 四个小 bundle | 合计约 80 |
| 其余全部 | 约 750 |

当我们决定把主要的文档文件夹迁移到 OKF 时，那里约有 360 个页面没有 frontmatter。其他集合，包括参考卡片，之后用同样的方式转换。

## 什么随规模增长

### 检查工具的运行时间

我们写的检查工具读取每个页面的 frontmatter，检查形态和可达性。在约 1,700 个页面时，每次运行要 4.0 到 4.9 秒。每天只运行一次的话，这还可以忍受。问题在于它被频繁调用：在对智能体所运行的 shell 命令的一次统计中，约 54,000 条里有约 660 条是这个检查工具。大部分时间花在解析 YAML 上。我们换用更快的解析器，并让每个页面只读一次，把时间降到了 1.4 到 1.9 秒，然后缓存了解析结果，后来又用编译型语言重写了检查工具。参见[让检查工具变快](../checks/make-the-checker-fast.md)。

在另一个约有 1,300 个文档的 bundle 里，慢的原因不同：不是读文件，而是每次调用都重新计算结果。参见[重复计算，而不是读取](recomputation-not-reading.md)。

### index 的长度

index 为每个概念写一行 (OKF v0.3 §8)。我们有两个 index 超过了 220 行，参考卡片的 index 约有 1,000 行，每张卡片一行。规范允许树中任何一级都有 `index.md`，根以下的 index 没有 frontmatter (OKF v0.3 §8)，因此一个大的分组可以在下一级有自己的 index。这让每个 index 保持可读，但并不会让总量变短。参见 [index 会增长](../index-and-log/indexes-grow.md)。

### bundle 周边的破损

带 frontmatter 的文件越多，遇到它的工具就越多。有三个工具在我们这里出了问题：

- 一个限制入口页面行数的大小检查，把 frontmatter 当成了内容。
- 发到 wiki 的页面把 frontmatter 显示成了文字。参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。
- 一个基准测试的任务文本由其内容的哈希固定，如果我们加上 frontmatter，哈希就会变，所以这些文件留在外面：它们连同理由一起列在一张排除表中。参见[排除要有理由](../adopt/exclusions-need-reasons.md)。

## 什么让它保持可控

**每个目录一个 bundle**。文档的每个顶层目录都是自己的 bundle，有自己的根 `index.md` 来声明 `okf_version` (OKF v0.3 §8.1)。bundle 可以是更大仓库中的一个子目录 (OKF v0.3 §2、§3)。一个 bundle 里的问题不会藏在 3,000 个文件的列表里。

**对所有 bundle 只遍历一次**。检查工具只遍历一次目录树，在这一遍里检查每个 bundle，而不是每个 bundle 遍历一次。解析结果按文件内容缓存，所以没有变化的页面不会被再次解析。

**检查只用在值得的地方**。需要额外 frontmatter 的检查，例如内容哈希，只在带有这些 frontmatter 的少数页面上运行，而不是在全部 3,000 个页面上。参见[把检查的范围收窄](../checks/scope-checks-narrowly.md)。

## 什么没有变

我们对自己的 bundle 运行参考验证器时，它没有报告任何错误。规模让我们付出了运行时间和维护工作，但没有让页面变得不符合规范。

## 我们怎么知道

`measured`：对所有 bundle 中的 `.md` 文件做的一次统计；每次改动前后在约 1,700 个页面上测量的检查工具运行时间；取自一次智能体 shell 命令统计的调用次数。其他观察是我们亲身遇到的，没有计数。
