---
type: Practice
title: 把 type 词表固定在一张小表里
description: 规范不对 type 的取值做注册，所以除非你自己固定这份列表，bundle 会逐渐出现近义词。把允许的 type 放在一张表里，其他一律拒绝，并在提示中带上这张表；修改这张表、写作规则和检查要在同一次变更里完成。
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# 把 type 词表固定在一张小表里

任何字符串都是有效的 `type`，所以 bundle 之外没有任何东西会阻止 `Playbook`、`Runbook` 和 `How-to` 在三个目录里表示同一件事。我们把允许的 type 放在一张约十几项的表里，由一项检查拒绝其他的 type。这是我们设定并强制执行的规则，不是测量出来的。

## 规范留白的部分

在[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中，`type` 是一个简短的字符串，例如 `Metric`、`Playbook` 或 `Reference`。"OKF does not register type values centrally. Consumers MUST accept unknown types" (OKF v0.3 §4.1)，意思是 OKF 不集中注册 type 的取值，消费者必须接受未知的 type。对于一个要跨组织使用的格式，这样做是对的：读取方不能因为某个 bundle 的 type 是新的就拒绝它。这也意味着，固定词表的地方只能在生产者一侧，也就是你自己的 bundle 里。

## 我们做了什么

允许的 type 放在一张配置表里。bundle 的写作规则带有同一份列表，并为每个 type 写了一行说明何时使用。我们写的检查工具读取这张表，拒绝任何 `type` 不在其中的页面。

下面是本指南使用的词表，可以复制并按需调整：

| type | 用于 |
|---|---|
| Overview | 一个入口，说明某一部分或某个 bundle 是什么 |
| Concept | 对一个想法或格式的某个部分的解释 |
| Practice | 可以去做的事，以及我们如何知道它有效 |
| Pitfall | 出了问题的事，以及我们对此做了什么 |
| Comparison | OKF 与另一种做法并排比较 |
| Playbook | 需要按顺序执行的步骤 |
| Reference | 供查阅的事实：术语、键、设置 |
| Policy | 这个 bundle 遵循的一条规则 |

检查工具从配置中读取这份列表：

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

当某个页面使用了列表之外的 type，提示中会带上整个词表，并说明新的 type 该加在哪里，这样写作者无需搜索，就可以选一个已有的 type，或者新增一个：

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

新增一个 type，是一次涉及三处的变更：这张表、写作规则里的那一行，以及任何依赖该 type 的检查。把它们拆开，就可能出现规则描述了一个检查工具会拒绝的 type，或者检查工具接受了一个没人解释过的 type。

type 也会不再被使用。当一组设计页面转到另一个工具之后，它们的 type 仍留在表里，这样剩下的页面仍能通过，而写作规则把它们标为不用于新页面。

## 每个 bundle 一个词表

后来我们引入了一个可追溯性工具，它有自己固定的 type 名称，例如 `Requirement` 和 `Detailed Design`，并按文档标识符来检查它们。我们预计它的词表会与我们的词表在共用的 bundle 里发生冲突，所以把它的文档放在一个单独的 bundle 里，用它自己的检查工具。每个 bundle 有一个词表，以及一个强制执行它的工具。一个页面永远不必同时满足两份列表。

## 代价，以及何时不要这样做

代价是边缘处的摩擦。一种新的页面意味着先要做一个简短的决定，再做一次涉及三处的变更，页面才能合并。这种摩擦正是目的所在：它迫使人回答这个问题：“这是一种新的类型，还是只是换了名字的 Playbook？”

把这种限制只放在生产者一侧。读取别人 bundle 的工具，必须接受它从未见过的 type (OKF v0.3 §4.1, §11)。

只有一个写作者的小 bundle，可能不需要这项检查。写作者越多，这项检查的价值越大，读者 (例如按 `type` 过滤的智能体) 越多，它的价值也越大。

## 我们怎么知道

这是 `reasoned`。我们在大多数页面出现之前就设定了这张表，此后一直在强制执行它。我们没有让一个 bundle 不带它运行，来比较 type 会漂移到什么程度，也没有被拒页面的数量。把可追溯性工具放在它自己的 bundle 里，这个决定是 `anticipated`：我们避开了冲突，而不是为它付出代价。
