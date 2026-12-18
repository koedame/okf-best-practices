---
type: Practice
title: 只用 draft、stable 和 deprecated，只对 stable 从严
description: 这三个以外的 status 值，OKF 一律视为非当前，所以只要用了自定义值，页面就会悄无声息地从当前知识中消失。我们只用这三个值，尚未决定的提案用扩展键标记；draft 页面违反规则只给警告，页面经人评审变为 stable 之后，这些警告升级为错误。
tags: [trust, lifecycle, status]
x-okfbp-nav-title: "三个状态值"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/three-status-values.md
x-okfbp-source-sha256: "adc804db54e3cdc9241e7853d2656e6fba70cfd37b5bc5b8aa79bc692bee4c44"
---

# 只用 draft、stable 和 deprecated，只对 stable 从严

OKF 的 `status` 只有三个值，写成其他值，页面就会从消费者视为当前的内容中消失。所以只用这三个值。其他状态放进扩展键；进行中的工作用 `draft` 放宽要求，`stable` 页面则必须遵守每一条规则。

## 规范的规定

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)规定 `status` 取 `draft`、`stable`、`deprecated` 三者之一，不写 `status` 等同于 `stable`。未知的值不算 stable：消费者筛选当前知识时会把这样的页面排除。`superseded_by` 是一个路径，只在 status 为 `deprecated` 时有意义。概念被移动或删除时，旧路径上应当保留一个简短的已弃用概念 (OKF v0.3 §5.4)。“未知的 `status` 不是 stable”列在 v0.3 的澄清事项中 (OKF v0.3 §13.2)。

所以，团队自创 `status: proposed` 或 `status: in-review`，并没有多出一个状态，而是让这些页面对所有筛选当前知识的消费者都不可见。

## 我们的做法

**只用三个值**。我们的可追溯性文档本不应该出现第四个值。统计时发现，约 2,500 个带 `status` 的页面中有一个用了第四个值：一份已经完成使命的笔记写着 `status: superseded`。随规范发布的消费者脚本在筛选当前知识时把它排除了。规范的验证器对它发出了警告，我们自己工具的检查器当时却什么也没报，这个页面就这样悄无声息地消失了。此后，检查器新增了一条警告，针对三个值以外的 status 值。这个页面是某份文本的旧草稿，现行的措辞在别处，所以这一次排除它并没有损失什么。但在当时，即使页面仍然有用，检查器也同样会一声不响。

尚未决定的提案改用扩展键标记：

```yaml
---
type: Requirement
title: Retry failed jobs at most five times
description: A job that fails five times is moved to the dead-letter queue and reported.
status: draft
x-acme-awaiting-review: true
---
```

这个页面作为 draft，对所有 OKF 消费者依然可见；我们自己的工具则可以通过扩展键找出提案。

**对 draft 宽松，对 stable 严格**。我们的可追溯性工具按项目规则 (必需的小节、指向上游文档的链接、测试覆盖) 检查每份文档。`draft` 文档违反规则只算警告，即使是错误级别的规则也一样：会出现在列表里，但不会让构建停下。有人评审并记录评审之后，工具把文档设为 `stable`，此后同样的违规就是错误。

在我们的 bundle 里，这种宽松目前还没有起过作用。我们在一份副本中，把 21 个 bundle 里全部约 2,100 个 draft 页面改成 `stable`，再运行一次检查器。错误仍是 2 个，警告从约 80 个增加到约 150 个：所有错误级别的规则本来就已满足，所以没有哪个错误被压成了警告。机制本身确实按上面所说的那样工作。我们在五个 bundle 里把所有规则都提到错误级别时，保持原样的页面 (大多是 draft) 没有报出错误，而同样的页面设为 `stable` 后报出了约 190 个。

| Status | 违反规则时 | 由谁改变 |
|---|---|---|
| `draft` | 警告；列出，构建继续 | 智能体和人写作时就这样标 |
| `stable` | 错误；构建失败 | 人，通过记录评审 |
| `deprecated` | 不计入覆盖，不检查规则；指向它的链接会被报告 | 替换它的人；由某个页面替换时写 `superseded_by` |

