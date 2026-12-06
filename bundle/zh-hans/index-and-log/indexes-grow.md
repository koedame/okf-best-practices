---
type: Pitfall
title: index 的长度会超出计划
description: 我们预计最大的 index 会有 150 到 190 行，结果几周内就分别长到约 220 行和约 230 行，卡片库的 index 更是超过了 1,000 行。每增删一个页面都要改 index 的一行，所以大的分组要从一开始就拆成单独的 index。
tags: [index, scale]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-grow.md
x-okfbp-source-sha256: "982b565d18d4c4bc1e3a5b261bbb90f3648fce90977729f842655b918498167d"
---

# index 的长度会超出计划

每多一个页面，index 就多一行。采用 OKF 时，我们估计最大的两个 index 会有 150 到 190 行。几周后，两个都超过了 200 行，另有一节的 index 超过了 1,000 行。

## 经过

决定把页面迁入 OKF 时，我们写下了预期的代价：操作指南页面和决策记录的 index 各会增长到 150 到 190 行。大约两周半之后，我们统计了一次：

| Index | 预期 | 实际 |
|---|---|---|
| 操作指南页面 | 150 到 190 行 | 约 220 行 |
| 决策记录 | 150 到 190 行 | 约 230 行 |
| 参考卡片 | (未估计) | 约 1,000 行，每张卡片一行 |

![做过估计的两个 index 几周内就超过了估计上限，卡片的 index 超过了 1,000 行。](indexes-grow.svg)

后来，我们把每个 index 文件的历史逐个提交读了一遍，想弄清估计错在哪里。结果两个 index 错得并不一样：

| Index | 做估计的当天 | 六天后迁移完成时 | 估计之后约两周半 |
|---|---|---|---|
| 操作指南页面 | 还有约 150 个页面待迁移 | 约 180 行，在估计范围内 | 约 220 行 |
| 决策记录 | 已经写了约 190 份记录 | 约 220 行，已经超出 | 约 230 行 |

- **决策记录的估计从一开始就偏低**。每份记录一行，再加几个标题，在写下估计的当天就已经到了上限。我们估计时，没有先数一数目录里有多少文件。
- **操作指南的估计只准了很短一段时间**。迁移完成时，这个 index 还在估计范围内；之后新页面陆续加进来，两天后就超过了上限。迁移完成后的十天里，它多了约 40 行，同期决策记录的 index 多了约 14 行。

问题不在格式：index 就是一份列表，内容多了，列表自然变长。估计之前先数一数目录，并且要想到迁移结束后 index 还会继续变长。

## 我们的做法

我们保留了两条规则：每个页面都能从某个 index 到达；增删页面时，在 index 里改一行。我们用一项检查从两个方向把关：页面在 index 里没有对应的行，检查失败；index 里的行指向已删除的页面，检查也失败。参见[检查每个概念能否从 index 到达](every-concept-reachable-from-an-index.md)。

大的分组用子 index。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)允许 `index.md` 放在任何一层，根以下的 index 不带 frontmatter (OKF v0.3 §8)。参考卡片在自己的目录里有自己的 index，根 index 链接到它。

```text
bundle/
  index.md              # okf_version, title, description; links to each section
  how-to/
    index.md            # no frontmatter (OKF v0.3 §8)
    rotate-keys.md
  cards/
    index.md            # one line per card
    retry-with-jitter.md
    circuit-breaker.md
```

我们的检查工具总是让缺的那一行加到页面上方最近的 index 里，所以一旦有了子 index，新卡片就会加进子 index，不会进根 index。

## 代价与影响较小的场景

每增删一个页面，都要跟着改一次 index。分摊到每个页面上代价很小，但从不间断，结果是许多互不相干的提交都会改到 index 文件。

index 一长，读者付出的代价比写作者更大。人要扫读 1,000 行，就需要一眼能看懂的 description；参见[写好 description，让 index 能当查找表用](descriptions-make-the-index-a-lookup.md)。智能体每加载一次 index，每一行都要算一次代价；参见[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。

如果你根据 frontmatter 生成 index (OKF v0.3 §8 允许这样做)，写作的代价就没有了。阅读的代价还在，所以把大的分组拆成单独的 index 仍然有用。

## 证据

证据等级：实测 (`measured`)，测量对象是一组 bundle。估计是做决定时写下的，有文字记录。之后，从做估计当天起到约两周半之后，凡是改动了 index 文件的提交，我们都数了该文件当时的行数；另外还数了做估计当天每个目录里有多少页面。行数包含标题和空行；只算条目的话，每个 index 少约 10 到 35 行 (例如操作指南的 index 约有 190 个条目，卡片的 index 约有 1,000 个)。读历史得到的结果是确定的，所以只运行了一次。你的 index 增长多快，取决于你添加页面的速度。
