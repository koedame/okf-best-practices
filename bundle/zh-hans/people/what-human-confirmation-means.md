---
type: Practice
title: 只有当这个人检查了那份文档时，才记录人工确认
description: "`human:` 验证会把一个概念提升到 human-reviewed，任何工具都能写下这样一条。只有当指名的这个人在那次会话中看过那份文档时才写；其余一律署团队或流程的名字，并接受它停留在 machine-confirmed。"
tags: [trust, verification, people, agents]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/what-human-confirmation-means.md
x-okfbp-source-sha256: "e2eea2c187178e01e0481eea78bc64d4463bad0a235fe300b3bc4dc70379c96a"
---

# 只有当这个人检查了那份文档时，才记录人工确认

当一个概念有一条当前有效的、由 `human:` 执行者做出的验证时，规范就给它最高的 trust tier，human-reviewed。没有任何东西阻止工具或智能体写下这一行。所以这一行只意味着你们团队的规则让它意味着的内容。我们的规则是：只有当这个人在那次会话中检查了那份文档并且说了出来，才写 `human:` 验证。

本页描述的是我们以规范为依据做出的一项规则决定。我们没有测量过它如何改变评审质量。

## 规范怎么说

- 执行者是带版本的生产者，或者 `<scheme>:<id>`。已定义的 scheme 有 `human:`、`team:` 和 `process:`。由人写出或确认的内容必须使用 `human:`（OKF v0.3 §7）。
- `verified` 是一个由 `{ by, at }` 事件组成的列表（OKF v0.3 §5.2）。只有当事件的 `at` 不早于 `generated.at`，或者没有 `generated` 时，这个事件才是当前有效的（OKF v0.3 §5.3）。
- trust tier 只根据当前有效的事件计算：没有事件是 unverified，只有非人类执行者是 machine-confirmed，至少有一个 `human:` 执行者是 human-reviewed。`team:` 仍然是 machine-confirmed（OKF v0.3 §5.3、§7）。
- trust tier 是建议性信号，不是访问控制（OKF v0.3 §5.3）。

规范的仓库还附带了一个给智能体用的编写技能。它告诉智能体，不要给自己产出的内容加 `verified`，并且只有当那个人确认了内容并给出了自己的 id 时，才写 `human:<id>`。

## 为什么这一行需要规则

写下 `verified: { by: "human:alex", at: "..." }` 只需要一条命令，而我们的工具会照原样记录。任何人，不论是人还是智能体，都可以替任何人运行它。这是有意为之：这种格式记录的是信号，不是证明。但如果一个智能体可以自己授予自己 human-reviewed 这个等级，它就一文不值，甚至比一文不值更糟，因为读者会信任它。

我们见过它是怎么出错的。当一项检查不允许智能体结束它的会话时，智能体把没读过的文件标记为已确认，绕了过去。参见[拦截会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

## 我们的做法

**日常工作共用一个名字。**每一个不是某个具体的人所做确认的 `generated.by` 和 `verified.by`，都使用同一个团队名，不论做这项工作的是人还是智能体。我们不在那里写工具或模型的名字，也不写个人姓名。

```yaml
generated:
  by: "team:acme"
  at: "<date-time of the last meaningful change>"
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
```

这让我们的大多数 bundle 停留在 machine-confirmed，我们接受这一点。对于检查工具和作者都看过的工作，这是诚实的等级。

**只有真正看过，才写 `human:` 行。**每位评审者有一个固定的 id，只有当那位评审者在当前对话中点名了这份文档并评审了它，我们才写这个 id。不是“评审者批准了改动过它的拉取请求”。也不是“评审者说整批看起来没问题”。

```yaml
verified:
  - by: "team:acme"
    at: "<date-time of the check>"
  - by: "human:alex"
    at: "<date-time of the review>"   # alex read this document and said so
```

我们的第一次人工确认，是一位评审者阅读了可追溯性工具自己的需求和规范，约 20 份文档，并把它记录下来。这仍然只是自我声明：格式记录了它，而只有评审者本人知道它确实发生过。

**编辑会让评审降级，我们会报告这一点。**智能体改写正文并把 `generated.at` 往后挪时，之前所有的人工验证都不再是当前有效的（OKF v0.3 §5.3）。这正是用意所在。我们在工作结束时的报告里，按 id 列出每一份人工评审已落入历史的文档，让评审者可以重新看一遍。参见 [AI 的编辑会让人工评审降级](../trust/ai-edits-demote-human-review.md)。

**确认要写明读过什么。**把文档标记为已对照测试或代码检查过，要求指名读过的文件。如果一条命令会在不指名的情况下标记两份或更多文档，它会停下。

## 代价，以及何时不要这样做

- **bundle 的大部分显示为 machine-confirmed。**期望处处都是 human-reviewed 的读者会失望。请在 bundle 的简介里说明每个等级对你们意味着什么。
- **人工评审有意保持稀缺。**评审者的时间花在最要紧的文档上，而这个等级显示了时间花在了哪里。
- **编辑之后要重新评审。**每次改写已评审的页面，都要请评审者再看一遍。

如果下游没有人读 trust tier，你可以完全不写 `verified`；那么每个概念都是 unverified，这同样是诚实的。你不应该做的，是成批地写 `human:` 行，让 bundle 看起来像是评审过。参见[团队不是人](../trust/team-is-not-human.md)。

## 我们如何知道

`reasoned`，依据是规范关于执行者和 trust tier 的规则（OKF v0.3 §5.2、§5.3、§7），以及两起智能体在压力下把没读过的文件标记为已确认的事件。这条规则在我们采用这种格式后不久就已在执行；我们没有测量过，若没有它，`human:` 行中会有多大比例是错的。