**评审前先提醒评审者**。评审会改变哪些问题让构建失败。请别人评审文档时，我们会先说明：“一旦你评审了，它的缺口就会开始让构建失败。”评审者如果不知道这一点，批准一个页面就可能让主分支变红，所有人都受影响。

**先宽松，再收紧**。我们在采用这个工具时创建的可追溯性文档全都没有评审过，所以在有人评审之前，没有一份会让构建停下。工具也允许项目先用较轻的规则配置，以后再提高严格程度。

**弃用，不删除**。被替换的文档留在原处，标上 `status: deprecated`。覆盖统计和规则检查会跳过它，指向它的链接会被报告出来，方便改为指向后继页面；历史也仍然读得到。如何指向后继页面，参见 [superseded_by 要写成相对于页面的路径](../links/superseded-by-needs-bundle-paths.md)。

## 代价与不适用的场景

- 这三个值表达不了“评审中”“法务已批准”“被阻塞”这类状态。它们只能放进扩展键，而通用的 OKF 消费者会忽略扩展键。
- draft 页面上可能堆积起没人看的警告。严格要求要等评审才生效，所以没有人评审的 bundle 会一直宽松下去。我们见过这种情况。我们最大的项目 bundle 约有 1,400 份文档，头 9 天、约 180 次提交里，所有文档都停留在 `draft`：stable 为 0。另一个约 210 份文档的 bundle，12 天后 stable 仍为 0。在这两个 bundle 里，这个实践严格的一面从来没有生效过。
- 由于不写 `status` 等同于 `stable` (OKF v0.3 §5.4)，没写 status 的页面从一开始就必须遵守每一条规则。如果你的工具会生成页面，就让它显式写上 `status: draft`。

如果你不对页面检查规则，draft 与 stable 的严格程度之分就与你无关，但第一条仍然适用：不要自创 status 值。

## 证据

证据等级：实测 (`measured`)。这些规则基于规范对 `status` 的定义 (OKF v0.3 §5.4)；自定义值会造成什么后果，我们做了测量。

我们从约 2,900 个带 `draft` 或 `stable` 的真实页面中随机抽取 30 个，给每个页面依次换上 7 个自定义值：`proposed`、`in-review`、`approved`、`superseded`、`wip`、首字母大写的 `Draft`，以及末尾带空格的 `stable`。在全部 210 个案例中，随规范发布的消费者脚本在筛选当前知识时都把页面排除了，规范的验证器也都发出了警告。同样这 30 个页面，写 `draft`、`stable` 或不写 `status` 时都留在当前知识里，90 次中 90 次。`status` 为空时也留在里面，30 次中 30 次，因为脚本把空值当作没写，也就是 `stable`。我们把其中 4 个自定义值交给了自己的检查器。它现在会对每一个都发出警告，4 个中 4 个，但这是不会让构建失败的警告。每种情况各运行一次。

其他部分也是实测的。我们统计了自己 bundle 里约 3,750 个页面的 `status` 值，以及其 status 行的版本历史 (约 380 次新增)：三个值以外的值一共出现过两种，其中一种至今还在。我们在含有它的那个 bundle 上，分别运行了规范的消费者脚本、验证器和我们自己的检查器，各一次。这只是一个例子，并不能衡量自定义值造成危害的频率。上面从 draft 切换到 stable 的试验，我们也在 bundle 的副本上做了一次。结果取决于项目的规则：我们的规则大多是警告级别，错误级别规则更多的项目，会更明显地感到这种宽松的作用。检验核心主张的，是上面那次用 210 个自定义值做的运行。

后来我们逐个统计约 20 个项目的 bundle 时，又在同一个页面上看到了这个自定义值，它在一个放笔记的小型 bundle 里。我们统计过 status 值的其他 bundle 都没有自定义值。两个较大 bundle 中 draft 和 stable 文档的数量来自同一次调查，只统计了一次。
