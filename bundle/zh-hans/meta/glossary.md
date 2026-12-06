---
type: Reference
title: OKF 术语表，以及本指南所用词语的表
description: 本指南所用的 OKF v0.3 术语的定义，每一条都附有规范中定义它的章节；还有本指南只按一种固定含义使用的词语，例如 bundle、concept、index、producer 和 consumer。
tags: [meta, glossary, specification]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "ed651d3006b4718f66c02b3a4298006e44a0b8a420cdd5e3427150ee57e18291"
---

# OKF 术语表，以及本指南所用词语的表

下面的每个 OKF 术语，都给出 [OKF v0.3 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中定义它的章节。规范自己的用词足够短时，就引用原文，并在括号里附上中文。第二张表列出本指南始终只按一种含义使用的词语。

## 规范中的术语

| 术语 | 含义 | 章节 |
|---|---|---|
| bundle | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution." (一个自包含的、有层级的知识文档集合。分发的单位。) 以 git 仓库 (推荐)、归档文件，或者更大仓库中的一个子目录的形式交付。 | OKF v0.3 §2、§3 |
| bundle 根目录 (bundle root) | bundle 的顶层目录。以 `/` 开头的路径从这里解析。当 bundle 位于更大的仓库中时，带 frontmatter 的 bundle 根目录 `index.md` 标记出这个根。 | OKF v0.3 §2、§6 |
| 概念 (concept) | 文件名以 `.md` 结尾、不是保留名称、且 frontmatter 里有非空 `type` 的文件。其他 `.md` 文件会被跳过。 | OKF v0.3 §3.2 |
| 概念 ID (concept ID) | "The path of the concept's file within the bundle, with the `.md` suffix removed." (概念的文件在 bundle 内的路径，去掉 `.md` 后缀。) | OKF v0.3 §2 |
| 静态资源 (asset) | 不以 `.md` 结尾的文件。它可以是链接的目标或路径字段的值，不是概念。 | OKF v0.3 §3.2 |
| 保留名称 (reserved names) | `index.md` 和 `log.md`。无论里面有什么 frontmatter，都不是概念。 | OKF v0.3 §3.1 |
| frontmatter | 位于第一行恰好是 `---` 的那一行与下一个恰好是 `---` 的那一行之间的 YAML 块。它必须能按核心模式解析为 YAML 1.2 映射。 | OKF v0.3 §4 |
| `type` | 唯一始终必需的键。一个简短的字符串，例如 `Playbook` 或 `Reference`。不在中央登记，消费者必须接受未知的值。 | OKF v0.3 §4.1 |
| `title`、`description`、`resource`、`tags` | 可选的 frontmatter 键。`description` 是一句话。`resource` 是底层资源的 URI。`tags` 是一个 YAML 列表。 | OKF v0.3 §4.1 |
| 扩展键 (extension key) | 你自己定义的、命名为 `x-<producer>-<name>` 的键。未来的 OKF 版本不会定义 `x-` 键，编辑文件的生产者必须保留它们不认识的键。 | OKF v0.3 §4.1 |
| `index.md` | 一个可选文件，可出现在任何层级，在标题下以 `* [Title](url) - description` 的行列出一个目录所含的内容。只有 bundle 根目录的 index 有 frontmatter。 | OKF v0.3 §8 |
| bundle 根目录 index 的 frontmatter | 可选的 `okf_version`、`title`、`description` 和 `license`。`description` 让智能体能在许多 bundle 中做出选择。 | OKF v0.3 §8.1 |
| `okf_version` | bundle 在根 index 里以带引号的字符串声明的 OKF 版本。消费者对未知的版本应尽力读取。 | OKF v0.3 §8.1、§12 |
| `log.md` | 一个可选的更新日志，使用 `## YYYY-MM-DD` 标题，最新的在前，条目是行文，没有 frontmatter。 | OKF v0.3 §9 |
| 链接 (link) | 一个 Markdown 链接，行内式或引用式。"A link asserts an untyped, directed relationship." (链接断言一种无类型的、有方向的关系。) `[[wikilink]]` 不是链接。消费者必须接受损坏的链接。 | OKF v0.3 §2、§6.1 |
| 路径字段 (path field) | 值为路径的 frontmatter 键：`resource`、`sources[].resource`、`computation`、`executor.resource`、`attester.resource`、`superseded_by`。 | OKF v0.3 §6.2 |
| bundle graph | bundle 内部指向概念的链接，加上来自路径字段的边。 | OKF v0.3 §6.4 |
| producer / consumer | 写 bundle 的一方 / 读 bundle 的一方。规范把它的规则表述为对双方各自的义务，例如在它的保留名称和符合性规则中。 | OKF v0.3 §3.1、§11 |
| `sources` | 内容来源的可选列表。每一项都需要 `resource`。主张通过把来源的 `id` 用作脚注标签来引用它。 | OKF v0.3 §5.1、§4.2 |
| `generated` | `{ by, at }`：谁生成了内容，以及内容在含义上最近一次变化是什么时候。`by` 是必需的。 | OKF v0.3 §5.2 |
| `verified` | 一个由 `{ by, at }` 事件组成的列表，两个字段都是必需的。单个事件可以写成一个单独的映射。 | OKF v0.3 §5.2 |
| 当前有效 (current) | `at` 不早于 `generated.at` 的 `verified` 事件；没有 `generated` 时，则是任何事件。 | OKF v0.3 §5.3 |
| 信任层级 | 只根据当前有效的事件计算：unverified (没有事件)、machine-confirmed (只有非 `human:` 执行者)、human-reviewed (至少有一个 `human:` 执行者)。"Trust tiers are advisory signals, not access control." (信任层级是建议性信号，不是访问控制。) | OKF v0.3 §5.3 |
| trust fields | 不是规范定义的术语。本指南用它指称可选的来源和生命周期键：`sources`、`generated`、`verified`、`status`、`stale_after`。 | OKF v0.3 §5 |
| `status` | `draft`、`stable` 或 `deprecated`。省略表示 `stable`。未知的值不被当作稳定的。 | OKF v0.3 §5.4 |
| `superseded_by` | 指向取代它的概念的一个路径。只有当 `status` 是 `deprecated` 时才有意义。 | OKF v0.3 §5.4 |
| `stale_after` | 一个绝对时间。到了这个时间或之后，内容就过时了："a person or a process must check the content again. It does not mean that the content is false." (必须由人或某个流程重新检查内容。这并不表示内容是假的。) 无法解析的值不得被当作新鲜的。 | OKF v0.3 §5.5 |
| 执行者 (actor) | 生成或验证内容的一方：智能体用 `<producer>/<version>`，或者 `<scheme>:<id>`，scheme 有 `human:`、`team:` 和 `process:`。由人写出或检查的内容必须使用 `human:`。`team:` 永远达不到 human-reviewed。 | OKF v0.3 §7 |
| Attested Computation | 一种概念类型，其内容是一项计算，必须有 `runtime`。消费者在没有 `runtime` 和 `attester` 时，不得把一个值显示为已证明的。 | OKF v0.3 §10 |
| 符合性 (conformance) | 当每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且 `index.md` 和 `log.md` 遵循各自的章节时，bundle 就是符合的。 | OKF v0.3 §11 |
| 版本策略 (version policy) | 版本形如 `<major>.<minor>`。1.0 之前，次版本可能包含不兼容变更，每一项都列在 Changes 一节中。从 1.0 起，次版本只增加向后兼容的变更。 | OKF v0.3 §12 |
| `references/` | 一个约定俗成的、并非必需的目录，用来存放外部材料的副本、运行说明和代码约定。 | OKF v0.3 §6.3 |
| MUST、SHOULD、MAY | 规范使用这些词，本指南按它们通常的含义来读，即要求、建议和允许。当前 v0.3 的文本中没有一句话定义它们。 | OKF v0.3 (全文) |

## 本指南只按一种含义使用的词

| 术语 | 用于 | 不用于 |
|---|---|---|
| bundle | 作为一个整体分发的 OKF 文件目录树 | 仓库 (repo)、vault、知识库 |
| concept | 一个带有声明 `type` 的 frontmatter 的 Markdown 文件 | 笔记、文档 (行文中可以用“页面”；涉及规范的定义时写“概念”) |
| index | 列出一个目录所含内容的 `index.md` | 内容目录 (table of contents)、README |
| producer / consumer | 写 bundle 的一方 / 读 bundle 的一方，不论是人还是工具 | 作者 / 用户 |
| 规范 (the specification) | 指明版本的 OKF 规范文本 | “标准”、“OKF 说” |
| 我们 | 本指南的维护者 | OKF 项目 |
| 证据等级 | `measured`、`experienced`、`anticipated`、`reasoned` 之一，标在每个实践和陷阱上。参见[证据等级](evidence-levels.md)。 | - |

本指南由谁维护，以及它与规范是什么关系，见[本指南如何维护](how-this-guide-is-maintained.md)。
