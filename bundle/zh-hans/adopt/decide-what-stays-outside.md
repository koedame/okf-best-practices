---
type: Practice
title: 把其他工具按自己的格式读取的文件留在 bundle 之外
description: 智能体规则文件、指令文件，以及工具按固定形态读取的其他 Markdown，应当保持原有形态，留在所有 bundle 之外。在一次试验中，给我们智能体的规则文件加上 OKF frontmatter 和 index，使它每次都会加载的上下文从约 65 KB 增加到约 90 KB。
tags: [adoption, scope, agents]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-stays-outside.md
x-okfbp-source-sha256: "b8bd198af8ac74847c7e2bfe0fa56c1627131e87784e0652982ee5d17a199f08"
---

# 把其他工具按自己的格式读取的文件留在 bundle 之外

迁移之前，先列出已经有某个工具按固定形态读取的 Markdown 文件，让它们留在所有 bundle 之外。如果一个工具按自己的格式读取某个文件，那么 OKF frontmatter 以及它旁边的 `index.md` 就会改变这个工具看到的内容。

## 发生了什么

除文档之外，我们的仓库里还有三类 Markdown：

- **编码智能体的规则文件**，放在一个名称以点开头的目录里。每个文件都有自己的 frontmatter 键，告诉智能体这条规则适用于哪些源码路径。智能体每次调用都会加载其中一部分。
- **一个顶层的指令文件**，智能体在每个会话开始时读取。
- **智能体的 Skill 文件**，带有它们自己必需的 frontmatter 键。

在更早的一次实验中，我们在规则目录里放了一个 `index.md`，并给规则加上了 OKF frontmatter。智能体每次调用都会加载的文本，按整个文件计，从约 65 KB 增加到约 90 KB。不加 frontmatter 时仍有约 75 KB；单是 index 就增加了约 8.7 KB。一个把该上下文限制在 65,000 字节的现有测试失败了，即使每个页面只加了一个哈希列表也是如此。

## 我们做了什么

我们让这三类文件都留在 OKF 之外。它们的 frontmatter 保持智能体所期望的形态，规则目录里也没有放 `index.md`。

规范本来就把以点开头的目录排除在外：名称以 `.` 开头的文件和目录不属于 bundle ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。顶层的指令文件位于后来成为 bundle 的各文档目录之外。所以边界落在规范和我们的目录布局本来就划出的位置，我们把它写了下来，免得以后有人去“修正”它。

```
.agent/rules/          outside: dot directory (OKF v0.3 §3.2), own frontmatter keys
.agent/skills/         outside: dot directory, own frontmatter keys
AGENT.md               outside: read on every session, not under a bundle
docs/how-to/           bundle
docs/decisions/        bundle
```

要判断某个文件怎么处理，就问：谁在读它，以什么形态读：

| 问题 | 如果是 |
|---|---|
| 某个工具是否用它自己的键来解析它的 frontmatter？ | 把它留在外面，或者把它留在 bundle 中但不带 frontmatter（见下文）。 |
| 它是否在每次调用时都被加载进智能体的上下文？ | 不要让任何 `index.md` 靠近它。 |
| 它是否作为纯文本被复制或发送到别处？ | 见 [frontmatter 会破坏导出](frontmatter-breaks-exports.md)。 |

如果一个文件必须留在 bundle 目录里，却不能加 OKF frontmatter，它可以作为非概念留在那里：没有 `type` 的 `.md` 文件会被消费者跳过 (OKF v0.3 §3.2)。把原因记在一张表里，让下一个人知道这是有意为之；见[排除要有理由](exclusions-need-reasons.md)。

## 代价，以及何时不要这样做

- **智能体的规则对 OKF 工具不可见。** 读取我们 bundle 的消费者看不到智能体被告知如何行动。我们接受了这一点；智能体直接读取它的规则。
- **一个仓库里并存两套约定。** 贡献者需要知道哪些 Markdown 文件是 OKF，哪些不是。以点开头的目录这条规则，让大部分情况从路径上就能看出来。

如果没有工具按固定形态读取你的 Markdown，你就没有什么需要留在外面。如果你希望 OKF 消费者看到你智能体的规则，就把一份单独的副本发布到 bundle 中，而不要改动智能体加载的那些文件。为什么每次都会加载的上下文中的 index 本身就是个问题，见[每次都会加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。

## 我们怎么知道

`anticipated`。我们在迁移之前就做了决定，从未在日常使用中让智能体带着规则目录里的 index 运行。字节数来自一次测量过的实验：之前约 65 KB，给每个页面加一个哈希列表后约 73 KB，加上完整的 OKF frontmatter、链接和两个 index 文件后约 90 KB。你的智能体的加载规则和限制会有所不同。
