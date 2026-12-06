---
type: Practice
title: 给每份文档记录它所遵循的结构版本
description: 如果你的工具的 frontmatter 结构可能变化，就在每份文档的 x- 键里记录它遵循哪个结构。这样升级时只需迁移确实需要迁移的文档，升级之后从其他分支合并进来的旧文档也仍然能被发现。
tags: [extensions, versions, tools, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/version-your-document-shape.md
x-okfbp-source-sha256: "7aaf4c51735b6ec57b35585f2a575f398fbb0c91ae6b331754731171527eb9c0"
---

# 给每份文档记录它所遵循的结构版本

工具定义了自己的键之后，这些键的结构迟早会变：键改名、列表变成映射、值换了位置。所以要在每份文档上记录它遵循的是哪个版本的结构。只在项目级设置一个版本是不够的，因为升级前和升级后写的文档，最终会混在一起。

## 为什么项目级的版本不够

规范有 bundle 级的版本：bundle 根目录的 `index.md` 可以声明 `okf_version` (OKF v0.3 §8.1、§12)。但它管的只是规范自身的结构，对你的 `x-` 键的结构只字未提，而且整个 bundle 只有一个值。

每个项目只有一个值，在一种常见的情况下就会出问题。你升级了项目，迁移了所有文档。与此同时，一个在升级前就开出的分支，按旧结构新增或编辑了文档，随后合并进来。项目设置说的是“新结构”，合并进来的文档却是“旧结构”，而没有任何信息能告诉你哪份是哪种。

## 我们的做法

我们的可追溯性工具会把结构版本写进它管理的每份文档：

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

相关的规则如下：

- **这个键由工具写，人不写**。没有人手工编辑版本号。
- **用一项检查列出需要迁移的文档**。`upgrade --check` 会打印出版本比工具旧的文档的 ID。
- **迁移只动这些文档**。`upgrade` 迁移列出的文档，并更新它们的版本。已经是当前结构的文档不会被重写，所以 diff 里只有真正的迁移。
- **没有版本，就当作“版本出现之前”**。没有这个键的文档，视为由加入这个键之前的最后一个工具版本所写。自动迁移会在第一次运行时写入这个键。
- **比工具更新的文档不动**。如果文档标明的版本工具不认识，工具会拒绝重写或迁移它，lint 也会报错。这样，某人机器上的旧版工具就无法把更新的文档降级。

```text
$ acme-trace upgrade --check
2 documents are on an older shape (current: 3)
  REQ-0031  version 2  (merged from another branch)
  DES-0007  version 2
run `acme-trace upgrade` to migrate them
```

## 代价与不适用的场景

- 每个受管理的页面多一个键。不运行你的工具的读者，看到的是一个看不懂的数字。
- 每次改结构都要写一个迁移，而且工具必须保留旧的迁移，以便处理跳过了版本的文档。
- 有了“比工具更新”这个错误，每个人在处理已升级的文档之前都必须先更新工具。这本来就是目的，但确实会拖慢节奏。

如果你的工具从不改变所写内容的结构，或者文档总是从头重新生成，或者只有一个分支会写这些文档，就不必给每份文档加版本，bundle 级的设置就够了。

上一层也存在同样的问题。规范本身还处于 1.0 之前，次版本可能包含不兼容变更 (OKF v0.3 §12)。请在 bundle 根目录声明 `okf_version`，让消费者知道你的页面遵循哪一版规则 ([两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md))。

## 证据

证据等级：推论 (`reasoned`)。这是根据分支的合并方式推导出的设计决定，不是从事故中得来的教训。我们没有相关的事故记录，也没有统计过这项检查此后发现了多少次旧文档。
