---
type: Overview
title: OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录
description: OKF bundle 是一棵由 Markdown 文件组成的目录树，当文件的 frontmatter 声明了非空的 type 时，它就成为一个概念。规范对此之外要求很少，规范的文本是规范仓库中的 SPEC.md。
tags: [okf, specification, bundle]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "2f24f057641184e6daf7fc729ced1af96694dfb47f199cf72a6666cb54d97103"
---

# OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录

Open Knowledge Format (OKF) 把知识存放在一个由 Markdown 文件组成的目录中，每个文件都以一段 YAML frontmatter 开头。frontmatter 声明了非空 `type` 的文件是一个概念，除此之外，格式中几乎所有内容都是可选的。

本页描述 OKF 0.3 版。[OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)是规范的文本；本指南是非官方的，不属此列。

## bundle 是分发的单位

规范把 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 定义为 "a self-contained, hierarchical collection of knowledge documents. The unit of distribution." (OKF v0.3 §2)，即自成一体、分层组织的知识文档集合，也就是分发的单位。bundle 可以作为 git 仓库发布（这是规范推荐的方式），也可以作为 tar 或 zip 压缩包发布，或者作为较大仓库的一个子目录 (OKF v0.3 §3)。在最后一种情况下，bundle 根目录中带 frontmatter 的 `index.md` 标出 bundle 的起点 (OKF v0.3 §2)。

![只有带非空 type 的 Markdown 文件才是概念；index.md 和 log.md 是保留名称，其他文件是静态资源或被跳过。](bundle-anatomy.svg)

```text
acme-handbook/
├── index.md              # bundle-root index; frontmatter declares okf_version
├── log.md                # change log with dated headings, newest first
├── onboarding/
│   ├── index.md          # lower-level index, no frontmatter
│   └── first-week.md     # concept: frontmatter with type: Playbook
├── reference/
│   └── billing-api.md    # concept: type: Reference
├── README.md             # no type, so not a concept; consumers skip it
├── diagrams/flow.png     # not a .md file, so an asset
└── .drafts/              # starts with a dot, so not part of the bundle
```

区分这些文件的规则如下 (OKF v0.3 §3.1, §3.2)：

- 文件名以 `.md` 结尾、不是保留名称，且 frontmatter 中有非空的 `type`，这样的文件是概念。
- 没有 frontmatter，或没有 `type` 的文件不是概念。消费者会跳过它，它不影响符合性，验证器应当对它给出警告。因此 `README.md` 可以放在 bundle 里。
- 不以 `.md` 结尾的文件是静态资源。它可以是链接的目标，也可以是路径字段的值。
- 名称以 `.` 开头的文件和目录不属于 bundle。指向 bundle 根目录之外的符号链接不会被跟随。
- `index.md` 和 `log.md` 是保留名称。无论它们的 frontmatter 写了什么，生产者都不得用它们来存放概念，消费者也不得把它们当作概念。

概念的 ID 是它在 bundle 内的路径去掉 `.md` 后的部分 (OKF v0.3 §2)。在上面的目录树中，`onboarding/first-week` 就是一个概念 ID。

## 概念只需要一个键

frontmatter 从第一行开始，该行恰好是 `---`，到下一个恰好为 `---` 的行结束，并且必须能按核心模式解析为 YAML 1.2 映射 (OKF v0.3 §4)。对于最低要求，规范说得很直接："`type` is the only key that is always required. A concept that has only `type` is fully conformant." (OKF v0.3 §4.1)。这段话的意思是：`type` 是唯一始终必需的键，只有 `type` 的概念也完全符合规范。

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type` 的取值没有中央列表，消费者必须接受自己不认识的类型 (OKF v0.3 §4.1)。`title`、`description`（一句话）、`resource` 和 `tags` 是可选的。自己的键放在 `x-` 前缀之下，OKF 的后续版本不会使用这个前缀 (OKF v0.3 §4.1)。正文是 CommonMark，并支持 GitHub Flavored Markdown 的表格和脚注 (OKF v0.3 §4.2)。

## index 和 log 是可选文件，形式固定

`index.md` 可以放在任何一层。它的正文是若干标题，标题下是形如 `* [Title](url) - description` 的行，每个条目应当带上该概念的 `description` (OKF v0.3 §8)。只有 bundle 根目录的 index 有 frontmatter：`okf_version`、`title`、`description` 和 `license`，都是可选的，不过规范说，生产者应当在每个 bundle 中放一个带 `okf_version` 的根 index (OKF v0.3 §8.1)。

`log.md` 在 `## YYYY-MM-DD` 标题下记录变更，日期最新的在前，条目是散文，没有 frontmatter (OKF v0.3 §9)。

## 链接没有类型，信任字段是可选的

链接就是普通的 Markdown 链接。"A link asserts an untyped, directed relationship." (OKF v0.3 §2)，即链接断言的是一种没有类型的、有方向的关系。`[[wikilink]]` 不是链接 (OKF v0.3 §6.1)。以 `/` 开头的路径从 bundle 根目录解析，其他路径从文件自身所在的目录解析，消费者必须两种都能解析 (OKF v0.3 §6)。

来源和生命周期相关的键（`sources`、`generated`、`verified`、`status`、`stale_after`）都是可选的 (OKF v0.3 §5)。由它们计算出的 trust tier "are advisory signals, not access control." (OKF v0.3 §5.3)，即只是供参考的信号，而非访问控制。

## 符合性只要求两件事

当每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且保留文件遵循各自的章节时，bundle 就符合规范 (OKF v0.3 §11)。消费者不得因为缺少可选字段、未知类型、未知扩展键、损坏的链接或缺少 `index.md` 而拒绝一个 bundle (OKF v0.3 §11)。符合规范的 bundle 仍然留给你的事项，见[规范留给你的事项](what-the-spec-leaves-to-you.md)。

## 在哪里阅读规范

规范的文本是[规范仓库](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中的 `SPEC.md`，采用 Apache-2.0 许可。对规范的修改建议，以该仓库中的 issue 开始。

OKF 尚未到达 1.0。在 1.0 之前，次版本可能包含不兼容变更，并且每一项都必须列在规范的 Changes 一节中 (OKF v0.3 §12)。规范没有说明 1.0 何时发布。

其他网站也会概述 OKF，而概述描述的可能是更早的版本。请核对概述所指的版本。当某份概述（包括本指南）与规范不一致时，以规范为准。

要判断 OKF 是否适合你的文档，请阅读[收益与代价](benefits-and-costs.md)。要在一个目录上试用，请按[你的第一个 bundle](your-first-bundle.md)操作。术语的定义见[术语表](../meta/glossary.md)。
