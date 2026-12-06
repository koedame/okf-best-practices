---
type: Practice
title: team 执行者永远不是人工评审，所以先选定执行者名称
description: 在 OKF 中，只有 human 执行者才能让页面成为 human-reviewed；team 执行者最多到 machine-confirmed。我们用同一个 team 执行者为日常工作署名，只在那个人确实检查过那个页面时才使用 human 执行者，并且在写第一个页面之前就定好了这些名称。
tags: [trust, actors, review]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/team-is-not-human.md
x-okfbp-source-sha256: "52b784ad687db8026e3e0b0cf15348b8596210ed9139a4cd6bbb1d8253e9c7f6"
---

# team 执行者永远不是人工评审，所以先选定执行者名称

谁来为 `generated` 和 `verified` 署名，决定了页面的 trust tier 最高能到哪一级。`team:` 执行者不指向某个具体的人，所以它永远不能让页面成为 human-reviewed。在第一个页面带上它们之前，就要有意识地选好执行者名称。

## 规范怎么说

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把执行者定义为两种之一：智能体用 `<producer>/<version>`，其他用 `<scheme>:<id>`。已定义的 scheme 有 `human:`、`team:` 和 `process:`；消费者必须把任何其他 scheme 视为非人类。由人编写或检查的内容必须使用 `human:`（OKF v0.3 §7）。

trust tier 是计算出来的，不是存储的。当 `verified` 事件的 `at` 不早于 `generated.at`，或者没有 `generated` 时，该事件是当前有效的。消费者必须只根据当前有效的事件计算 tier（OKF v0.3 §5.3）：

| 当前有效的 `verified` 事件 | Tier |
|---|---|
| 没有 | `unverified` |
| 只有非 `human:` 的执行者 | `machine-confirmed` |
| 至少一个 `human:<id>` | `human-reviewed` |

![team: 执行者可以把页面提升到 machine-confirmed，但永远提升不到 human-reviewed。](team-is-not-human.svg)

所以按定义，`team:` 最多只能到 machine-confirmed（OKF v0.3 §7）。规范还指出，trust tier 是建议性信号，不是访问控制（OKF v0.3 §5.3）。

## 我们怎么做

我们决定了三件事，并在给任何页面打戳记之前把它们写了下来。

**日常工作用同一个 team 执行者。**无论是人还是编码智能体做的工作，我们的工具写入的每个 `generated.by` 和 `verified.by` 都使用同一个执行者：

```yaml
generated: { by: "team:acme", at: "<time>" }
verified:
  - { by: "team:acme", at: "<time>" }
```

我们不在这些字段里写智能体的产品名称或个人姓名。结果是，我们整套文档最高只到 machine-confirmed，我们接受这一点。这个 tier 说明了我们能为什么担保：有一个流程检查过这个页面，而没有任何具名的人检查过。

**只有真正评审过，才使用 human 执行者。**只有当那个人评审了那个具体的页面，在对话中点了名，并且说它已评审过，我们才写 `human:<id>`。“上次看着没问题”和“大概有人读过”都不算。我们的可追溯性工具的 verify 命令会记录传给它的任何执行者；任何人用 `human:` 运行它都会成功。这条规则靠纪律维持，不靠工具。我们记录下来的第一批人工评审正是这样的：一个人读了一组需要和需求，并宣布它们已评审。

**给人用角色名，不用个人姓名。**我们使用 `human:docs-lead` 这样的 id，而不是那个人的名字。个人姓名不进 frontmatter，对人和对智能体都一样。

## 代价，以及何时不要这样做

- 到处都是 machine-confirmed，意味着这个 tier 区分不了人看过的页面和流程看过的页面。如果你的读者需要这种区分，就为人使用 `human:` id，并接受名字出现在 frontmatter 中。
- 自行申报的 `human:`，可靠程度只取决于背后的习惯。需要更多保障的项目，可以把 `human:` 事件与记录它的那次提交的作者作比对。我们的可追溯性工具把它作为一项可选的检查提供；我们默认关闭它，因为一开始就启用它太重了。
- 之后再改执行者名称，意味着要重写每个带有它们的页面。我们改过一次扩展前缀，改动了每个页面和检查工具；参见[重命名扩展前缀，意味着要重写每个页面和每个工具](../extensions/choose-your-prefix-early.md)。执行者也是同样的道理。

随规范发布的官方生成技能也遵循同样的界线：智能体不得给它自己生成的内容加上 `verified`，并且只有在那个人确认了内容并给出 id 时，才可以使用 `human:<id>`。

## 我们怎么知道的

证据等级是 reasoned。tier 的规则来自规范（OKF v0.3 §5.3、§7）。我们对执行者的选择是决定，不是测量。有一个后果是观察到的：我们的文档 bundle 最高只显示 machine-confirmed。
