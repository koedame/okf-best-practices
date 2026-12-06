---
type: Practice
title: 智能体重写页面后，人工评审就成了历史
description: 在 OKF v0.3 中，早于最近一次实质性变更的评审不再算数，所以智能体每重写一次，页面就退回 unverified。我们保留了这条规则，要求每个智能体列出被它作废的评审；约 300 份文档中只剩 9 份仍有有效评审之后，我们把人工评审的范围收窄到需求。
tags: [trust, review, agents]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/ai-edits-demote-human-review.md
x-okfbp-source-sha256: "82dcee616148ff32e5f6322807165c12726ab5b930e3ec723b301af64588ac51"
---

# 智能体重写页面后，人工评审就成了历史

人工评审只担保评审者读过的那段文字。智能体改变了这段文字的含义，评审就不再适用，OKF v0.3 也是这样规定的：页面退回 `unverified`。不要绕开这条规则，而要围绕它设计流程。

## 规范的规定

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `generated.at` 定义为内容最近一次实质性变更；修改空白、格式或修复链接都不更新它 (OKF v0.3 §5.2)。`verified` 事件的 `at` 不早于 `generated.at` 时才算数，信任层级只根据这些当前有效的事件计算 (OKF v0.3 §5.3)。这是 v0.2 到 v0.3 的两项不兼容变更之一：页面从此可能从 human-reviewed 降下来 (OKF v0.3 §13.1)。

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

`verified` 条目还在，但已经是历史：既不会被删除，也不会再被计入。

## 经过

我们的可追溯性文档 (需要、需求、设计、测试设计) 大多由编码智能体起草和更新。每次实质性编辑都用工具的 stamp 命令记录，`generated.at` 和页面的指纹随之更新。信任层级由工具按上面的规则计算，不存储在页面上。

所以，智能体每编辑一次，被改动页面的人工评审就失效一次。在一个约 300 份文档的 bundle 里，只有 9 份还有当前有效的人工评审。状态界面显示约 290 份文档未评审。这个数字没错，但没有用：它不能告诉任何人该从哪里着手，而且只要智能体还在编辑，它就永远降不下来。

还有一个不那么显眼的风险。工具里的人工 verify 命令传入什么执行者就记录什么，谁都能运行。工具本身无法阻止智能体自己写上 `human:docs-lead`，让页面重新显得像评审过。

## 我们的做法

![只有新的人工评审才能恢复 human-reviewed；含义不变的编辑不会让评审失效。](ai-edits-demote-human-review.svg)

**保留这条规则**。工具的使用指引写得很明确：重写之后失去评审不是缺陷，正是设计的核心。如果含义变了评审还延续，就等于声称有人批准了他根本没看过的文字。

**每个智能体都要报告被它作废的评审**。工作结束时的报告必须按 ID 列出人工评审已变成历史的每份文档，并请求重新评审：

```text
Reviews dropped by this change (please review again):
- REQ-0014 Retry limits per job type
- REQ-0021 Alert when the queue is older than one hour
```

**不替别人记录评审**。只有某人评审了某个页面、点了这个页面的名并明确说过已评审，才写 `human:<id>`。智能体从不写。实现者也不评判自己的实现：由另一个智能体在单独的会话中检查，并留下证据。

**人工评审只覆盖意图层**。我们不再要求人评审每一份文档。项目配置里列出需要人工评审的文档类型；采用较轻起步配置的新 bundle 只列需要和需求。设计、测试设计等其余文档都标为“仅由智能体判断”，改由指纹、链接复查和测试来保障。状态界面只统计这个范围内的评审，范围外的文档显示为“不在人工评审范围内”，而不是“未评审”。我们没有新增信任层级：范围外没有人工评审的页面，按规范的规则仍然是 `unverified`。

**含义不变的编辑保留评审**。改错别字、调格式、修链接，或者把术语换成术语表中的等价词，都用 trivial stamp 记录，不更新 `generated.at`，这是规范允许的 (OKF v0.3 §5.2)。工具的 diff 报告会列出评审保留着而内容变了的每份文档，评审者可以据此核实“只是错别字”是否属实。滥用这一点本身就是陷阱；参见[真实变更用了 trivial stamp，下游就全都看不到](trivial-stamps-hide-real-changes.md)。

## 代价与不适用的场景

- 智能体每改变一次页面含义，人就要重新评审一次自己批准过的页面。收窄范围，正是为了让这份负担小到跟得上。
- 范围之外的页面没有人读过。如果设计必须有人签字确认 (比如出于监管要求)，就不能收窄范围，只能增加评审者。
- 如果大部分页面由人来写、智能体很少编辑，这条规则就很少触发，报告和范围限定对你来说是多余的流程。

## 证据

证据等级：亲历 (`experienced`)。规则来自规范 (OKF v0.3 §5.3、§13.1)。“约 300 份中只有 9 份”是对一个 bundle 的一次观察，也是我们收窄范围的直接原因。作废评审的报告和“不替别人记录评审”的规则，是我们此后一直遵守的决定；评审被作废的频率没有测量过。
