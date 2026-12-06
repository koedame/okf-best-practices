---
type: Concept
title: 符合性只有两个条件，约定由你来补充
description: 当 frontmatter 能够解析，并且 index.md 与 log.md 格式正确时，bundle 就符合 OKF v0.3。type 的名称、必需的键、index 的覆盖范围、过时和关系类型都留给你自己决定，而这些选择决定了 bundle 是否好用。
tags: [specification, conformance, conventions]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "d22ea1a0f582cf133eaa0e9a729f4c81e49fedf77df5060d888f6e0855c60373"
---

# 符合性只有两个条件，约定由你来补充

[bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 符合 OKF v0.3，只需两个条件同时成立。让 bundle 易于阅读的其余一切，例如有哪些 type、每个页面带哪些键、每个页面是否出现在某个 index 中，都留给生产者决定。

本页是根据规范文本推理而来的。它陈述规范说了什么，以及由此可以推出什么。本指南的其他页面讲的，是规范留白的那一部分。

## 规范决定了什么

规范固定了文件的形态，以及消费者必须容忍什么：

- **符合性。** 当 (1) 每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且 (2) `index.md` 和 `log.md` 遵循各自的章节时，bundle 符合规范 (OKF v0.3 §11)。
- **什么是概念。** 不是保留名称、且 frontmatter 带有非空 `type` 的 `.md` 文件 (OKF v0.3 §3.2)。
- **保留名称。** `index.md` 和 `log.md` 永远不是概念 (OKF v0.3 §3.1)。
- **frontmatter 语法。** 位于两行恰好为 `---` 的行之间的 YAML 1.2 映射；生产者编辑文件时必须保留未知的键 (OKF v0.3 §4, §4.1)。
- **一个必需的键。** `type` 是唯一始终必需的键 (OKF v0.3 §4.1)。
- **路径解析。** 以 `/` 开头的路径从 bundle 根目录解析，其他路径从文件所在目录解析 (OKF v0.3 §6)。
- **状态值。** `draft`、`stable` 或 `deprecated`；未知的值不会被当作 stable (OKF v0.3 §5.4)。
- **trust tier。** 只根据当前有效的 `verified` 事件计算：unverified、machine-confirmed 或 human-reviewed (OKF v0.3 §5.3)。`team:` 执行者永远不会达到 human-reviewed (OKF v0.3 §7)。
- **log 标题。** `## YYYY-MM-DD`，最新的在前 (OKF v0.3 §9)。
- **容忍。** 消费者不得因为缺少可选字段、未知类型、未知扩展键、损坏的链接或缺少 `index.md` 而拒绝一个 bundle (OKF v0.3 §11)。

![规范固定了文件的形态和消费者的容忍范围；让 bundle 易于阅读的约定留给生产者。](spec-decides-vs-leaves.svg)

## 它留白的部分

| 问题 | 规范怎么说 | 本指南在哪里讨论 |
|---|---|---|
| 有哪些 `type` 名称？ | 没有中央注册表；消费者必须接受未知类型 (OKF v0.3 §4.1) | [固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)、[遗留的模板 type](../frontmatter/template-type-left-behind.md) |
| 除 `type` 外还需要哪些键？ | `title`、`description`、`resource` 和 `tags` 是可选的 (OKF v0.3 §4.1) | [要求三个键](../frontmatter/require-three-keys.md) |
| 每个概念都必须出现在某个 index 中吗？ | `index.md` 在每一层都是可选的 (OKF v0.3 §8)，缺少时不得拒绝 (OKF v0.3 §11) | [每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md) |
| 页面何时过时？ | `stale_after` 是一个可选的绝对时间 (OKF v0.3 §5.5)。§4.1 和 §5 中的键都不保存内容哈希 | [从历史中检测过时](../staleness/staleness-from-history.md)、[`stale_after` 还是历史](../trust/stale-after-or-history.md) |
| 链接表示哪种关系？ | 链接没有类型 (OKF v0.3 §2)；带类型的关系曾被考虑，后来推迟了 (OKF v0.3 §12.2) | [链接只写一个方向](../links/write-links-in-one-direction.md)、[通用工具会忽略你的扩展](../limits/generic-tools-ignore-your-extensions.md) |
| 你的扩展前缀是什么？ | 生产者应当把键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)；生产者名称由你决定 | [尽早选定前缀](../extensions/choose-your-prefix-early.md) |
| 谁算人工评审者？ | 人写的或人核对过的内容必须使用 `human:` (OKF v0.3 §7)；trust tier 只供参考，不是访问控制 (OKF v0.3 §5.3) | [`team:` 不等于人](../trust/team-is-not-human.md)、[人工确认意味着什么](../people/what-human-confirmation-means.md) |
| 哪些 `.md` 文件留在外面？ | 没有 `type` 的文件会被跳过，不影响符合性 (OKF v0.3 §3.2) | [决定哪些留在外面](../adopt/decide-what-stays-outside.md)、[排除要有理由](../adopt/exclusions-need-reasons.md) |
| 填哪些信任字段？ | §5 的全部内容都是可选的 | [在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md) |
| 你的规则如何强制执行？ | 除符合性之外，规范没有定义任何强制执行手段 | [用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md) |

## 符合规范的 bundle 仍然可能难以使用

规范说，消费者必须接受未知类型、损坏的链接和缺失的 `index.md` (OKF v0.3 §11)。由此可以推出：一个 bundle 可以做到符合规范，同时一半的概念不在任何 index 中，同一个 type 有三种拼法，也没有任何信息说明哪些页面是最新的。符合性保护的是消费者，使其不至于拒绝一个 bundle；它并不保证读者能在里面找到任何东西。

bundle 中真正帮助读者的部分，即可以像查找表一样阅读的 index，来自生产者自己添加并检查的约定。我们用官方验证器检查自己的 bundle 时，它没有报告错误，而我们遇到过的问题全都出在自己的约定里。这次测量见[官方验证器是底线](../checks/the-official-validator-is-a-floor.md)。

## 添加约定的代价

你添加的每一条约定都需要一项检查，否则随着页面增加，它会逐渐失效。要让约定的数量保持很少。在 1.0 之前，次版本可能包含不兼容变更 (OKF v0.3 §12)，所以建立在一直保持稳定的键（如 `type`、`title` 和 `description`）之上的约定，维护成本低于建立在较新字段之上的约定。我们记录的版本变更见[两次升级中的四项不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。

如果你不需要这些约定，你可能就不需要 OKF。见[何时不该使用 OKF](when-not-to-use-okf.md)。

## 我们怎么知道

本页的 evidence level 是 `reasoned`：它是从 OKF v0.3 的文本推理而来的，每一条关于规范的陈述都标注了章节号。我们没有调查过其他团队如何填补这些空白。表格右列指向的页面，其依据来自我们自己的使用，每个页面各自说明自己的 evidence level。
