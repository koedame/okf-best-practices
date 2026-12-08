---
type: Pitfall
title: 不要把 index 放进始终加载的上下文
description: 智能体每次调用都会加载的文件，每次调用都要付出代价。在一次试验中，把这些文件改成带 index 的 OKF 形态后，总量从约 65 KB 增加到约 90 KB，超出了我们 65 KB 的上限，所以我们把这些文件留在 bundle 之外，也不给它们建 index。
tags: [index, agents, context]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/indexes-in-always-loaded-context.md
x-okfbp-source-sha256: "190dd637880e721c58e2fa719e455c071c6694f6baf2660818e0beed1be122ef"
---

# 不要把 index 放进始终加载的上下文

编码智能体每次调用都会加载一些文件：项目指令、规则文件，以及智能体配置里标记为始终加载的其他文件。要是把 index 放在这些文件中间，不管任务用不用得上，智能体每次调用都会读它一遍。我们在一次试验中测量了这笔代价，之后就不再把 index 放进这类文件。

## 我们的预期

我们用一个测试来限制始终加载的文件有多大：这些文件加起来不能超过 65,000 字节。之所以设这个上限，是因为智能体每调用一次，这些字节就要重新读一遍。

采用 OKF 之前，我们在一个分支上试了三种设置：页面保持原样、页面多加两个 frontmatter 字段、页面改成完整的 OKF 形态。OKF 设置在涉及的各个目录里都加了 `index.md`，存放始终加载规则文件的那个目录也不例外。

## 试验中测到的结果

| 设置 | 完整文件 | 仅正文 (去掉 frontmatter) |
|---|---|---|
| 页面保持原样 | 约 65 KB | 约 65 KB |
| 多加两个 frontmatter 字段 | 约 73 KB | 约 65 KB |
| 完整 OKF 形态，带 index | 约 90 KB | 约 75 KB |

上限是 65,000 字节，按完整文件计算。保持原样的页面正好卡在上限上。

![在始终加载的文件里加入 index 和 frontmatter 后，总量超出上限约 38%。](indexes-in-always-loaded-context.svg)

总量变大有两个原因。一是始终加载的文件连 frontmatter 也一起加载：多加两个字段的设置一行正文都没改，仍然超出了上限，因为测试按完整文件计算。二是 index 文件本身也带来了新的文本。不计 frontmatter 时，OKF 设置仍然超出约 10 KB，其中大部分是新增的 index 文件，约 9 KB。

## 我们的做法

我们把智能体始终加载的指令目录划在 OKF 范围之外。这个目录里的文件不带 OKF frontmatter，也没有 `index.md`。bundle 放在别的目录，任务需要时智能体才去打开。参见[决定哪些留在外面](../adopt/decide-what-stays-outside.md)。

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)不要求任何位置必须有 index (OKF v0.3 §8、§11)，而且把没有 `type` 的 Markdown 文件视为非概念，读者会跳过它们 (OKF v0.3 §3.2)。把一个目录排除在外，在符合性上没有任何损失。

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

## 不适用的场景

如果智能体只在自己需要时才读 index，代价就按用到的次数算，而不是按调用次数算，index 的开销很小。这个问题只出在智能体非加载不可的文件上。

如果始终加载的文件又少又短，给它们建的 index 也许不会超出你的预算。先定一个数字，拿它去对照测量，再做决定。65,000 字节只是我们自己定的上限，与任何模型无关。

bundle 里的 index 很长、智能体又经常打开它时，也有类似的代价：参见 [index 的长度会超出计划](indexes-grow.md)。

## 证据

证据等级：实测 (`measured`)。我们只在试验分支上测量过一次，方法是把每种设置下所有始终加载文件的字节数相加。OKF 设置从没在日常工作中用过，因为采用这种格式之前，我们就把这个目录排除了。多出来的文本会不会影响智能体的回答、会让每个任务多花多少，我们都没有测量；唯一的衡量标准就是这条上限本身。
