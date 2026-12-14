---
type: Practice
title: 用一张小表固定 type 的取值
description: 规范不登记 type 的取值，所以 bundle 之外没有什么能拦住意思相近的不同 type。列表要自己定。在一次测试中，LLM 写作者为 20 个页面写 type，看不到其他页面的 type：没有我们的表时，35% 的 type 在表外；有这张表时，一个也没有。把允许的 type 列在一张表里，表外的一律拒绝，并在提示里附上这张表；改表、改写作规则、改检查，都放在同一次变更里。
tags: [frontmatter, type, checks]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/fix-the-type-vocabulary.md
x-okfbp-source-sha256: "c8786c490624a99dedf836759abed2c0f3cca4ee44cb417b048a786ea4d925bc"
---

# 用一张小表固定 type 的取值

任何字符串都是合法的 `type`，所以除了你自己的 bundle，没有什么能拦着三个目录分别用 `Playbook`、`Runbook` 和 `How-to` 表示同一种页面。我们把允许的 type 列在一张十来项的表里，表外的 type 由一项检查拒绝。这条规则是我们自己定下、自己执行的。在一次用 LLM 写作者做的测试中，写作者看不到其他页面的 type。没有这张表的写作者，为 8 种页面用了 18 个不同的 type 名称；有这张表的写作者，始终没有超出这张表。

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

type 也会不再使用。有一组设计页面转到另一个工具管理之后，它们的 type 仍留在表里，好让剩下的页面继续通过检查；写作规则则把它们标为“新页面不要使用”。如今我们的表里有 12 个 type。受检查的 bundle 里约 1,700 个页面用了其中 7 个，另外 5 个没有任何页面使用。这张表自建立以来没有改过。

## 这张表对写作者有什么影响

我们把本指南的 20 个页面交给 LLM 写作者，每个页面只给标题和第一段，让它们为每个页面写出 `type`。这些页面覆盖了上表中的全部八种 type。每个写作者都能看到规范中讲 `type` 的那句话和其中的示例，除此之外看不到任何关于 type 的信息：既没有其他页面，也没有它们的 type。一半的写作者另外拿到了这张表，并被要求从表中选。每种条件各有八个写作者，每个写作者拿到的页面顺序都不同。

| | 没有这张表 | 有这张表 |
|---|---|---|
| 表外的 type (共 160 个) | 56 个 (35%) | 0 |
| 用到的不同 type 名称 | 18 | 8 |
| 八个写作者给同一个页面写出的不同 type 数 (平均) | 2.75 | 1.30 |
| 与页面实际 type 相同 (共 160 个) | 58 个 (36%) | 105 个 (66%) |

没有这张表时，名称出现了漂移，正是这张表要防的那种。一个比较页面从八个写作者那里得到了五个名称：`Analysis`、`Comparison`、`Experience Report`、`Explanation` 和 `Finding`。解释某个想法的页面得到了 `Concept`、`Explainer`、`Explanation`、`Reference` 和 `Specification`。讲步骤的页面有十二次被写成 `Guide`，却一次也没被写成 `Playbook`，尽管规范的那句话里提到了它。有这张表时，每个 type 都是八种之一。表外 type 的差别远远超出偶然所能解释的程度 (p < 0.001)。有这张表时，八个写作者给同一个页面写出的不同 type，在 20 个页面中有 11 个变少了，有 2 个变多了。

这张表固定的是名称，而不是判断。即使有这张表，仍有三分之一的 type 与页面实际带有的 type 不同。

更早的一次测试显示了漂移在什么情况下会保持很小。写作者如果还能看到三个相邻页面及其 type，就会沿用这些 type：60 个 type 中有 4 个 (7%) 在表外，全是 `Guide` 这样的近义词。在真实的 bundle 里，写作者往往看不到这样的相邻页面，因为他们在另一个目录里工作，或者是在另一个时间写的。

## 每个 bundle 一份词表

后来我们引入了一个可追溯性工具。它有自己固定的 type 名称，例如 `Requirement` 和 `Detailed Design`，并按文档标识符检查。我们预计在共用的 bundle 里，它的词表会和我们的词表冲突，所以把它的文档放进单独的 bundle，用它自己的检查工具。两份列表在含义上确实有重叠：我们约有 220 个页面是 `Decision`，工具那边约有 260 个是 `Decision Record`；我们的 `Playbook` 也和它的 `Operations Guide` 相近。如果放在同一个 bundle 里，按 type 筛选的读者就得知道两种名称。每个 bundle 只有一份词表，由一个工具强制执行。没有哪个页面需要同时满足两份列表。

## 代价与不适用的场景

代价是每出现一种新页面，就多一道门槛：要先做一个简短的决定，再同时改三处，页面才能合并。这道门槛正是目的所在：它逼人回答“这真是一种新的页面，还是换了个名字的 Playbook？”

这种限制只放在生产者一侧。读取别人 bundle 的工具，必须接受从没见过的 type (OKF v0.3 §4.1, §11)。

只有一个写作者的小 bundle，可能用不着这项检查。写作者越多，读者越多 (例如按 `type` 筛选页面的智能体)，这项检查就越有用。

## 证据

证据等级：实测 (`measured`)，针对标题中的主张：没有固定的表，写作者会漂移到近义词上；有了表就不会。测试用了一个 LLM 模型、本指南的 20 个页面，每种条件八个写作者，由脚本按是否与表中名称完全一致来评分。运行之前，我们写下了什么结果算作否定这个主张，其中包括：没有这张表时表外的 type 不到 10%，以及 p 值不小于 0.05。两者都没有出现。这八个写作者是同一个模型，只是拿到的页面顺序不同，所以它们之间的独立性不如八个人。我们没有测试人类写作者，也没有测试在几个月里不断扩大的 bundle。

其余部分是亲历 (`experienced`) 或推论 (`reasoned`)。这张表在大部分页面写出来之前就定下了，此后一直强制执行。我们没有统计被拒的页面数：这项检查在提交前运行，不留记录。把可追溯性工具放进单独的 bundle，这个决定属于预判 (`anticipated`)：我们是提前避开了冲突，而不是吃了亏才改。

有些部分我们统计过，对象是一个小团队维护的一个仓库。一个脚本读取了每个带 frontmatter 的 Markdown 文件的 type：受检查的 bundle 里约 1,700 个页面，用了 12 个 type 中的 7 个；可追溯性工具管理的约 2,500 个页面，用了它的 29 个 type，重叠之处如上所述；两项检查都不覆盖的约 130 个页面，用了 18 个 type，其中只有一个不在两份列表里 (小写的 `tech`)。版本历史显示，这张表自建立以来没有改过。我们在一份副本上把一个页面的 type 从 `Playbook` 改成 `Runbook`：官方验证器什么也没报，我们的检查工具则拒绝了它，并在提示中给出完整的列表。我们没找到没有词表检查、又能拿来对比的大型 bundle。
