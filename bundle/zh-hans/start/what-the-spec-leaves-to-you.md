---
type: Concept
title: 符合性只有两个条件，约定由你来补充
description: frontmatter 能解析、index.md 和 log.md 格式正确，bundle 就符合 OKF v0.3。type 的名称、必需的键、index 的覆盖范围、过时和关系类型都由你决定，而 bundle 好不好用，取决于这些选择。
tags: [specification, conformance, conventions]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-the-spec-leaves-to-you.md
x-okfbp-source-sha256: "7ae82d8371cf5226ffd3dfe4e765623963091fa768eb7a19b7001f862aaf09b4"
---

# 符合性只有两个条件，约定由你来补充

[bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 只要同时满足两个条件，就符合 OKF v0.3。其余让 bundle 好读的东西，例如有哪些 type、每个页面带哪些键、每个页面是否都列在某个 index 中，都由生产者自己决定。

本页的证据等级是实测 (`measured`)：我们把规范决定的每一项逐一破坏，再运行官方验证器。只有那两个符合性条件引出了错误。本指南的其他页面讲的都是规范没有规定的部分。

## 规范决定了什么

规范固定的是文件的形态，以及消费者必须容忍的情况：

- **符合性**。只要 (1) 每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且 (2) `index.md` 和 `log.md` 都遵守各自的章节，bundle 就符合规范 (OKF v0.3 §11)。
- **什么是概念**。不是保留名称、frontmatter 中有非空 `type` 的 `.md` 文件 (OKF v0.3 §3.2)。
- **保留名称**。`index.md` 和 `log.md` 永远不是概念 (OKF v0.3 §3.1)。
- **frontmatter 语法**。夹在两个内容恰好是 `---` 的行之间的 YAML 1.2 映射；生产者编辑文件时必须保留未知的键 (OKF v0.3 §4、§4.1)。
- **只有一个必需的键**。`type` 是唯一在任何情况下都必需的键 (OKF v0.3 §4.1)。
- **路径解析**。以 `/` 开头的路径从 bundle 根目录开始解析，其他路径从文件所在目录开始解析 (OKF v0.3 §6)。
- **状态值**。`draft`、`stable` 或 `deprecated`；未知的值不当作 stable 处理 (OKF v0.3 §5.4)。
- **信任层级**。只根据当前有效的 `verified` 事件计算：unverified、machine-confirmed 或 human-reviewed (OKF v0.3 §5.3)。`team:` 执行者永远达不到 human-reviewed (OKF v0.3 §7)。
- **更新日志的标题**。`## YYYY-MM-DD`，最新的在前 (OKF v0.3 §9)。
- **容忍**。消费者不得以缺少可选字段、类型未知、扩展键未知、链接损坏或缺少 `index.md` 为由拒绝 bundle (OKF v0.3 §11)。

![规范固定了文件的形态和消费者的容忍范围；让 bundle 好读的约定由生产者决定。](spec-decides-vs-leaves.svg)

## 规范没有规定的部分

| 问题 | 规范的规定 | 本指南的相关页面 |
|---|---|---|
| 有哪些 `type` 名称？ | 没有集中登记；消费者必须接受未知类型 (OKF v0.3 §4.1) | [固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)、[遗留的模板 type](../frontmatter/template-type-left-behind.md) |
| 除 `type` 外还需要哪些键？ | `title`、`description`、`resource` 和 `tags` 是可选的 (OKF v0.3 §4.1) | [要求三个键](../frontmatter/require-three-keys.md) |
| 每个概念都必须出现在某个 index 中吗？ | `index.md` 在每一层都是可选的 (OKF v0.3 §8)，缺少时不得拒绝 (OKF v0.3 §11) | [每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md) |
| 页面什么时候算过时？ | `stale_after` 是可选的绝对时间 (OKF v0.3 §5.5)。§4.1 和 §5 的键都不保存内容哈希 | [从历史中检测过时](../staleness/staleness-from-history.md)、[`stale_after` 还是历史](../trust/stale-after-or-history.md) |
| 链接表示哪种关系？ | 链接没有类型 (OKF v0.3 §2)；带类型的关系讨论过，但推迟了 (OKF v0.3 §12.2) | [链接只写一个方向](../links/write-links-in-one-direction.md)、[通用工具会忽略你的扩展键](../limits/generic-tools-ignore-your-extensions.md) |
| 扩展前缀用什么？ | 生产者应当把键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)；生产者名称由你决定 | [尽早选定前缀](../extensions/choose-your-prefix-early.md) |
| 谁算人工评审者？ | 由人编写或检查的内容必须用 `human:` (OKF v0.3 §7)；信任层级只是参考，不是访问控制 (OKF v0.3 §5.3) | [`team:` 不是人](../trust/team-is-not-human.md)、[人工确认意味着什么](../people/what-human-confirmation-means.md) |
| 哪些 `.md` 文件放在 bundle 之外？ | 没有 `type` 的文件会被跳过，不影响符合性 (OKF v0.3 §3.2) | [决定哪些留在外面](../adopt/decide-what-stays-outside.md)、[排除要有理由](../adopt/exclusions-need-reasons.md) |
| 填哪些信任字段？ | §5 的内容全部可选 | [在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md) |
| 自己的规则如何强制执行？ | 除符合性之外，规范没有定义任何强制手段 | [用检查工具约束格式，不只靠书面规则](../checks/enforce-with-checks-not-prose.md) |

