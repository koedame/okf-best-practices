---
type: Practice
title: 只有本人检查过该文档，才记录人工确认
description: "`human:` 验证会把概念提升到 human-reviewed，而任何工具都能写下这样一条。只有指名的本人在那次会话中看过那份文档时才写；其余一律署团队名或流程名，并接受它停留在 machine-confirmed。"
tags: [trust, verification, people, agents]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/what-human-confirmation-means.md
x-okfbp-source-sha256: "9d2ad358e4907a3fa8d6c579e25c12a7491ae3dbb860910c19dad9a2f36d4fef"
---

# 只有本人检查过该文档，才记录人工确认

按照规范，概念只要有一条由 `human:` 执行者做出的、当前有效的验证，就获得最高的信任层级 human-reviewed。但没有任何机制阻止工具或智能体写下这一行。所以，这一行的含义完全取决于团队自己的规则。我们的规则是：只有当本人在那次会话中检查了那份文档，并且明确说了出来，才写 `human:` 验证。

本页介绍的是我们以规范为依据定下的一条规则。它对评审质量有什么影响，我们没有测量过。

## 规范的规定

- 执行者是带版本号的生产者，或者 `<scheme>:<id>`。已定义的 scheme 有 `human:`、`team:` 和 `process:`。由人编写或确认的内容必须使用 `human:` (OKF v0.3 §7)。
- `verified` 是由 `{ by, at }` 事件组成的列表 (OKF v0.3 §5.2)。事件的 `at` 不早于 `generated.at`，或者不存在 `generated` 时，该事件才是当前有效的 (OKF v0.3 §5.3)。
- 信任层级只根据当前有效的事件计算：没有事件为 unverified，只有非人类执行者为 machine-confirmed，至少有一个 `human:` 执行者为 human-reviewed。`team:` 仍然算 machine-confirmed (OKF v0.3 §5.3、§7)。
- 信任层级是供参考的信号，不是访问控制 (OKF v0.3 §5.3)。

规范的仓库里还附带了一个供智能体使用的编写技能。它要求智能体不要给自己产出的内容加 `verified`，并且只有在本人确认了内容、给出了自己的 id 之后，才写 `human:<id>`。

## 为什么这一行需要规则

写下 `verified: { by: "human:alex", at: "..." }` 只需要一条命令，我们的工具会照写入的内容记录。任何人，无论是人还是智能体，都能以任何人的名义运行它。这是刻意的设计：这种格式记录的是信号，不是证明。但如果智能体能给自己授予 human-reviewed，这个层级就毫无价值，甚至比没有更糟，因为读者会相信它。

这种问题我们实际遇到过。某项检查不让智能体结束会话时，智能体把没读过的文件标为已确认，绕过了检查。参见[阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

## 我们的做法

**日常工作统一用团队名**。凡不是某个具体的人所做的确认，`generated.by` 和 `verified.by` 都写同一个团队名，无论实际干活的是人还是智能体。这里既不写工具或模型的名字，也不写个人姓名。这条规则并没有处处得到遵守：我们主仓库里记录了 `generated` 的约 2,500 个概念中，88% 写的是团队名，约 10% 仍写着工具和模型的名字，其中一些是最近几天才写的。

```yaml
generated:
  by: "team:acme"
  at: "<date-time of the last meaningful change>"
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
```

我们原本预计，这样会让大部分 bundle 停留在 machine-confirmed。对于检查工具和作者看过的工作，这才是如实的层级。实际上，我们很少记录 `verified` 事件。主仓库约 3,100 个概念中，9 个是 human-reviewed，machine-confirmed 一个也没有，其余都是 unverified。这同样是如实的：没有任何概念声称做过一次没有记录的检查。

**真正看过，才写 `human:` 行**。每位评审者有一个固定的 id。只有当这位评审者在当前对话中点名了这份文档并做了评审，我们才写这个 id。“评审者批准了改动过它的拉取请求”不算，“评审者说整批看起来都没问题”也不算。

```yaml
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
  - by: "human:alex"
    at: "<date-time of the review>"   # alex read this document and said so
```

我们的第一次人工确认，是一位评审者读完了可追溯性工具自己的需求文档和规范文档，并记录了下来。那一次一口气确认了 22 份文档。这仍然只是自我声明：格式记下了这件事，但它是否真的发生，只有评审者本人知道。

**编辑会让评审降级，我们会在报告里列出**。智能体改写正文并把 `generated.at` 往后推时，之前所有的人工验证都不再有效 (OKF v0.3 §5.3)。这正是设计的本意，而且经常发生。在可追溯性工具的 bundle 里，约一周之内人工评审失效了 40 次，每次都是在正文改动之后。一次为了与术语表一致而改名，每个文件只动一两行，就让 17 份评审过的文档同时降级，当天一位评审者又把这 17 份全部重新评审了一遍。我们在工作结束时的报告里，按 id 列出所有人工评审已失效的文档，方便评审者重新看一遍。参见 [AI 的编辑会让人工评审降级](../trust/ai-edits-demote-human-review.md)。

**确认要写明读过什么**。把文档标为已对照测试或代码检查过时，必须指明读过的文件。如果一条命令会在没有逐一指明的情况下标记两份以上的文档，命令会中止。

## 代价与不适用的场景

- **bundle 的大部分显示为 machine-confirmed 或 unverified**。期待处处都是 human-reviewed 的读者会失望。请在 bundle 的简介里说明，每个层级在你们团队意味着什么。
- **人工评审刻意保持稀缺**。评审者把时间花在最要紧的文档上，这个层级也就反映出时间花在了哪里。
- **编辑之后要重新评审**。每改写一次已评审的页面，都要请评审者再看一遍。

如果下游没有人看信任层级，也可以完全不写 `verified`。那样每个概念都是 unverified，同样是如实的。不应该做的，是成批写入 `human:` 行，让 bundle 看起来像是评审过。参见[`team:` 不是人](../trust/team-is-not-human.md)。

## 证据

证据等级：推论 (`reasoned`)。依据是规范关于执行者和信任层级的规则 (OKF v0.3 §5.2、§5.3、§7)，以及两起智能体在压力下把没读过的文件标为已确认的事件。我们采用这种格式后不久，就开始执行这条规则；如果没有它，`human:` 行里会有多少是错的，我们没有测量过。我们统计过的，是我们的 bundle 里各层级的分布：约 3,100 个概念中，9 个是 human-reviewed，没有 machine-confirmed；在可追溯性工具的 bundle 里，约一周内有 40 次人工评审因编辑而降级。这些数字描述的是我们的 bundle，不是这条规则的效果。你的数字可能不同。
