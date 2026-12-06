---
type: Practice
title: 对已按编号被引用的记录，指向它们而不是复制它们
description: 当新的 bundle 需要用到已有的编号记录（例如被引用约 190 次的决策记录）时，让它们留在原处，从外部指向它们。副本会造成两个东西共用一个 ID，而用同一个前缀新建的 type 会让每个 ID 都变得有歧义。
tags: [adoption, identifiers, decision-records]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/dont-copy-what-is-already-cited.md
x-okfbp-source-sha256: "6560839426cff9f4d2017b60f08166590448d211c4de5295b36637bd04e313a6"
---

# 对已按编号被引用的记录，指向它们而不是复制它们

如果现有的记录已经按编号被引用，就不要把它们复制到新的 bundle 里，也不要新建一个沿用它们前缀的文档 type。让原件作为唯一的副本，从新的 bundle 指向它。

## 发生了什么

我们有约 220 条决策记录，每条都以前缀加编号命名，例如 `DEC-17`。这些编号是约 190 处引用的目标。决策记录在做出决定之后不再编辑；决定变了，就由新的记录取代它。它的编号和位置，是其他一切所使用的。

后来我们添加了一个可追溯性工具，带有它自己的 bundle。这个工具用 type 前缀加编号来标识每份文档，并提供一个使用同一前缀的决策记录 type。工具从文档文本和测试名称中读取这些 ID，以推算哪个测试覆盖了哪份文档。

如果把现有记录移动或复制到新的 bundle 里，我们预计会出现两个问题：

- **两个东西共用一个 ID。** 旧文件夹里的 `DEC-17` 和新 bundle 里的 `DEC-17`，会是不同的文件，或者是一个文件的两份会逐渐分歧的副本。引用 `DEC-17` 的读者可能指其中任何一个。
- **ID 被误读。** 即使不复制，启用工具自己的决策 type，也会让工具把文本和测试名称里每一处现有的 `DEC-` 提及，都当成它自己的文档。

## 我们做了什么

原始记录留在原处，作为它们自己的 OKF bundle，带 `type: Decision`。在可追溯性 bundle 里，我们根本没有启用决策记录 type，并且有一个自动化测试，在有人添加它时会失败。

当可追溯性 bundle 中的某份文档依赖某项决策时，它通过一份小小的外部引用文档指向原件：这份文档没有自己的摘要，只有刚好足以在原件变化时发现的内容。

```yaml
---
type: External Reference
title: "DEC-42: Retry outbound mail with backoff"
description: Mirrors the decision record so dependent documents are told when it changes. Read the original.
resource: https://git.example.com/acme/handbook/blob/main/decisions/0042-retry-mail.md
x-acme-kind: pointer
x-acme-fingerprint: "sha256:3f9a1c0e7b2d4a65"
---
```

`resource` 是一个可选的键，指向概念所描述的资源 (OKF v0.3 §4.1)。当原件位于同一仓库中的另一个 bundle 时，有一个细节很重要。解析到 bundle 根目录之外的相对路径会被当作外部路径，消费者不得把它当作本地文件读取 ([OKF v0.3 §6](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。使用 URL，如上所示，或者让你自己的工具去解析路径。不要指望通用消费者会顺着 `../../decisions/…` 走出 bundle。

## 代价，以及何时不要这样做

- **每条被引用的记录一份小文档。** 你只为新 bundle 中有东西依赖的记录写外部引用，而不是为所有记录都写。
- **只有变化检测。** 外部引用告诉你原件变了。它不告诉你变了什么，也不告诉你是否重要；这要有人去读原件。
- **需要维护一道防护。** 禁止重复 type 的那个测试，在工具的配置变化时必须保留。

如果你现有的记录没有在任何地方被引用，或者它们的编号与新工具使用的任何前缀都不重叠，那么移动它们比镜像它们更省事。如果你确实要移动它们，就让旧路径继续有效；见[保持路径稳定](keep-paths-stable.md)。

## 我们怎么知道

`anticipated`。我们从未复制过这些记录，所以没有见到冲突发生。约 190 处引用的数字来自对仓库的一次搜索。ID 被误读的风险，在那个可追溯性工具自己针对现有代码库的指南中有描述。离开 bundle 根目录的路径的规则，在规范中 (OKF v0.3 §6)。