## 符合规范的 bundle 仍然可能不好用

规范规定，消费者必须接受未知类型、损坏的链接和缺失的 `index.md` (OKF v0.3 §11)。由此可知，一个 bundle 完全可以既符合规范，又有一半概念不在任何 index 中、同一个 type 有三种拼法、看不出哪些页面是最新的。符合性的作用是让消费者不至于拒绝 bundle，并不保证读者能在里面找到需要的东西。

对读者真正有用的东西，比如能当查找表用的 index，靠的是生产者自己加上并检查的约定。我们用官方验证器检查自己的 bundle，没有报出任何错误，而我们遇到的问题全都出在自己的约定上。这次测量见[通过官方验证器只是起点](../checks/the-official-validator-is-a-floor.md)。

我们还直接验证了这个推论。在我们 bundle 的副本 (11 个 bundle，约 1,700 个概念) 上，每次只破坏一条约定，然后对每份副本分别运行官方验证器和我们的检查工具：

| 对副本做的改动 | 官方验证器：错误 | 官方验证器：新增警告 | 我们的检查工具：问题 |
|---|---|---|---|
| 不改动 | 0 | 无 | 0 |
| 删掉所有 index 行的一半 | 0 | 无 | 约 800 |
| 删掉每个下层的 `index.md` | 0 | 4 (指向被删文件的链接) | 约 1,100 |
| 把三分之二的 `type` 值用两种方式拼错 | 0 | 无 | 约 1,250 |
| 删掉每个概念的 `title` 和 `description` | 0 | 无 | 约 1,700 |
| 弄断页面之间的每一个相对链接 (约 65 个) | 0 | 约 40 | 0 (它不检查相对链接) |
| 以上全部同时改动 | 0 | 约 40 | 约 4,300 |

每份副本都仍然符合规范。反过来，如果在单个文件里破坏两个条件之一 (frontmatter 无法解析、键重复、下层的 `index.md` 带有 frontmatter、更新日志的标题不是日期、`log.md` 带有 frontmatter)，验证器每次都恰好报告一个错误。

## 逐一破坏规范决定的每条规则

上面的表格破坏的是我们自己的约定。接着，我们按“规范决定了什么”一节的清单，在一个虚构的、只有五个文件的小 bundle 上，把每一项各破坏一次。每个情形都从一份新的副本开始，只改一处。每个情形运行两次官方验证器，两次输出相同。

| 分组 | 情形数 | 示例 | 错误 |
|---|---|---|---|
| 在两个条件之外，或属于容错规则覆盖的范围 | 23 (含未改动的 bundle) | 未知的 `type`、缺少或为空的 `type`、任意层级的未知键、未知的 `status`、标量形式的 `tags`、无法解析的 `stale_after`、`team:` 形式的评审者、缺少必需键的 `verified` 条目、损坏的链接、没有根 `index.md`、没有 `okf_version`、漏列了某个概念的 index | 23 个都是 0 |
| 破坏了两个条件之一 | 8 | frontmatter 无法解析、frontmatter 是列表或普通字符串、键重复、下层的 `index.md` 或 `log.md` 带有 frontmatter、更新日志的标题不是 `YYYY-MM-DD` | 8 个各 1 |

在 23 个被容忍的情形中，有 12 个让验证器输出了一条警告，例如未知的 `status` 值或损坏的链接。警告不影响符合性。另有三个情形从规范文本中看不清楚，所以我们没有把它们算进任何一边。最早的日期排在最前面的更新日志，得到一条警告而没有错误。没有标题、或只有正文文字的下层 `index.md`，既没有警告也没有错误。

## 添加约定的代价

每加一条约定，就要配一项检查，否则页面一多，约定就会慢慢失效。所以约定要尽量少。1.0 之前，次版本可能包含不兼容变更 (OKF v0.3 §12)。约定如果建立在一直没变过的键上 (如 `type`、`title` 和 `description`)，会比建立在较新的字段上更容易维护。我们记录下来的版本变更见[两次升级里列出的四处不兼容变更，以及一处未列出的](../versions/four-breaking-changes-in-two-upgrades.md)。

如果你用不上这些约定，可能也就用不上 OKF。见[何时不该使用 OKF](when-not-to-use-okf.md)。

## 证据

证据等级：实测 (`measured`)。我们统计的是：在一个虚构的 bundle 上的 31 个情形，规范决定的每条规则各一个；以及我们自己 bundle 的 12 份副本 (11 个 bundle，约 1,700 个概念)。错误只来自破坏了两个条件之一的情形，13 个中 13 个。其余 30 个情形一个错误也没有。全部测试使用的是官方验证器的同一个版本。我们没有找到第二个支持 v0.3 的验证器，所以别的工具可能会把界线划在别处。

我们没有测量的：章节号以及对每条说法的解读来自 OKF v0.3 的文本，这一部分是论证，不是计数。我们没有调查过其他团队如何补上这些空白。表格右列链接的页面依据的是我们自己的使用经验，各页分别标明了自己的证据等级。
