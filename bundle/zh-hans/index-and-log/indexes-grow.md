---
type: Pitfall
title: index 会长得超出预期
description: 我们预计最大的 index 会达到 150 到 190 行。几周内它们就长到约 220 行和 230 行，一个卡片库的 index 超过了 1,000 行。每增删一个页面就要改 index 的一行，所以大的分组要一开始就拆成各自的 index。
tags: [index, scale]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-grow.md
x-okfbp-source-sha256: "cd3d320ce2871c3a812576b6ce67a5ff77773a8d6956f392e49bfd03f26d0095"
---

# index 会长得超出预期

每个页面都会给 index 增加一行。采用 OKF 时，我们估计最大的两个 index 会达到 150 到 190 行。几周后，两个都超过了 200 行，其中一节的 index 超过了 1,000 行。

## 发生了什么

决定把页面迁入 OKF 时，我们写下了预期的代价：操作指南页面和决策记录的 index 各自会增长到 150 到 190 行。大约两周半之后，我们数了一次：

| Index | 预期 | 实际 |
|---|---|---|
| 操作指南页面 | 150 到 190 行 | 约 220 行 |
| 决策记录 | 150 到 190 行 | 约 230 行 |
| 参考卡片 | （未估计） | 约 1,000 行，每张卡片一行 |

![估计过的两个 index 在几周内都超过了估计的上限，卡片的 index 超过了 1,000 行。](indexes-grow.svg)

我们没有分析估计错在哪里。这几周里，两个目录都在不断接收新页面，每个新页面增加一行。这与格式无关；index 是一份列表，列表会随内容增长。

## 我们怎么做

我们保留了这两条规则：每个页面都能从某个 index 到达，增删页面就是改 index 的一行。一项检查对两个方向都做强制：没有对应行的页面会失败，指向已删除页面的行也会失败。参见[每个概念都能从 index 到达](every-concept-reachable-from-an-index.md)。

对于大的分组，我们使用了子 index。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)允许 `index.md` 出现在任何一层，根以下的不带 frontmatter（OKF v0.3 §8）。参考卡片在自己的目录里有自己的 index，根 index 链接到它。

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

我们的检查工具会把缺失的那一行指向页面上方最近的 index，所以一旦有了子 index，新卡片就会落在那里，不会落到根 index 里。

## 代价，以及何时影响较小

每增删一个页面都伴随一次 index 改动。每个页面的代价很小，但持续不断，而且意味着 index 文件会出现在许多互不相干的提交里。

长 index 让读者付出的代价比写作者更大。要扫读 1,000 行的人，需要能快速浏览的 description；参见 [description 让 index 成为查找表](descriptions-make-the-index-a-lookup.md)。加载 index 的智能体每次加载都要为每一行付出代价；参见[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。

如果你根据 frontmatter 生成 index（OKF v0.3 §8 允许），写作的代价就消失了。阅读的代价不会消失，所以把大的分组拆成各自的 index 仍然有帮助。

## 我们怎么知道的

证据等级是 experienced。我们手上有决策时写下的估计，并在几周后数了一次实际行数，方法是统计每个 index 文件的行数。这些数字包含标题和空行，所以条目数会稍少一些。一组 bundle，一次统计；你的增长速度取决于你添加页面的快慢。
