---
type: Reference
title: OKF 术语表与本指南的用词表
description: 本指南用到的 OKF v0.3 术语及其定义，每条都注明规范中定义它的章节；另附本指南只按固定含义使用的词，例如 bundle、概念、index、生产者和消费者。
tags: [meta, glossary, specification]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/glossary.md
x-okfbp-source-sha256: "03107587e10fd86070fdbab7d48ac755691ad7ede970b5801b15fbdb058d33bd"
---

# OKF 术语表与本指南的用词表

下表中的每个 OKF 术语，都注明了 [OKF v0.3 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中定义它的章节。规范原文足够简短时，直接引用原文，并在括号里附上中文。第二张表列出本指南始终只按一种含义使用的词。

## 规范中的术语

| 术语 | 含义 | 章节 |
|---|---|---|
| bundle | "A self-contained, hierarchical collection of knowledge documents. The unit of distribution."(自成一体、按层级组织的知识文档集合，是分发的单位。) 可以作为 git 仓库 (推荐)、归档文件，或者大仓库中的一个子目录交付。 | OKF v0.3 §2、§3 |
| bundle 根目录 (bundle root) | bundle 的顶层目录。以 `/` 开头的路径从这里开始解析。bundle 位于更大的仓库中时，用带 frontmatter 的根目录 `index.md` 标出根目录的位置。 | OKF v0.3 §2、§6 |
| 概念 (concept) | 满足以下条件的文件：文件名以 `.md` 结尾、不是保留名称、frontmatter 中有非空的 `type`。其他 `.md` 文件会被跳过。 | OKF v0.3 §3.2 |
| 概念 ID (concept ID) | "The path of the concept's file within the bundle, with the `.md` suffix removed."(概念文件在 bundle 内的路径，去掉 `.md` 后缀。) | OKF v0.3 §2 |
| 静态资源 (asset) | 不以 `.md` 结尾的文件。可以作为链接目标或路径字段的值，但不是概念。 | OKF v0.3 §3.2 |
| 保留名称 (reserved names) | `index.md` 和 `log.md`。不管其中写了什么 frontmatter，都不算概念。 | OKF v0.3 §3.1 |
| frontmatter | 从第一行 (内容恰好是 `---`) 开始，到下一个内容恰好是 `---` 的行为止的 YAML 块。必须能按核心模式 (core schema) 解析为 YAML 1.2 映射。 | OKF v0.3 §4 |
| `type` | 唯一在任何情况下都必需的键，值是简短的字符串，例如 `Playbook` 或 `Reference`。没有集中登记，消费者必须接受未知的值。 | OKF v0.3 §4.1 |
| `title`、`description`、`resource`、`tags` | 可选的 frontmatter 键。`description` 是一句话，`resource` 是底层资源的 URI，`tags` 是 YAML 列表。 | OKF v0.3 §4.1 |
| 扩展键 (extension key) | 自己定义的键，命名为 `x-<producer>-<name>`。OKF 今后的版本不会定义 `x-` 开头的键；编辑文件的生产者必须保留自己不认识的键。 | OKF v0.3 §4.1 |
| `index.md` | 可选文件，任何层级都可以有。在标题下用 `* [Title](url) - description` 形式的行列出目录的内容。只有 bundle 根目录的 index 带 frontmatter。 | OKF v0.3 §8 |
| bundle 根目录 index 的 frontmatter | 可选的 `okf_version`、`title`、`description` 和 `license`。有了 `description`，智能体就能在众多 bundle 中挑选。 | OKF v0.3 §8.1 |
| `okf_version` | bundle 在根目录 index 中用带引号的字符串声明的 OKF 版本。遇到未知版本时，消费者应尽力读取。 | OKF v0.3 §8.1、§12 |
| `log.md` | 可选的更新日志。使用 `## YYYY-MM-DD` 标题，最新的在前；条目用文字写，没有 frontmatter。 | OKF v0.3 §9 |
| 链接 (link) | 行内式或引用式的 Markdown 链接。"A link asserts an untyped, directed relationship."(链接表示一种无类型、有方向的关系。) `[[wikilink]]` 不算链接。消费者必须接受损坏的链接。 | OKF v0.3 §2、§6.1 |
| 路径字段 (path field) | 值为路径的 frontmatter 键：`resource`、`sources[].resource`、`computation`、`executor.resource`、`attester.resource`、`superseded_by`。 | OKF v0.3 §6.2 |
| bundle graph | 由 bundle 内指向概念的链接，加上路径字段形成的边构成的图。 | OKF v0.3 §6.4 |
| 生产者 / 消费者 (producer / consumer) | 编写 bundle 的一方 / 读取 bundle 的一方。规范把各项规则写成双方各自的义务，保留名称和符合性的规则就是例子。 | OKF v0.3 §3.1、§11 |
| `sources` | 可选的内容来源列表，每一项都必须有 `resource`。正文的主张以来源的 `id` 作为脚注标签来引用它。 | OKF v0.3 §5.1、§4.2 |
| `generated` | `{ by, at }`：内容由谁生成，以及内容的含义最近一次变化是在什么时候。`by` 是必需的。 | OKF v0.3 §5.2 |
| `verified` | 由 `{ by, at }` 事件组成的列表，两个字段都是必需的。只有一个事件时，可以写成单个映射。 | OKF v0.3 §5.2 |
| 当前有效 (current) | `at` 不早于 `generated.at` 的 `verified` 事件；没有 `generated` 时，所有事件都算。 | OKF v0.3 §5.3 |
| 信任层级 | 只根据当前有效的事件计算：unverified (没有事件)、machine-confirmed (只有非 `human:` 的执行者)、human-reviewed (至少有一个 `human:` 执行者)。"Trust tiers are advisory signals, not access control."(信任层级只是参考信号，不是访问控制。) | OKF v0.3 §5.3 |
| trust fields | 不是规范定义的术语。本指南用它统称可选的来源和生命周期键：`sources`、`generated`、`verified`、`status`、`stale_after`。 | OKF v0.3 §5 |
| `status` | `draft`、`stable` 或 `deprecated`。省略时视为 `stable`。未知的值不能当作 stable 处理。 | OKF v0.3 §5.4 |
| `superseded_by` | 一个路径，指向取代本概念的那个概念。只在 `status` 为 `deprecated` 时有意义。 | OKF v0.3 §5.4 |
| `stale_after` | 一个绝对时间。到了这个时间及以后，内容即为过时："a person or a process must check the content again. It does not mean that the content is false."(必须由人或某个流程重新检查内容。这并不表示内容有误。) 无法解析的值不得视为未过时。 | OKF v0.3 §5.5 |
| 执行者 (actor) | 生成或验证内容的一方：智能体写作 `<producer>/<version>`，其他写作 `<scheme>:<id>`，scheme 有 `human:`、`team:` 和 `process:`。由人编写或检查的内容必须用 `human:`。`team:` 永远达不到 human-reviewed。 | OKF v0.3 §7 |
| Attested Computation | 一种概念类型，内容是一项计算，必须带 `runtime`。缺少 `runtime` 和 `attester` 时，消费者不得把值显示为已证明。 | OKF v0.3 §10 |
| 符合性 (conformance) | 只要每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且 `index.md` 和 `log.md` 都遵守各自的章节，bundle 就符合规范。 | OKF v0.3 §11 |
| 版本策略 (version policy) | 版本号形如 `<major>.<minor>`。1.0 之前，次版本可能包含不兼容变更，每一项都列在 Changes 一节。从 1.0 起，次版本只增加向后兼容的变更。 | OKF v0.3 §12 |
| `references/` | 约定俗成但并非必需的目录，用来存放外部资料的副本、运行说明和代码约定。 | OKF v0.3 §6.3 |
| MUST、SHOULD、MAY | 规范使用了这些词，本指南按通常的含义理解，即要求、建议和允许。当前 v0.3 的文本里没有一句话定义它们。 | OKF v0.3 (全文) |

## 本指南只按一种含义使用的词

| 术语 | 指 | 不用来指 |
|---|---|---|
| bundle | 作为一个整体分发的 OKF 文件目录树 | 仓库 (repo)、vault、知识库 |
| 概念 (concept) | 带有 frontmatter、并在其中声明了 `type` 的 Markdown 文件 | 笔记、文档 (行文中可以说“页面”；涉及规范定义时写“概念”) |
| index | 列出某个目录所含内容的 `index.md` | 内容目录 (table of contents)、README |
| 生产者 / 消费者 (producer / consumer) | 编写 bundle 的一方 / 读取 bundle 的一方，人或工具都算 | 作者 / 用户 |
| 规范 (the specification) | 指定版本的 OKF 规范文本 | “标准”、“OKF 说” |
| 我们 | 本指南的维护者 | OKF 项目 |
| LLM Wiki | [Andrej Karpathy 的 gist “LLM Wiki”](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) 描述的模式：人收集原始资料，LLM 据此编写和维护一个 Markdown wiki，由一份 schema 文档规定 wiki 的结构，并带有 `index.md` 和 `log.md`。宣布 OKF 的那篇文章把 OKF 说成是这一模式的形式化；规范本身没有用这个词。参见 [OKF 与 LLM Wiki 模式](../compare/okf-and-the-llm-wiki-pattern.md)。 | OKF 本身，或任何 LLM 能读的 wiki |
| 证据等级 | 实测 (`measured`)、亲历 (`experienced`)、预判 (`anticipated`)、推论 (`reasoned`) 四者之一，标在每个实践和陷阱上。参见[证据等级](evidence-levels.md)。 | - |

本指南由谁维护、与规范是什么关系，见[本指南如何维护](how-this-guide-is-maintained.md)。
