---
type: Concept
title: 约 3,000 个文件时的变化
description: 多个 bundle 合计约 3,000 个 Markdown 文件时，格式本身没有问题，但有三样东西随规模增长：检查工具的运行时间、index 的长度，以及 bundle 周边工具的故障。靠每个目录一个 bundle、所有 bundle 只遍历一次，工作量保持在可控范围内。
tags: [scale, performance, index]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/at-three-thousand-files.md
x-okfbp-source-sha256: "b71393a02a6803a92797db81a44564867e7598f33ec0d1eb4541824d96989c95"
---

# 约 3,000 个文件时的变化

我们的各个 bundle 合计约有 3,000 个 Markdown 文件。到了这个规模，格式本身并不吃力。随文件数增长的是三样东西：检查工具的耗时、index 的长度，以及被 frontmatter 弄出故障的周边工具数量。

这些数字来自对我们自己仓库的一次统计。页面更少但更长的集合，或者调用检查工具的智能体更多的集合，数字会不一样。

## 这 3,000 个文件的构成

我们统计了每个 bundle 里的所有 `.md` 文件，包括 `index.md` 和 `log.md`，共约 3,100 个。大部分文件集中在少数几个大 bundle 里。

![参考卡片的集合约有 1,400 个文件，其中约 1,000 个是参考卡片，占全部文件的近一半；其他 bundle 各有几十到几百个文件。](at-three-thousand-files.svg)

| bundle | 文件数 |
|---|---|
| 参考卡片及其配套页面的集合 | 约 1,400，其中约 1,000 是卡片 |
| 可追溯性文档 (需求、设计、测试) | 约 350 |
| 决策记录 | 约 220 |
| 操作指南页面 | 约 190 |
| 档案页面 | 约 130 |
| 四个小 bundle | 合计约 80 |
| 其余全部 | 约 750 |

决定把主要的文档文件夹迁移到 OKF 时，那里约有 360 个页面没有 frontmatter。其他集合 (包括参考卡片) 后来也按同样的方式转换。

## 随规模增长的部分

### 检查工具的运行时间

我们自己写的检查工具读取每个页面的 frontmatter，检查结构和可达性。页面约 1,700 个时，每次运行要 4.0 到 4.9 秒。如果每天只跑一次，这还能忍受；问题是它调用得很频繁：在统计到的约 54,000 条智能体 shell 命令里，约有 660 条是在运行这个检查工具。大部分时间花在解析 YAML 上。我们换了更快的解析器，并让每个页面只读一次，耗时降到 1.4 到 1.9 秒；之后又缓存了解析结果，再后来用编译型语言重写了检查工具。参见[让检查工具变快](../checks/make-the-checker-fast.md)。

另一个 bundle 约有 1,300 个文档，慢的原因不同：不是读文件慢，而是每次调用都重新计算结果。参见[慢是因为重复计算，不是因为读文件](recomputation-not-reading.md)。

### index 的长度

index 为每个概念写一行 (OKF v0.3 §8)。我们有两个 index 超过 220 行，参考卡片的 index 每张卡片一行，约 1,000 行。规范允许目录树的任何一级放 `index.md`，根以下的 index 不带 frontmatter (OKF v0.3 §8)，所以大的分组可以在下一级有自己的 index。这样每个 index 都还能读，但总行数并不会减少。参见 [index 会增长](../index-and-log/indexes-grow.md)。

### bundle 周边的故障

带 frontmatter 的文件越多，碰到它的工具就越多。我们这里有三个工具出了问题：

- 一个限制入口页面行数的大小检查，把 frontmatter 也算成了内容。
- 发布到 wiki 的页面把 frontmatter 显示成了正文。参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。
- 有一个基准测试用内容哈希固定任务文本，加上 frontmatter 后哈希就会变。所以这些文件留在 bundle 之外，连同理由一起列在一张排除表里。参见[排除要有理由](../adopt/exclusions-need-reasons.md)。

## 保持可控的做法

**每个目录一个 bundle**。文档的每个顶层目录各自是一个 bundle，各有一个声明 `okf_version` 的根 `index.md` (OKF v0.3 §8.1)。bundle 可以是更大仓库中的一个子目录 (OKF v0.3 §2、§3)。这样，某个 bundle 里的问题不会淹没在 3,000 个文件的列表里。

**所有 bundle 只遍历一次**。检查工具只遍历一次目录树，在这一遍里检查所有 bundle，而不是每个 bundle 遍历一次。解析结果按文件内容缓存，没有变化的页面不会重新解析。

**检查只用在值得的地方**。需要额外 frontmatter 的检查 (比如内容哈希) 只在带这些字段的少数页面上运行，而不是全部 3,000 个页面。参见[把检查的范围收窄](../checks/scope-checks-narrowly.md)。

## 没有变的部分

我们对所有 bundle 运行官方验证器，没有报告任何错误。规模变大以后，运行时间和维护工作都多了，页面却没有因此变得不符合规范。

## 证据

证据等级：实测 (`measured`)。测量内容包括：对所有 bundle 中 `.md` 文件的一次统计；每次改动前后，在约 1,700 个页面上测得的检查工具运行时间；从一次智能体 shell 命令统计中得到的调用次数。其他观察是实际遇到过的，没有统计。
