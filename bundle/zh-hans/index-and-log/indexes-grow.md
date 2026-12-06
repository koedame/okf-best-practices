---
type: Pitfall
title: index 的长度会超出计划
description: 我们预计最大的 index 会有 150 到 190 行，结果几周内就分别长到约 220 行和约 230 行，卡片库的 index 更是超过了 1,000 行。每增删一个页面都要改 index 的一行，所以大的分组要从一开始就拆成单独的 index。
tags: [index, scale]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-grow.md
x-okfbp-source-sha256: "cd3d320ce2871c3a812576b6ce67a5ff77773a8d6956f392e49bfd03f26d0095"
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

我们没有分析估计错在哪里。这几周里，两个目录一直在增加新页面，每个新页面多一行。这不是格式的问题：index 是一份列表，列表会随内容变长。

## 我们的做法

我们保留了两条规则：每个页面都能从某个 index 到达；增删页面时，在 index 里改一行。一项检查从两个方向强制执行：页面在 index 里没有对应的行，检查失败；index 里的行指向已删除的页面，检查也失败。参见[检查每个概念能否从 index 到达](every-concept-reachable-from-an-index.md)。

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

我们的检查工具会让缺失的那一行加到页面上方最近的 index 里，所以有了子 index 之后，新卡片就会进到子 index，而不会进到根 index。

## 代价与影响较小的场景

每增删一个页面，都要跟着改一次 index。每个页面的代价很小，但一直不断，而且 index 文件会出现在许多互不相干的提交里。

index 变长后，读者付出的代价比写作者更大。要扫读 1,000 行的人，需要能快速浏览的 description；参见[写好 description，让 index 能当查找表用](descriptions-make-the-index-a-lookup.md)。智能体每加载一次 index，就要为其中的每一行付出代价；参见[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。

如果你根据 frontmatter 生成 index (OKF v0.3 §8 允许这样做)，写作的代价就没有了。阅读的代价还在，所以把大的分组拆成单独的 index 仍然有用。

## 证据

证据等级：亲历 (`experienced`)。我们手上有做决定时写下的估计，几周后又统计了一次实际行数，方法是数每个 index 文件的行数。这些数字包含标题和空行，所以实际条目数会略少一些。这只是一组 bundle、一次统计；你的 index 增长多快，取决于你添加页面的速度。
