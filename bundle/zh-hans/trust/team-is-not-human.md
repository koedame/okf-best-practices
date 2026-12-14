---
type: Practice
title: team 执行者不算人工评审，执行者名称要先定好
description: 在 OKF 中，只有 human 执行者能让页面达到 human-reviewed，team 执行者最多到 machine-confirmed。日常工作我们统一用一个 team 执行者署名，只有当某人确实检查过某个页面时才用 human 执行者；这些名称在写第一个页面之前就定好了。
tags: [trust, actors, review]
x-okfbp-nav-title: "team 不算人工评审"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/team-is-not-human.md
x-okfbp-source-sha256: "a2eac89e543a7c7c6461b7b80ceb87a170a5ab522d02fdd9130be3da7d727b1e"
---

# team 执行者不算人工评审，执行者名称要先定好

`generated` 和 `verified` 由谁署名，决定了页面的信任层级最高能到哪一级。`team:` 执行者不对应具体的某个人，所以永远无法让页面达到 human-reviewed。在第一个页面写上执行者之前，就要想清楚用什么名称。

## 规范的规定

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)规定执行者有两种写法：智能体写成 `<producer>/<version>`，其他写成 `<scheme>:<id>`。已定义的 scheme 有 `human:`、`team:` 和 `process:`；其他任何 scheme，消费者都必须视为非人类。由人编写或检查的内容必须使用 `human:` (OKF v0.3 §7)。

信任层级是计算出来的，不存储在页面上。如果 `verified` 事件的 `at` 不早于 `generated.at`，或者页面根本没有 `generated`，这个事件就是当前有效的。消费者必须只根据当前有效的事件计算信任层级 (OKF v0.3 §5.3)：

| 当前有效的 `verified` 事件 | 信任层级 |
|---|---|
| 没有 | `unverified` |
| 只有非 `human:` 的执行者 | `machine-confirmed` |
| 至少一个 `human:<id>` | `human-reviewed` |

![team: 执行者能把页面提升到 machine-confirmed，但永远到不了 human-reviewed。](team-is-not-human.svg)

所以按定义，`team:` 最多只能到 machine-confirmed (OKF v0.3 §7)。规范还指出，信任层级只是建议性信号，不是访问控制 (OKF v0.3 §5.3)。

## 我们的做法

我们定了三件事，并在 stamp 第一个页面之前就把它们写了下来。

**日常工作统一用一个 team 执行者**。不管工作是人做的还是编码智能体做的，我们的工具写入 `generated.by` 和 `verified.by` 时都用同一个执行者：

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

这些字段里不写智能体的产品名，也不写个人姓名。按这条规则，一个页面如果只经过流程检查，最多到 machine-confirmed，我们接受这一点。从这个信任层级能读出我们敢担保的范围：页面经过了流程检查，但没有具名的人检查过。

实际统计下来，做法并没有完全符合规则。在这条规则覆盖的 bundle 里，约 3,100 个页面中约 2,500 个带有 `generated.by`。其中 88% 写的是 team 执行者。约 260 个 (10%) 分布在四个 bundle 里，写的却是智能体的产品名和版本，另有约 30 个 (1%) 写的是 `human:` 执行者。而且我们从来没有用 team 执行者写过任何 `verified` 事件，所以没有一个页面是 machine-confirmed。除了 9 个 human-reviewed 的页面，其余全是 unverified。

**确实评审过才用 human 执行者**。只有某人评审了某个具体页面、在对话中点名这个页面并明确说已评审，我们才写 `human:<id>`。“上次看着没问题”“应该有人读过”都不算。我们的可追溯性工具里的 verify 命令，传入什么执行者就记录什么；任何人用 `human:` 运行都会成功。所以这条规则靠纪律维持，工具管不了。我们记录的第一批人工评审正是这样产生的：一个人读完一组需要和需求，宣布它们已评审。

**人用角色名，不用个人姓名**。我们用 `human:docs-lead` 这样的 id，不写本人的名字。frontmatter 里不出现个人姓名，人和智能体都一样。

## 代价与不适用的场景

- 到处都是 machine-confirmed，信任层级就区分不出哪些页面是人看过的、哪些是流程看过的。如果读者需要这种区分，就给人使用 `human:` id，并接受名字出现在 frontmatter 里。
- 自行申报的 `human:` 是否可信，全看背后的习惯。需要更强保障的项目，可以把 `human:` 事件与记录它的那次提交的作者相比对。我们的可追溯性工具提供了这项可选检查；默认关闭，因为一开始就启用负担太重。
- 事后再改执行者名称，就要重写每个带有这些名称的页面。我们改过一次扩展前缀，每个页面和检查工具都要跟着改；参见[重命名扩展前缀，要改遍所有页面和工具](../extensions/choose-your-prefix-early.md)。执行者名称也一样。

随规范一起发布的官方生成 Skill 也守着同一条界线：智能体不得给自己生成的内容加 `verified`；只有本人确认了内容并给出 id 时，才可以使用 `human:<id>`。

## 证据

证据等级：实测 (`measured`)。信任层级的规则来自规范 (OKF v0.3 §5.3、§7)，我们检查了工具是否遵循这些规则。我们建了一个小 bundle，每个执行者一个页面，每个页面带一个当前有效的 `verified` 事件，然后运行了一次随规范发布的消费者脚本。6 个非 human 执行者全部得到 machine-confirmed：`team:acme`、`team:docs-lead`、`process:ci`、一个智能体的 `<producer>/<version>`、未定义的方案 `org:acme`，以及首字母大写的 `Human:alex`。两个 `human:` 执行者得到 human-reviewed。一个页面带有一个旧的 `human:` 事件和一个当前有效的 `team:` 事件，也停在了 machine-confirmed。规范的验证器只检查格式，所以对这 9 个页面上的执行者都没有发出警告，写错的那几个也不例外。我们的可追溯性工具对用它记录的 4 个非 human 执行者都给出 machine-confirmed，并继续把该页面列为等待人工评审。执行者怎么选是我们的决定，不是测量结果。

“我们的做法”一节中的数字是实测的，只测了一次，对象是我们各个 bundle 的当前状态：我们读取了每一条 `generated.by` 和 `verified` 记录，并用随规范发布的消费者脚本计算了每个页面的信任层级。该工具自身的文档放在另一个仓库里，有自己的约定，不在这些数字之内。那里的工具在 `generated.by` 中写的是智能体的产品名；约 650 个页面中，15 个是 human-reviewed，machine-confirmed 一个也没有。这些数字说明规则执行得怎么样。检验核心主张的，是上面那些工具运行。每种情况各运行一次，用的是一个合成的 bundle。
