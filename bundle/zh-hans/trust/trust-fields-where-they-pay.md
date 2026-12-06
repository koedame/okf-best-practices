---
type: Practice
title: 信任字段只写在必须与来源同步的页面上
description: 我们给全部约 215 个页面加上 sources 和内容哈希，找出的问题没有一个是版本历史找不出的；随机抽查的 40 条警告中，36 条不需要修复。最后只有一个 bundle 保留了 sources、generated 和 verified：17 个设计页面跟踪 11 个配置文件，只要其中某个文件改了而对应页面没改，测试就会失败。
tags: [trust, sources, staleness, measurement]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trust-fields-where-they-pay.md
x-okfbp-source-sha256: "fdf6dcc1db84e61b0b003cd13135a89e739b55dabd059aca9f093ad0bc46fb9b"
---

# 信任字段只写在必须与来源同步的页面上

OKF 里的来源信息和信任字段都是可选的。只在有工具会用到它们的地方写，其他地方不写。我们试过每个页面都写，结果没有得到任何版本历史给不了的信息。

## 规范中的定义

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中这一部分全部是可选的 (OKF v0.3 §5)。

| 键 | 规范的规定 |
|---|---|
| `sources` | 列表。每个条目都必须有 `resource`：可以跳转的 URL 或 bundle 内路径；无法跳转时，写一段话说明范围。`id`、`title`、`author`、`usage_count` 和 `last_modified` 可选。来源提供的是信号，不是评分。要为某个论断标注来源，把该来源的 `id` 用作脚注标签。(§5.1) |
| `generated` | `{ by, at }`，`by` 必填。`generated.at` 表示内容最近一次实质性变更；修改空白、格式或修复链接都不更新它。(§5.2) |
| `verified` | `{ by, at }` 事件的列表，两个键都必填；缺少其中任一个的事件会被忽略。只有一个事件时，可以直接写成映射。(§5.2) |
| 信任层级 | 根据当前有效的 `verified` 事件计算。参见 [team 执行者不算人工评审](team-is-not-human.md)。(§5.3) |
| `status`、`stale_after` | 生命周期。参见[只用 draft、stable 和 deprecated](three-status-values.md) 和[复查日期确定时才写 stale_after](stale-after-or-history.md)。(§5.4、§5.5) |

时间写成 RFC 3339 的日期时间或完整日期。不带时区偏移的日期时间无效；`generated.at` 和 `verified[].at` 应当写成日期时间 (OKF v0.3 §5)。规范没有为内容哈希定义键，哈希要放进名为 `x-<producer>-<name>` 的扩展键 (OKF v0.3 §4.1)。

## 经过

我们想知道，操作指南页面所描述的脚本和配置变了之后，页面从什么时候开始跟不上。一种思路是：每个页面写上它依赖的每个文件的哈希，哪个哈希对不上了，就标记这个页面。

我们用约五个月的历史 (约 2,200 次提交) 验证了这个思路。给每个页面加上带哈希的 `sources`，需要改动约 215 个页面，新增约 3,800 行 frontmatter。结果如下：

- 另一个检测器的做法是：从版本历史中取每个页面的最后编辑时间，再根据正文里的文件路径找出页面依赖哪些文件。它找出的候选页面完全相同，frontmatter 里的哈希没有多发现任何问题。
- 约 1,900 条警告中，我们随机抽了 40 条来读。其中 4 条 (10%) 指向的文字确实已经出错或不完整，其余 90% 不需要修复。

所以这些页面没有加信任字段。

几天后，我们在另一个地方遇到了相反的问题。在把服务迁到别的机器的过程中，有三次改动各自漏掉了一个设置或一条记录，而另一个组件正要读取它们。原因是没有任何一个地方能让人看清：哪个状态放在哪里，又由谁读取。在这种地方，把页面和文件严格绑定并强制检查，是值得付出代价的。

## 我们的做法

我们只在一个 bundle 里写了信任字段。这个 bundle 有 17 个设计页面，描述系统是怎样搭起来的。每个页面列出自己依据的配置文件，哈希写在扩展键里：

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

具体靠两条规则：

- **一份固定清单列出 11 个配置文件，每个文件都必须出现在某个页面的 `sources` 里**。新增的结构性文件没有对应页面时，测试失败。
- **清单中的文件改了、页面上的哈希对不上时，完整测试套件失败**。修复方法是：重读页面并改正，用我们的 stamp 命令记录，再在 `log.md` 里加一行。

![只有在不一致必须让工作停下来的地方，才写信任字段。](trust-fields-where-they-pay.svg)

其他 bundle 只写 `type`、`title` 和 `description`，不写信任字段，是否过时从版本历史判断；参见[复查日期确定时才写 stale_after](stale-after-or-history.md)。

## 代价与不适用的场景

- 清单中的文件哪怕只改了注释，测试也会失败，这时必须重读页面并重新 stamp。我们接受这一点：17 个页面里重读 1 个花不了多少工夫，而我们要的是“每次都能发现”，不是“通常能发现”。
- 没有哈希的页面无法单独检查。如果你把单个页面交给其他组织或工具，而对方访问不到你的版本历史，那么页面本身没有任何依据能证明内容仍是最新的。真有这种需求时，再给这些页面加上带哈希的 `sources`。
- 如果页面不在版本控制中，就没有历史可以代替这些字段，上面的对比也不成立。

把这些字段放在所有页面上，还有一项后来才显现的代价：它们很难去掉。有一个项目 bundle 给约 210 份文档中的每一份都加了内容哈希，其中 156 份还加了 `sources`。这些 sources 大多指向另一个仓库中的文件。后来这些文件从那个仓库移进了 bundle，sources 却原样留着。现在 160 个 sources 中有 147 个指向已经不存在的文件，而 bundle 的检查工具没有报告它们。按这个 bundle 自己的规则，它们是有意保留的：一旦去掉，指向这些文档的约 310 个链接都会被标记为待复查。这些字段还留着，是因为去掉的代价太高，而不是因为还有什么在用它们。

## 证据

证据等级：实测 (`measured`)，只测了一次。我们对约五个月内的约 2,200 次提交、约 215 个页面做了一次回放，并随机抽查了 40 条警告。当时这些页面遵循的是 OKF v0.2。设计 bundle 的规则属于亲历 (`experienced`)：规则从那以后一直在执行，清单中的文件一改，测试就失败。对那个 sources 已失效的项目 bundle，我们在它创建约 12 天后统计了一次，逐个解析了其中的 `resource` 值。另一个更大的项目 bundle 也是同样的情况：约 800 份文档带有 `sources`，其中约 640 个 sources 指向已从另一个仓库删除的文件；还能发现变化的，只有它的带类型链接，以及七个条目，这些条目监视的文档仍保存在别处。

你得到的数字，取决于你有多少页面在复述经常变动的文件。
