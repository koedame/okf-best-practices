---
type: Practice
title: 跨多个仓库的产品只用一个 bundle，每项共同约定只写一次，结果按仓库分开
description: 客户端和服务端分在不同仓库时，需求仍然是同一套。把一个 bundle 放在两个仓库之外，两者之间的每个接口只用一份文档描述，用共同的上游标明并行的实现，测试映射和结果则按仓库分别保存。
tags: [adoption, repositories, traceability]
x-okfbp-nav-title: "跨仓库只用一个 bundle"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/one-bundle-across-repositories.md
x-okfbp-source-sha256: "cd18d58861281de75f26972d4523ed6b0eb589a45541b1da74f31e3b0cb19f61"
---

# 跨多个仓库的产品只用一个 bundle，每项共同约定只写一次，结果按仓库分开

客户端和服务端是两个仓库的产品，需求和要求只有一套，而不是两套。如果每个仓库各有一个 bundle，两者之间的约定就会写两遍，两份副本渐渐走样。只保留一个 bundle，把约定放在一处，凡是取决于某个仓库自身历史的内容（测试映射、结果、过时判定），则按仓库分开。

## 我们的决定

我们推想了两个问题，并选了一种布局来避开它们。这两个问题我们都没有遇到过，所以这一页是论证，不是测量。

- **约定重复。** 客户端与服务端之间的消息格式，对双方都重要。写进各个仓库的文档，就会有两个版本，而且没人去比对。
- **一个仓库的历史把另一个仓库的结果判为过时。** 我们的可追溯性工具通过查看之后的提交来判定测试结果是否已经过时。如果两个仓库的结果按同一段历史来判断，客户端的一次提交就会让服务端的结果显得陈旧。

布局如下：

```
product-docs/                 the bundle's own repository (or folder)
  trace.yaml                  configuration: points at the code repositories
  docs/
    index.md                  bundle root (OKF v0.3 §8.1)
    interfaces/               one document per agreement between repositories
    ...
client-repo/                  code only; no files of our tool inside
server-repo/                  code only
```

配置把代码仓库指定为与 bundle 并列的目录：

```yaml
code_root: ../repos
repos: [client-repo, server-repo]
```

- **一个 bundle，放在自己的仓库或文件夹里。** 两个代码仓库都不存放工具的文件。需要同时描述双方的文档，有了合适的位置。
- **每项共同约定一份接口文档。** 双方的设计文档都链接到它，约定不复制到任何一方。在我们的工具中，接口文档被标为两侧各有一个并行实现（`parity: true`），这样一侧变化时，影响命令就会列出另一侧。
- **测试映射和结果按仓库分开。** 把测试映射到设计的命令，以及读取测试结果的适配器，都带一个仓库参数。结果文件属于某一个仓库，它是否过时只按该仓库的历史判断。
- **并行的实现共用一个上游。** 同一个行为被实现了两次时，比如在两个 UI 框架里，就标明共同的规范或需求。这样对它的改动，会指向每一个实现。

## 代价与不适用的场景

- **多出第三处。** 必须有人负责 bundle 的仓库，修改一项约定，既要在那里提交，也要在代码仓库里提交。
- **代码仓库里的改动不会提醒作者去更新 bundle。** 文档放在别处，所以这个联系只能来自工具的检查，而不是来自拉取请求。
- **没用过的功能。** 我们没有发现哪个 bundle 真正用过并行标记，也没有在实践中运行过影响列表或按仓库分开的结果文件。在依赖它之前，先在一份小的副本上确认你的工具确实照文档所说的去做。
- **只有一个仓库，或者几个仓库之间没有共同点时，不值得。** 相反的情形，即一个项目有两个 bundle，也有自己的问题；参见 [同一项目的第二个 bundle，若不规定两者的关系，就会与第一个渐行渐远](two-bundles-for-one-project.md)。

## 证据

证据等级：`reasoned`。我们是根据该工具的指南和它过时检查的工作方式选了这种布局，我们自己的工作中有一个跨多个仓库的产品用了它：客户端和服务端共用一个 bundle，该 bundle 指向两个仓库。它是否防住了遗漏的改动，我们没有测量，多出一个仓库的代价也没有统计。换一组工具，可能需要不同的划分。
