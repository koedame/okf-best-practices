---
type: Practice
title: 给每份文档记录它所遵循的结构版本
description: 如果你的工具的 frontmatter 结构可能变化，就在每份文档的 x- 键里记录它遵循哪个结构。这样升级时只需迁移需要迁移的文档，升级之后从另一个分支合并进来的旧文档也仍然能被发现。
tags: [extensions, versions, tools, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/version-your-document-shape.md
x-okfbp-source-sha256: "7aaf4c51735b6ec57b35585f2a575f398fbb0c91ae6b331754731171527eb9c0"
---

# 给每份文档记录它所遵循的结构版本

工具定义了自己的键之后，它们的结构就会变化：键被重命名，列表变成映射，值被挪走。请在每份文档上记录它遵循的是哪个版本的结构。只有项目级的设置是不够的，因为升级前后写下的文档，最终会并排放在一起。

## 为什么项目级的版本不够

规范有 bundle 级的版本：bundle 根目录的 `index.md` 可以声明 `okf_version` (OKF v0.3 §8.1、§12)。这涵盖的是规范自己的结构。它对你的 `x-` 键的结构只字未提，而且整个 bundle 只有一个值。

每个项目只有一个值，在一种常见的情况下会失效。你升级了项目，并迁移了每份文档。与此同时，一个在升级之前开始的分支，用旧结构添加或编辑了文档。它合并进来了。项目设置说“新结构”，新文档说“旧结构”，没有任何东西告诉你哪个是哪个。

## 我们做了什么

我们的可追溯性工具把它的结构版本写进它管理的每份文档：

```yaml
---
type: Requirement
title: Exports finish before the morning
description: The nightly export completes before the first people start work.
x-acme-shape-version: "3"
x-acme-relations:
  - type: refines
    target: ../needs/timely-reports.md
---
```

围绕它的规则：

- **键由工具写，人不写**。没有人手工编辑版本。
- **一项检查列出需要迁移的内容**。`upgrade --check` 打印那些版本比工具的版本旧的文档的 ID。
- **迁移只动这些文档**。`upgrade` 迁移列出的文档并推进它们的版本。已经是当前结构的文档不会被重写，所以 diff 里只显示真正的迁移。
- **缺少版本表示“版本出现之前”**。没有这个键的文档，视为由添加这个键之前的最后一个工具发布版本所写。自动迁移第一次会写入这个键。
- **比工具更新的文档不动**。如果某份文档标明了一个工具不认识的版本，工具拒绝重写或迁移它，它的 lint 会报告一个错误。某人机器上旧版本的工具，不能把更新的文档降级。

```text
$ acme-trace upgrade --check
2 documents are on an older shape (current: 3)
  REQ-0031  version 2  (merged from another branch)
  DES-0007  version 2
run `acme-trace upgrade` to migrate them
```

## 代价，以及何时不要这样做

- 每个受管理的页面多一个键。不运行你的工具的读者，看到的是一个他们无法解读的数字。
- 每次结构变化都需要写一个迁移，而工具必须保留旧的迁移，以应对跳过版本的文档。
- “比工具更新”这个错误，意味着每个人在处理已升级的文档之前，都必须更新工具。这正是目的所在，但它是一个减速带。

如果你的工具从不改变它所写内容的结构，或者文档总是从头重新生成，或者只有一个分支会写它们，就不要加每份文档的版本。这时 bundle 级的设置就够了。

同样的问题在更高一层也存在。规范本身还在 1.0 之前，次版本可以包含不兼容变更 (OKF v0.3 §12)。请在 bundle 根目录声明 `okf_version`，让消费者知道你的页面遵循哪些规则 ([两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md))。

## 我们怎么知道

证据等级是 reasoned。这是根据分支如何合并推理出的一项设计决定，不是从某次事故中得来的教训。我们没有它背后的事故记录，也没有统计此后这项检查发现旧文档的次数。
