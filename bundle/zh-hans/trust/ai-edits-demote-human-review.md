---
type: Practice
title: 智能体重写页面时，人工评审就成了历史
description: 在 OKF v0.3 中，早于最近一次实质性变更的评审不再算数，所以智能体每重写一次，页面就退回到 unverified。我们保留了这条规则，让每个智能体列出它使评审作废的页面，并在约 300 份文档中只有 9 份仍有有效评审之后，把人工评审收窄到需求。
tags: [trust, review, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/ai-edits-demote-human-review.md
x-okfbp-source-sha256: "82dcee616148ff32e5f6322807165c12726ab5b930e3ec723b301af64588ac51"
---

# 智能体重写页面时，人工评审就成了历史

人工评审涵盖的是那个人读过的文字。智能体改变了这段文字的含义时，评审就不再适用，OKF v0.3 也是这样规定的：页面退回到 `unverified`。不要绕开这条规则，要在它的基础上建立你的流程。

## 规范怎么说

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `generated.at` 定义为内容最近一次实质性变更；空白、格式和链接修复不更新它（OKF v0.3 §5.2）。只有当 `verified` 事件的 `at` 不早于 `generated.at` 时，它才算数，而 trust tier 只根据这些当前有效的事件计算（OKF v0.3 §5.3）。这是从 v0.2 到 v0.3 的两项不兼容变更之一：页面现在可能从 human-reviewed 跌落（OKF v0.3 §13.1）。

```yaml
# A reviewer read the page at t2, after it was written at t1.
generated: { by: "team:acme", at: "<t1>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # current: human-reviewed
```

```yaml
# An agent changed the meaning at t3 and recorded it.
generated: { by: "team:acme", at: "<t3>" }
verified:
  - { by: "human:docs-lead", at: "<t2>" }  # t2 is earlier than t3: history, not current
# tier: unverified
```

`verified` 条目仍然在那里。它是历史。没有什么会删除它，也没有什么会把它算进去。

## 发生了什么

我们的可追溯性文档（需要、需求、设计、测试设计）大多由编码智能体起草和更新。我们的工具用一个戳记命令记录每次实质性编辑，把 `generated.at` 和页面的指纹向前推进。它根据上面的规则计算 trust tier，并且不存储它。

因此，智能体的每次编辑，都会清除它所改动页面的人工评审。在一个约 300 份文档的 bundle 里，只有 9 份有当前有效的人工评审。状态画面报告约 290 份文档未评审。这个数字是真的，但没有用：它没有告诉任何人该从哪里开始，而且只要智能体不停地编辑，它就永远不会下降。

还有一个更隐蔽的风险。工具里的人工 verify 命令会记录传给它的任何执行者，而任何人都能运行它。工具里没有任何东西能阻止智能体自己写上 `human:docs-lead`，让页面再次看起来像是评审过的。

## 我们怎么做

![只有新的人工评审才能恢复 human-reviewed；保持含义不变的编辑不会移除评审。](ai-edits-demote-human-review.svg)

**我们保留了这条规则。**我们工具的指引说得很直白：重写之后失去评审不是缺陷，而是设计的核心。评审如果延续到含义已变的内容上，就等于声称有人批准了他从未见过的文字。

**每个智能体报告它使哪些评审作废。**工作结束时的报告必须按 ID 列出每份人工评审跌入历史的文档，并请求重新评审：

```text
Reviews dropped by this change (please review again):
- REQ-0014 Retry limits per job type
- REQ-0021 Alert when the queue is older than one hour
```

**没有人替别人记录评审。**只有当那个人评审了那个页面、点了名并且说了，才写 `human:<id>`。智能体从不写它。实现某件事的一方也不对它做判断：检查智能体工作的智能体，在单独的会话中进行，并保留证据。

**人工评审只涵盖意图层。**我们不再要求人评审每一份文档。我们的项目配置列出了需要人工评审的文档类型，而采用较轻的起步配置的新 bundle，只列出需要和需求。设计、测试设计和其余文档，都标注为仅由智能体判断。它们改由指纹、链接复查和测试来保护。状态画面只统计这个范围之内的评审，并把其他文档显示为“人工评审范围之外”，而不是“未评审”。我们没有新增 trust tier：在这个范围之外，没有人工评审的页面按规范的规则仍是 `unverified`。

**保持含义不变的编辑保留评审。**错别字、格式修正、修好的链接，或者把某个术语换成它在术语表中的等价词，用 trivial 戳记记录，不更新 `generated.at`，规范允许这样做（OKF v0.3 §5.2）。工具的 diff 报告列出每份在评审被保留的情况下内容发生了变化的文档，所以评审者可以核对“只是错别字”的说法。滥用这一点本身就是一个陷阱；参见[对真实变更打上 trivial 戳记，会让下游的一切都看不到它](trivial-stamps-hide-real-changes.md)。

## 代价，以及何时不要这样做

- 每当智能体改变一个页面的含义，人们就要重新评审他们批准过的页面。收窄范围，正是让这份负担小到能跟得上的办法。
- 在范围之外，没有人读过这些页面。如果你的设计需要人工签字，例如出于监管原因，你就不能收窄范围，而需要更多评审者。
- 如果你的大部分页面由人来写，智能体很少编辑它们，这条规则就很少触发，那么报告和范围对你来说就是多余的流程。

## 我们怎么知道的

证据等级是 experienced。规则来自规范（OKF v0.3 §5.3、§13.1）。“约 300 份中有 9 份”这个数字，是对一个 bundle 的一次观察，也正是它让我们收窄了范围。报告以及“没有人替别人记录评审”的规则，是我们此后一直遵守的决定；我们没有测量评审被作废的频率。
