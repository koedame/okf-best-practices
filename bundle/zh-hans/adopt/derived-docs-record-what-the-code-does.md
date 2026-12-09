---
type: Practice
title: 根据现有代码写成的文档，记录的是代码做了什么，而不是谁想做什么
description: 由代码生成的文档描述的是代码当前的行为，包括其中的缺陷。要把它标为派生的，只有读过它的人才能确认，对分不清是缺陷还是本意的每一点，各开一个未决问题，不要写进正文。
tags: [adoption, brownfield, trust]
x-okfbp-nav-title: "派生文档不等于本意"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/derived-docs-record-what-the-code-does.md
x-okfbp-source-sha256: "286a284adc702d643986c2ee17ada7354bc4c013fc3bf92399b1b6d79124199b"
---

# 根据现有代码写成的文档，记录的是代码做了什么，而不是谁想做什么

给一个还没有文档的代码库引入 OKF 时，最初的文档是根据代码写出来的，往往出自 LLM 智能体之手。这样的文档说的是代码今天做了什么，说不出代码本来应该做什么。要把两者分开：把文档标为派生的，有人读过之后才算已确认，凡是无法归类的点，各自单独开一个未决问题。

## 我们的决定

我们预料到会有这个问题，所以在生成任何文档之前就定好了规则。道理很简单：一个把价格舍入错了的函数，和一个有意那样舍入的函数，在读代码的人看来是一样的。如果生成的文档把这种行为写成需求，缺陷就成了规范，之后建立在这份文档上的每个测试和评审，都在保护这个缺陷。

我们对由现有代码生成的文档定了这些规则：

- **标明内容的来历。** 我们的可追溯性工具为此保留了一个键，值是 `derived`，等有人评审过该文档后再升为 `authored`。规范里没有这样的键。它是我们自己的 `x-` 键，规范把这类键留给生产者自行决定（OKF v0.3 §4.1）。
- **不要批量确认。** 带有 `human:` 执行者的 `verified` 事件，表示这个人检查过该文档（OKF v0.3 §7）。给一整批生成的文档都加上它，等于声称有人读过实际上没人读过的文档。参见 [只有本人检查过该文档，才记录人工确认](../people/what-human-confirmation-means.md)。
- **描述行为时不要顺手改进它。** 如果代码在读者以为会报错的地方返回了 `null`，文档就写它返回 `null`。
- **不要凭空编出上游。** 上游没有任何依据的需求，就保持没有上游链接。可追溯性检查会把它报告为缺口，这是符合事实的。
- **把每个疑问变成一个未决问题。** 分不清是缺陷还是本意时，不要在正文里写一句含糊的话。每一点单独建一份文档作为一个问题，并链接到它所涉及的文档。

问题的样子如下。`Question` 类型是我们自己为未决问题定的文档类型：

```markdown
---
type: Question
title: Does a refund of zero units mean "cancel" or "invalid"?
description: The refund function accepts zero units and returns success without a record. Nothing we found says whether that is intended.
tags: [refunds]
---

# Does a refund of zero units mean "cancel" or "invalid"?

What the code does: accepts 0, writes nothing, returns success.
What we found: no test, no comment, no caller that passes 0.
Document concerned: [Refund behavior](/specs/refund-behavior.md)
```

疑问只存在于问题这一个地方。行为文档继续写代码做了什么。有人回答了问题之后，答案写进行为文档或修复里，问题随之关闭。

## 文档走在代码前面或落在后面时

有时文档是目标，而代码已经走远了。只有两种情况才把文档改回代码的状态：负责该决策的人批准了代码所做的改动；或者两份文档因抄写错误或过时的进度说明而互相矛盾，且哪一边正确很清楚。没有证据，或者这个选择决定产品的行为时，就交还给负责人。改动文档时，要记下是谁决定的、依据是什么；由智能体做出、却没有任何人委托的决定，应当拒绝。

## 代价与不适用的场景

- **最初的文档更慢。** 生成的文档在有人读之前一直处于未确认状态。如果永远没人读，派生标记虽然如实，文档的可信度仍然很低。
- **问题清单越来越长。** 每个疑问都成为一份文档。开始时会有很多，生成之前就要定好由谁来回答。
- **文档先行时用不着。** 如果是人先写文档、后写代码，文档记录的就是本意，以上都不适用。

## 证据

证据等级：`reasoned`。这些规则是我们根据生成式描述的工作方式选定的，没有测量过效果。我们没有统计派生文档暴露了多少缺陷，也没有统计有多少问题促成了修复。在一个约 370 份文档的 bundle 中，约 270 份带派生标记，约 100 份带 authored 标记，有人评审过的是 8 份。这个 bundle 里有没有哪个决策把文档改回了代码的状态，我们没有检查。你的数字会有所不同。
