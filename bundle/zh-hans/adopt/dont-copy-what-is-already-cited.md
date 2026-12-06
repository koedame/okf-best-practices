---
type: Practice
title: 已按编号被引用的记录，指向原件而不复制
description: 新的 bundle 要用到已有的编号记录 (例如被引用超过 1,000 次的决策记录) 时，让记录留在原处，从外部指向它们。复制会让两样东西共用一个 ID；用同一个前缀新建 type，则会让每个 ID 都产生歧义。
tags: [adoption, identifiers, decision-records]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/dont-copy-what-is-already-cited.md
x-okfbp-source-sha256: "7aa64a8d9dae41a0ce9edac7c7535e55b7fda657414bad7a2496e035eb301842"
---

# 已按编号被引用的记录，指向原件而不复制

如果现有记录已经按编号被引用，就不要把它们复制到新的 bundle 里，也不要新建沿用同一前缀的文档 type。让原件保持为唯一的一份，从新的 bundle 指向它。

## 经过

我们有约 190 条决策记录，每条都以“前缀加编号”命名，例如 `DEC-17`。其中约 140 条在自己的文件夹之外被引用过，约 390 个文件中共有约 1,200 处引用。决策记录在做出决定后就不再编辑；决定变了，就写一条新记录取代旧的。其他所有地方用的都是记录的编号和位置。

后来我们引入了一个可追溯性工具，它带有自己的 bundle。这个工具用“type 前缀加编号”标识每份文档，并自带一个使用同一前缀的决策记录 type。它从文档文本和测试名称中读取这些 ID，以此推断哪个测试覆盖了哪份文档。

我们预计，把现有记录移动或复制到新的 bundle 里会出现两个问题：

- **两样东西共用一个 ID**。旧文件夹里的 `DEC-17` 和新 bundle 里的 `DEC-17`，要么是不同的文件，要么是同一文件的两份副本，而副本会逐渐分歧。引用 `DEC-17` 的人，可能指的是其中任何一个。
- **ID 被误读**。即使不复制，只要启用工具自带的决策 type，工具就会把文本和测试名称里现有的每一处 `DEC-` 都当成自己的文档。

## 我们的做法

原始记录留在原处，自成一个 OKF bundle，使用 `type: Decision`。可追溯性 bundle 根本不启用决策记录 type，并用一个自动化测试把关：有人添加这个 type，测试就会失败。

可追溯性 bundle 中的某份文档依赖某项决策时，通过一份很小的外部引用文档指向原件。这份文档不写自己的摘要，只包含原件变化时足以察觉的内容。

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

`resource` 是可选键，指向概念所描述的资源 (OKF v0.3 §4.1)。原件位于同一仓库的另一个 bundle 时，有个细节很重要：解析后落在 bundle 根目录之外的相对路径算作外部路径，消费者不得把它当作本地文件读取 ([OKF v0.3 §6](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。所以要像上例那样使用 URL，或者由你自己的工具解析路径。不要指望通用消费者会顺着 `../../decisions/…` 走出 bundle。

## 代价与不适用的场景

- **每条被引用的记录要多一份小文档**。只需为新 bundle 里有文档依赖的记录写外部引用，不必每条都写。
- **只能检测变化**。外部引用只告诉你原件变了，不告诉你变了什么，也不告诉你这个变化是否重要；这些要有人去读原件才知道。
- **有一道防护要维护**。工具配置变化时，禁止重复 type 的那个测试必须保留下来。

如果现有记录在任何地方都没有被引用，或者它们的编号与新工具使用的前缀都不重叠，移动它们比镜像它们更省事。如果确实要移动，要让旧路径继续有效；见[保持路径稳定](keep-paths-stable.md)。

## 证据

证据等级：预判 (`anticipated`)。我们从没复制过这些记录，所以没有见到冲突真正发生。引用数来自做决定时对仓库的一次搜索。ID 被误读的风险，那个可追溯性工具在自己关于现有代码库的指南里描述过。路径离开 bundle 根目录时的规则见规范 (OKF v0.3 §6)。

风险有多大，这一部分是我们后来测量的。现在约有 220 条记录，在约 760 个文件中被引用约 3,200 次。在可追溯性 bundle 内部，56 个文档里有约 180 处提及用了决策记录的前缀，约 120 个测试文件里还有约 210 处。一旦启用工具的决策记录 type，这些提及每一处都会被工具读成它自己的文档。我们曾在一份副本上试着引发冲突：启用这个 type，并把记录复制进去。但工具没有加载以这种形式复制进来的记录，所以我们没能观察到冲突。页面的核心主张仍定为预判 (`anticipated`)。
