---
type: Practice
title: 把其他工具按自己的格式读取的文件留在 bundle 之外
description: 智能体的规则文件、指令文件，以及其他由工具按固定格式读取的 Markdown，应保持原样，放在所有 bundle 之外。一次试验中，我们给智能体的规则文件加上 OKF frontmatter 和 index 后，智能体每次都要加载的上下文从约 65 KB 涨到了约 90 KB。
tags: [adoption, scope, agents]
x-okfbp-nav-title: "留在 bundle 之外的文件"
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/decide-what-stays-outside.md
x-okfbp-source-sha256: "35a5d9ab061fe3b3e757666feac6683279eac5ce6215f2968ec43ccd82e7417f"
---

# 把其他工具按自己的格式读取的文件留在 bundle 之外

迁移之前，先列出已有工具按固定格式读取的 Markdown 文件，把它们留在所有 bundle 之外。工具按自己的格式读取的文件，一旦加上 OKF frontmatter，或者旁边多了一个 `index.md`，工具读到的内容就变了。

## 经过

除了文档，我们的仓库里还有三类 Markdown：

- **编码智能体的规则文件**，放在一个以点开头的目录里。每个文件都有自己的 frontmatter 键，用来告诉智能体这条规则适用于哪些源码路径。智能体每次调用都会加载其中一部分。
- **一个顶层的指令文件**，智能体在每个会话开始时读取。
- **智能体的 Skill 文件**，带有各自必需的 frontmatter 键。

更早的一次实验中，我们在规则目录里放了一个 `index.md`，并给规则文件加上了 OKF frontmatter。按整个文件计算，智能体每次调用都要加载的文本从约 65 KB 增加到约 90 KB。不算 frontmatter 也还有约 75 KB，仅 index 一项就多出约 8.7 KB。现有的一个测试把这部分上下文限制在 65,000 字节以内，哪怕每页只加一个哈希列表，这个测试也会失败。

## 我们的做法

这三类文件我们都放在 OKF 之外。它们的 frontmatter 保持智能体期望的格式，规则目录里也不放 `index.md`。

规范本来就把以点开头的目录排除在外：名称以 `.` 开头的文件和目录不属于 bundle ([OKF v0.3 §3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。顶层的指令文件也不在后来成为 bundle 的那些文档目录里。所以，边界就在规范和我们的目录布局原本划好的地方；我们把它写了下来，免得以后有人去“修正”它。

```
.agent/rules/          outside: dot directory (OKF v0.3 §3.2), own frontmatter keys
.agent/skills/         outside: dot directory, own frontmatter keys
AGENT.md               outside: read on every session, not under a bundle
docs/how-to/           bundle
docs/decisions/        bundle
```

判断某个文件该怎么处理，就问：谁在读它，按什么格式读？

| 问题 | 如果是 |
|---|---|
| 某个工具会用自己的键解析它的 frontmatter 吗？ | 放在外面，或者留在 bundle 里但不加 frontmatter (见下文)。 |
| 智能体每次调用都会把它加载进上下文吗？ | 不要在它旁边放任何 `index.md`。 |
| 它会作为纯文本被复制或发送到别处吗？ | 见 [frontmatter 会破坏导出](frontmatter-breaks-exports.md)。 |

如果某个文件必须留在 bundle 目录里，又不能加 OKF frontmatter，可以让它作为非概念留在那里：消费者会跳过没有 `type` 的 `.md` 文件 (OKF v0.3 §3.2)。把原因记在一张表里，让后来的人知道这是有意为之；见[排除要有理由](exclusions-need-reasons.md)。

## 还有两类文件：有的 bundle 放在了外面，有的没有

工具自有的格式，并不是把文件放在外面的唯一理由。我们后来查看了约 20 个项目 bundle，其中两个说明了另外两种情况。

**机密、二进制文件和主机操作**。一个带实体设备的项目，需要记下签名密钥放在哪里、固件的分发来源、烧录步骤、证书、一个 bootloader 的变通办法，以及几个测量脚本。它把这些全都放在 bundle 旁边一个单独的私有文件夹里，而不是放进 bundle。它的 bundle 有 90 个文件，其中没有机密、二进制文件或操作步骤，所以读取、复制、检查这个 bundle 都不会暴露这些内容。代价是多了一个没有任何检查的地方：这个文件夹自己的入口页面带有 OKF frontmatter，却不属于任何 bundle，bundle 里的文档也没有链接到它；两者的联系只出现在提交信息里。

**工具每天写入的记录和图表**。最大的那个 bundle (约 1,400 份文档) 收进了每晚检查的结果：过去的结果一次性导入，此后由一个脚本每天添加一份文档、改写一个汇总页面，并添加 SVG 图表。我们统计时距导入约一周，这个 bundle 里有 30 份每日文档和约 2,350 个图表文件，共 99 MB，是其全部 Markdown (15.9 MB) 的六倍，占文件总数的 60% 以上。工具改写的那个汇总页面，是 bundle 中改动最多的文档，共改动 16 次。没有什么出错，但任何人克隆、搜索或统计这个 bundle 时，处理的大多是工具的输出。如果某个工具按计划定时写入，就在第一次运行之前决定：它的输出是文档，还是应该放到别处的数据。

## 代价与不适用的场景

- **OKF 工具看不到智能体的规则**。读取我们 bundle 的消费者，看不到我们要求智能体怎样做。我们接受这一点，因为智能体会直接读取自己的规则。
- **同一个仓库里有两套约定**。贡献者要知道哪些 Markdown 文件属于 OKF，哪些不属于。有了“以点开头的目录”这条规则，大多数情况看路径就能分辨。

如果没有工具按固定格式读取你的 Markdown，就没有什么需要放在外面。如果希望 OKF 消费者看到智能体的规则，就在 bundle 里另外发布一份副本，不要改动智能体加载的那些文件。index 放进每次都会加载的上下文为什么本身就是问题，见[始终加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。

## 证据

证据等级：预判 (`anticipated`)。我们在迁移之前就做了这个决定，日常使用中从没让智能体带着规则目录里的 index 运行过。字节数来自一次实际测量的实验：原来约 65 KB，每页加一个哈希列表后约 73 KB，再加上完整的 OKF frontmatter、链接和两个 index 文件后约 90 KB。你的智能体的加载规则和上限会有所不同。

这一部分我们后来用现在的文件重新测量过。我们复制了每次都会加载的那组文件 (28 个文件，约 65 KB)，再用智能体所用的同一条规则，判断每次调用会加载哪些文件。给每个规则文件 (约 90 个) 加上 OKF frontmatter 后，每次都要加载的文本增加了 11.0%，加载的文件集合没有变化：智能体是看规则有没有写明自己适用的源码路径来判断的，OKF 的键不会改变这一点。每条规则一行的 `index.md` 成了第 29 个每次都要加载的文件，使文本增加了 35.3%；两者合在一起增加了 46.3%。这个 index 里的描述是约 70 个字符的简短占位文字，人工写的 index 很可能更长。本页的核心主张仍是预判 (`anticipated`)：我们没有在日常使用中让智能体带着这些文件运行，也没有测试加上 OKF 的键之后，智能体自己的 frontmatter 键会怎样。

另外两个案例的数字，是我们统计那些 bundle 及其历史中的文件数和大小得来的。私有文件夹我们只按文件名列出，没有打开其中的内容。每日记录统计了文件数、字节数和每份文档的提交数；没有测量这样的体量是否拖慢了某个工具。
