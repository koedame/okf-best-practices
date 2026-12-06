---
type: Practice
title: 只在必须跟上某个来源的页面上放置信任字段
description: 给约 215 个页面全部加上 sources 和内容哈希，发现的东西没有一样是版本历史发现不了的，而且在随机抽取的 40 条警告样本中，有 36 条不需要修复。我们只给一个 bundle 保留了 sources、generated 和 verified：它有 17 个设计页面，跟踪 11 个配置文件，其中任何一个文件改动而对应页面没改时，测试就会失败。
tags: [trust, sources, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trust-fields-where-they-pay.md
x-okfbp-source-sha256: "c471747fd1e8a7a9f4e797e7d30ae85bb77ebd1f06b61e5ef0eba4d4cddd65d5"
---

# 只在必须跟上某个来源的页面上放置信任字段

OKF 中的来源信息和信任字段都是可选的。要把它们写在有工具会据此行动的地方，其他地方省略。在我们的页面上，到处都写这些字段，得到的东西没有一样是版本历史没有给过我们的。

## 规范定义了什么

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中这一部分的所有内容都是可选的 (OKF v0.3 §5)。

| 键 | 规范的说法 |
|---|---|
| `sources` | 一个列表。每个条目都需要 `resource`：可以跟随的 URL 或 bundle 内路径，或者对无法跟随的范围的描述。`id`、`title`、`author`、`usage_count` 和 `last_modified` 是可选的。来源承载的是信号，不是分数。要为某个论断引用来源，请把它的 `id` 用作脚注标签。(§5.1) |
| `generated` | `{ by, at }`，`by` 必填。`generated.at` 是内容最近一次实质性变更；空白、格式和链接修复不更新它。(§5.2) |
| `verified` | 一个 `{ by, at }` 事件的列表，两个键都必填；缺少任一个的事件会被忽略。单个事件可以写成映射。(§5.2) |
| 信任层级 | 根据当前有效的 `verified` 事件计算得出。参见 [team 执行者永远不是人工评审](team-is-not-human.md)。(§5.3) |
| `status`、`stale_after` | 生命周期。参见[只使用 draft、stable 和 deprecated](three-status-values.md)和[除非复查日期确有其事，否则让 stale_after 留空](stale-after-or-history.md)。(§5.4、§5.5) |

时间是 RFC 3339 的日期时间或完整日期。不带偏移量的日期时间是无效的，`generated.at` 和 `verified[].at` 应该是日期时间 (OKF v0.3 §5)。没有用于内容哈希的键。哈希放在名为 `x-<producer>-<name>` 的扩展键里 (OKF v0.3 §4.1)。

## 发生了什么

我们想知道一个操作指南页面什么时候落后于它所描述的脚本和配置。一种思路是给每个页面写上它所依赖的每个文件的哈希，哈希不再匹配时就标记这个页面。

我们用约五个月的历史 (约 2,200 次提交) 测试了这个做法。给每个页面加上带哈希的 `sources`，意味着要改动约 215 个页面，增加约 3,800 行 frontmatter。结果是：

- 一个检测器，从版本历史中取每个页面最后一次编辑的时间，从正文里的文件路径取它的依赖，得出了同样的候选页面。frontmatter 里的哈希没有增加任何它原本发现不了的东西。
- 在约 1,900 条警告中，我们随机读了 40 条的样本。其中四条 (10%) 指向的文字已经变得错误或不完整。另外 90% 不需要修复。

所以我们没有给这些页面加信任字段。

几天后，我们在另一个地方遇到了相反的问题。在把服务从一台机器迁到另一台机器的过程中，有三次改动各自漏掉了另一个组件会读取的某个设置或某条记录，因为没有任何一个地方显示哪个状态在哪里、由谁读取。在这里，页面和文件之间严格强制的链接，值得为之付出代价。

## 我们做了什么

我们只给一个 bundle 放了信任字段：17 个描述系统是如何搭建的设计页面。每个页面列出它所依据的配置文件，并在扩展键里写上哈希：

```yaml
---
type: Design Record
title: Where job state lives
description: Which machine holds each queue and lock, and which services read them.
sources:
  - id: compose
    resource: https://git.example.com/acme/ops/blob/main/compose.yaml
    x-acme-sha256: "4be1c07f9a2d3e58"
generated: { by: "team:acme", at: "<time of last meaningful change>" }
verified:
  - { by: "team:acme", at: "<time of last check>" }
---
```

有两条规则让它运转起来：

- **一份固定的 11 个配置文件的清单中，每个文件都必须出现在某个页面的 `sources` 里**。新的结构性文件如果没有对应页面，测试就会失败。
- **清单中的文件改动、而页面的哈希不匹配时，完整的测试套件会失败**。修复方法是重读页面、改正它、用我们的 stamp 命令记录，并在 `log.md` 里加一行。

![信任字段只出现在不一致必须让工作停下来的地方。](trust-fields-where-they-pay.svg)

其他每个 bundle 只带 `type`、`title` 和 `description`，没有信任字段。它们的过时情况来自版本历史；参见[除非复查日期确有其事，否则让 stale_after 留空](stale-after-or-history.md)。

## 代价，以及何时不要这样做

- 对清单中某个文件只改了注释，也会让测试失败。这时页面必须重读并 stamp。我们接受这一点：17 个页面里重读 1 个很便宜，而我们要的是“总是”，不是“通常”。
- 没有哈希的页面无法单独检查。如果你把单个页面交给无法访问你的历史的其他组织或工具，它不带任何新鲜度的证据。如果出现这种需求，就给这些页面加上带哈希的 `sources`。
- 如果你的页面没有放在版本控制中，历史就无法取代这些字段，上面的对比也就不适用。

## 我们怎么知道

证据等级是 measured，只测了一次：对约五个月内约 2,200 次提交、约 215 个页面做了一次回放，加上随机抽取的 40 条警告的样本。当时这些页面遵循的是 OKF v0.2。设计 bundle 的规则属于 experienced：此后一直在执行，清单中的文件一变动，测试就会失败。你得到的数字，取决于你有多少页面复述了经常变动的文件。
