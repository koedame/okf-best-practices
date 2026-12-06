---
type: Pitfall
title: 不要把 index 放进始终加载的上下文
description: 智能体每次调用都会加载的文件，每次调用都要付出代价。在一次试验中，把这些文件改成带 index 的 OKF 形态后，总量从约 65 KB 增加到约 90 KB，超出了 65 KB 的上限，所以我们把它们留在 bundle 之外，也不在那里放 index。
tags: [index, agents, context]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-in-always-loaded-context.md
x-okfbp-source-sha256: "40258fc70d5232c21da4c4700001af571dd8da5a0dcc6c4a4f4e8ac90410e7f3"
---

# 不要把 index 放进始终加载的上下文

编码智能体每次调用都会加载一些文件：项目指令、规则文件，以及智能体的配置标记为始终存在的任何文件。放在这些文件里的 index，每次调用都会被读取，无论任务是否需要它。我们在一次试验中测量了这笔代价，并把 index 留在了这一类文件之外。

## 我们的预期

我们用一个测试限制始终加载的文件的大小。所有这些文件加起来的上限是 65,000 字节。设置上限，是因为智能体每调用一次，这些字节就要被重新读一遍。

采用 OKF 之前，我们在一个分支上试了三种设置：页面保持原样、页面多加两个 frontmatter 字段、页面改成完整的 OKF 形态。OKF 设置在相关目录里加入了 `index.md` 文件，其中包括放始终加载的规则文件的目录。

## 试验中测到的结果

| 设置 | 完整文件 | 仅正文（去掉 frontmatter） |
|---|---|---|
| 页面保持原样 | 约 65 KB | 约 65 KB |
| 多加两个 frontmatter 字段 | 约 73 KB | 约 65 KB |
| 完整 OKF 形态，带 index | 约 90 KB | 约 75 KB |

上限是 65,000 字节，按完整文件计算。保持原样的页面正好处在上限上。

![始终加载的文件里加入 index 和 frontmatter 后，总量超出上限约 38%。](indexes-in-always-loaded-context.svg)

有两件事把总量推高了。始终加载的文件上的 frontmatter 也会被加载：多加两个字段的设置没有改动任何正文，仍然突破了上限，因为测试按完整文件计数。另外，index 文件自己也增加了文本。把 frontmatter 从统计中去掉之后，OKF 设置仍然超出约 10 KB，其中大部分来自新增的 index 文件，约 9 KB。

## 我们怎么做

我们把智能体始终加载的指令目录划在 OKF 范围之外。这个目录里的文件不带 OKF frontmatter，也没有 `index.md`。bundle 放在其他目录里，智能体在任务需要时才去打开。参见[决定哪些留在外面](../adopt/decide-what-stays-outside.md)。

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)不要求任何位置必须有 index（OKF v0.3 §8、§11），并且把没有 `type` 的 Markdown 文件视为非概念，读者会跳过它们（OKF v0.3 §3.2）。把某个目录排除在外，不会损失任何符合性。

下面的布局把两者分开：

```text
.agent/
  rules/                 # loaded on every call: no index.md, no OKF frontmatter
    writing.md
    testing.md
handbook/                # an OKF bundle: opened on demand
  index.md
  how-to/
    index.md
    rotate-keys.md
```

## 何时不适用

如果你的智能体只在自己决定时才读 index，代价是按使用次数而不是按调用次数计算的，index 就很便宜。这个问题只针对智能体无法避免加载的文件。

如果你始终加载的文件又少又短，它们的 index 也许能放进你手头的预算。设定一个数字，对照它测量，再做决定。我们的 65,000 字节是我们自己的上限，不是任何模型的属性。

当智能体经常打开 bundle 里的长 index 时，会有相关的代价：参见 [index 会长得超出预期](indexes-grow.md)。

## 我们怎么知道的

证据等级是 anticipated。我们只在试验分支上测量过一次大小，方法是把每种设置下始终加载的文件的字节数加起来。我们从未在日常工作中运行过 OKF 设置，因为在采用这种格式之前我们就把这个目录排除了。我们没有测量额外文本对智能体回答或单个任务成本的影响；我们使用的唯一标尺就是这条上限本身。
