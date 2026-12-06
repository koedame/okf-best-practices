---
type: Practice
title: 只使用 draft、stable 和 deprecated，并且只对 stable 严格要求
description: OKF 把这三个以外的任何 status 值都视为非当前，所以自定义的值会悄悄地把页面从当前知识中移除。我们只用这三个值，用扩展键标记尚未决定的提案，让 draft 页面违反规则时只给警告，等有人评审、页面变为 stable 之后，再把这些警告升级为错误。
tags: [trust, lifecycle, status]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "f6d1c7832a4e29b6865bee1236cf1f9731b1f75b7f36b38e76a2caf8dfda718b"
---

# 只使用 draft、stable 和 deprecated，并且只对 stable 严格要求

OKF 中 `status` 有三个值，任何其他值都会让页面从消费者视为当前的内容中消失。请只用这三个。其他状态放进扩展键，并用 `draft` 允许进行中的工作，同时让 `stable` 页面遵守每一条规则。

## 规范怎么说

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `status` 定义为 `draft`、`stable` 或 `deprecated` 之一，缺少 `status` 表示 `stable`。未知的值不是 stable：消费者在收窄到当前知识时会把这样的页面排除在外。`superseded_by` 是一个路径，只有当 status 为 `deprecated` 时才有含义。概念被移动或删除时，应当在旧路径上保留一个简短的已弃用概念 (OKF v0.3 §5.4)。规范在 v0.3 的澄清事项中列出了“未知的 `status` 不是 stable”(OKF v0.3 §13.2)。

所以，发明 `status: proposed` 或 `status: in-review` 的团队，并没有增加一个状态。它把这些页面对任何筛选当前知识的消费者隐藏了起来。

## 我们做了什么

**只用三个值**。我们的可追溯性文档从不带第四个值。尚未决定的提案改用扩展键：

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

这个页面作为 draft 对每个 OKF 消费者仍然可见，而我们自己的工具可以通过这个扩展键找到提案。

**对 draft 宽松，对 stable 严格**。我们的可追溯性工具按项目的规则 (必需的小节、指向上游文档的链接、测试覆盖) 检查每份文档。对于 `draft` 文档，违反规则只是警告，即使这条规则是错误级别的规则。它会显示在列表里，但不会让构建停下。有人评审这份文档并记录评审之后，工具把它设为 `stable`，从那以后，同样的违规就是错误。

| Status | 违反规则 | 谁来改变它 |
|---|---|---|
| `draft` | 警告；列出，构建继续 | 智能体和人这样写下 |
| `stable` | 错误；构建失败 | 人，通过记录评审 |
| `deprecated` | 不在覆盖和规则范围之内；指向它的链接会被报告 | 替换它的人；一个页面替换它时用 `superseded_by` |

**评审之前先提醒评审者**。评审会改变什么会让构建失败。请某人评审一份文档时，我们先告诉他：“一旦你评审了它，它的缺口就会开始让构建失败。”不知道这一点的评审者，可能批准一个页面，让主分支对所有人变红。

**先宽松，以后再收紧**。我们采用这个工具时创建的所有可追溯性文档都未经评审，所以在有人评审它们之前，没有一份能让构建停下。这个工具还允许项目先用较轻的规则配置，以后再提高严格程度。

**弃用，不要删除**。被替换的文档保留在原处，带上 `status: deprecated`。覆盖和规则会跳过它，指向它的链接会被报告，以便把它们改到后继页面，历史仍然可读。如何指向后继页面，参见 [superseded_by 要写成相对于页面的路径](../links/superseded-by-needs-bundle-paths.md)。

## 代价，以及何时不要这样做

- 这三个值无法表达“评审中”“法务已批准”或“被阻塞”。这些放进扩展键，通用的 OKF 消费者会忽略它们。
- draft 页面可能堆积起没有人读的警告。严格要求只随评审到来，所以没有人评审的 bundle 会永远保持宽松。
- 因为缺少 `status` 表示 `stable` (OKF v0.3 §5.4)，不带 status 写出的页面，从一开始就要遵守每一条规则。如果你的工具会生成页面，就让它明确写上 `status: draft`。

如果你不对页面运行规则，draft 与 stable 的严格程度之别对你就无关紧要。第一条规则仍然适用：不要发明 status 值。

## 我们怎么知道

证据等级是 reasoned。这些是建立在规范对 `status` 的定义 (OKF v0.3 §5.4) 之上的设计规则。我们没有测量自定义的 status 值对消费者造成了什么；我们避开它，是因为规范已经写明了会发生什么。
