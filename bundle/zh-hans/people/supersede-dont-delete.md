---
type: Practice
title: 决策被取代时，保留旧记录并标记
description: 删除或改写旧的决策记录，会丢掉当时有效的推理。保留它：整份记录被取代时，把 status 设为 deprecated 并加上 superseded_by；只有一部分被取代时，用一行写明哪些部分仍然有效。
tags: [decisions, status, lifecycle, people]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/supersede-dont-delete.md
x-okfbp-source-sha256: "7f74de45f530863f0cccc987a90634086a7f7ac16ceaac46f3670d9e610807d5"
---

# 决策被取代时，保留旧记录并标记

新的决策不会抹去旧的决策。人和智能体仍然会通过链接、搜索和历史找到旧记录，他们需要立刻知道它已不再有效，以及应该去哪里看。我们保留每一份被取代的决策记录，用规范的 `status` 和 `superseded_by` 标记它，再写一行说明哪些内容仍然有效。

## 发生了什么

在几周之内，有两次，新的决策取代了先前的决策。

**部分取代**。先前的一份记录里有六项决策。第一项是“不要把我们的文档迁移到 OKF”。一周之内，一份新记录推翻了这一项决策，而其余五项，关于如何检测过时的，仍然有效。如果删除先前的记录，或者把它整体标记为已弃用，就会把五项仍然有效的决策藏起来。

**整体取代**。有一份记录规定，一项检查要拦下一次工作会话的结束；几天之后，另一份记录取代了它，让同一项检查改为发出通知 (参见[先用工具展示问题，再考虑用它拦下工作](visibility-over-enforcement.md))。旧记录里没有任何内容仍然适用。

## 我们做了什么

### 整份记录被取代：deprecated 和 superseded_by

规范给 `status` 三个值：`draft`、`stable` 和 `deprecated`，而 `superseded_by` 指明取代某个已弃用概念的那一个路径 (OKF v0.3 §5.4)。我们在旧记录上同时设置这两个，正文保持原样。

```yaml
---
type: Decision
title: "Block the end of a session until documents and code agree"
description: Replaced. The end-of-session check now notifies instead of blocking.
status: deprecated
superseded_by: 0058-warn-at-session-end.md
---
```

`superseded_by` 是路径字段。不以 `/` 开头的路径从包含它的文件所在目录解析；以 `/` 开头的路径从 bundle 根目录解析 (OKF v0.3 §6、§6.2)。请相对于旧记录来写。我们起初是从仓库根目录写这些路径的，两种形式都不是；参考验证器对其中十个给出了警告，还有一个指向了不存在的文件。参见 [superseded_by 需要 bundle 内的路径](../links/superseded-by-needs-bundle-paths.md)。

### 记录的一部分被取代：写明哪些仍然有效

`status` 描述的是整个概念，所以它没法表达“决策 1 被取代，决策 2 到 6 仍然有效”。我们让旧记录保持 `stable`，在它的 status 一节顶部写一行，并更新它的 `description`，让 index 也说明这一点：

```markdown
## Status

Accepted. Decision 1 (do not move documents to OKF) is replaced by
[0047 Adopt OKF for documents](0047-adopt-the-format.md). Decisions 2 to 6 still stand.
```

新记录在自己的 status 一节里，准确写明它取代了先前的哪一项决策。

### 移动或删除一个概念

同样的想法适用于任何概念，不只是决策。移动或删除一个概念时，规范说要在原路径留下一个简短的 deprecated 概念 (OKF v0.3 §5.4)，这样指向那里的链接仍然会落在一个说明发生了什么的地方。

## 为什么不删除

- **推理仍然可读**。旧记录说明了做决定时已知和假定的内容。如果它还列出了没有验证的内容，读者就能看出后来哪项假设落空了 (参见[给每份决策记录加一节“没有验证的内容”](write-down-what-you-did-not-verify.md))。
- **链接继续有效**。其他页面、提交信息和议题按编号引用旧记录。文件一删，它们全都变成损坏的链接。
- **读者可以过滤**。消费者不认识的 status 值不会被当作稳定的，而 `deprecated` 会把一个概念从当前知识中去掉 (OKF v0.3 §5.4)。遵循 `status` 的智能体会跳过旧记录，除非问到历史。

## 代价，以及何时不要这样做

- **文件更多**。被取代的记录会在 index 里不断累积。它们的 description 应当以“Replaced”开头，让浏览 index 的读者跳过它们。
- **部分取代需要小心**。那一行说明很容易忘记，检查工具又无法验证。把它作为新决策评审的一部分。
- **不适用于草稿**。从未被接受的记录可以删除或改写；没人依赖过它。

## 我们怎么知道

`experienced`：两种形式我们都用过，一次部分取代，一次整体取代；`superseded_by` 里的路径错误，是通过对我们的 bundle 运行规范的参考验证器发现的。
