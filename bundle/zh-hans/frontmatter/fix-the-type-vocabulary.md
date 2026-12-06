---
type: Practice
title: 用一张小表固定 type 的取值
description: 规范不登记 type 的取值，所以不自己固定一份列表，bundle 里就会慢慢出现意思相同的不同 type。把允许的 type 列在一张表里，其他一律拒绝，并在提示中给出这张表；改表、改写作规则和改检查放在同一次变更里完成。
tags: [frontmatter, type, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "b2f93a68ac83adc6ade0ceb7044ea80caabafa475ce20d2e4a2000b8db3fdbcf"
---

# 用一张小表固定 type 的取值

任何字符串都是合法的 `type`。所以在 bundle 之外，没有什么能阻止三个目录分别用 `Playbook`、`Runbook` 和 `How-to` 表示同一种页面。我们把允许的 type 列在一张十来项的表里，由一项检查拒绝表外的 type。这是我们自己设定并强制执行的规则，不是测量的结果。

## 规范留白的部分

在[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)里，`type` 是一个简短的字符串，例如 `Metric`、`Playbook` 或 `Reference`。"OKF does not register type values centrally. Consumers MUST accept unknown types" (OKF v0.3 §4.1)，意思是 OKF 不集中登记 type 的取值，消费者必须接受未知的 type。对一个要跨组织使用的格式来说，这样规定是对的：读取方不能因为某个 bundle 用了新的 type 就拒绝它。但这也意味着，词表只能在生产者一侧，也就是在你自己的 bundle 里固定。

## 我们的做法

允许的 type 放在一张配置表里。bundle 的写作规则里有同一份列表，每个 type 配一行说明，写明什么时候用。我们自己写的检查工具读取这张表，`type` 不在表里的页面一律拒绝。

下面是本指南用的词表，可以复制后按需修改：

| type | 用于 |
|---|---|
| Overview | 入口页，说明某一部分或某个 bundle 是什么 |
| Concept | 解释一个想法，或格式的某个部分 |
| Practice | 可以照着做的事，以及我们凭什么认为它有效 |
| Pitfall | 出过的问题，以及我们的应对 |
| Comparison | 把 OKF 和另一种做法放在一起比较 |
| Playbook | 要按顺序执行的步骤 |
| Reference | 供查阅的事实：术语、键、设置 |
| Policy | 这个 bundle 遵守的一条规则 |

检查工具从配置中读取这份列表：

```json
{
  "types": ["Overview", "Concept", "Practice", "Pitfall", "Comparison", "Playbook", "Reference", "Policy"]
}
```

页面用了表外的 type 时，提示里会列出整个词表，并说明新 type 要加在哪里。写作者不用到处找，就能选一个现有的 type，或者新增一个：

```text
practices/retry-budgets.md: type `Best Practice` is not in the vocabulary (Overview, Concept, Practice, Pitfall, Comparison, Playbook, Reference, Policy). To add a type, add it to "types" in okf-types.json
```

新增 type 要同时改三处：这张表、写作规则里的说明，以及依赖这个 type 的检查。如果分开改，就可能出现写作规则介绍了一个检查工具会拒绝的 type，或者检查工具放行了一个没人解释过的 type。

type 也会停用。有一组设计页面转到另一个工具管理之后，它们的 type 仍留在表里，好让剩下的页面继续通过检查；写作规则则把它们标为“新页面不要使用”。

## 每个 bundle 一份词表

后来我们引入了一个可追溯性工具。它有自己固定的 type 名称，例如 `Requirement` 和 `Detailed Design`，并按文档标识符检查。我们预计在共用的 bundle 里，它的词表会和我们的词表冲突，所以把它的文档放进单独的 bundle，用它自己的检查工具。每个 bundle 只有一份词表，由一个工具强制执行。没有哪个页面需要同时满足两份列表。

## 代价与不适用的场景

代价是新增页面种类时多了一道门槛。出现一种新页面时，要先做一个简短的决定，再同时改三处，页面才能合并。这道门槛正是目的所在：它逼人回答“这真是一种新的页面，还是换了个名字的 Playbook？”

这种限制只放在生产者一侧。读取别人 bundle 的工具，必须接受从没见过的 type (OKF v0.3 §4.1, §11)。

只有一个写作者的小 bundle，可能用不着这项检查。写作者越多，读者越多 (例如按 `type` 筛选页面的智能体)，这项检查就越有用。

## 证据

证据等级：推论 (`reasoned`)。这张表在大部分页面写出来之前就定下了，此后一直强制执行。我们没有让 bundle 在没有这张表的情况下运行，看看 type 会分散到什么程度，也没有统计被拒的页面数。把可追溯性工具放进单独的 bundle，这个决定属于预判 (`anticipated`)：我们提前避开了冲突，并没有真的遇到。
