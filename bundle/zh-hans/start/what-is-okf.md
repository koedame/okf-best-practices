---
type: Overview
title: OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录
description: OKF bundle 是由 Markdown 文件组成的目录树，frontmatter 中声明了非空 type 的文件就是概念。除此之外规范几乎没有别的要求，规范全文是规范仓库中的 SPEC.md。
tags: [okf, specification, bundle]
x-okfbp-nav-title: "什么是 OKF"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "2a8d06ba094962eb6ddc2370d739b51890a07323eefe43811dff409b29ca0b26"
---

# OKF 是由带 YAML frontmatter 的 Markdown 文件组成的目录

Open Knowledge Format (OKF) 把知识存放在由 Markdown 文件组成的目录中，每个文件都以一段 YAML frontmatter 开头。frontmatter 中声明了非空 `type` 的文件就是概念。除此之外，格式中几乎所有内容都是可选的。

OKF 问世时，被介绍为 LLM Wiki 模式的正式版本。LLM Wiki 指由 LLM 编写和维护一个 Markdown 页面组成的 wiki。[宣布 OKF 的文章](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing)称它是 "an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format."，即一份开放规范，把 LLM Wiki 模式形式化为可移植、可互操作的格式。两者有何不同，见[LLM Wiki 从一段提示词起步，OKF 把它的形态固定下来，让其他工具可以依赖](../compare/okf-and-the-llm-wiki-pattern.md)。

本页介绍的是 OKF 0.3 版。具有规范效力的是 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)；本指南是非官方的，不具有规范效力。

## bundle 是分发的单位

规范把 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 定义为 "a self-contained, hierarchical collection of knowledge documents. The unit of distribution." (OKF v0.3 §2)，即自成一体、按层级组织的知识文档集合，是分发的单位。bundle 可以作为 git 仓库发布 (规范推荐这种方式)，也可以打包成 tar 或 zip 发布，或者作为大仓库中的一个子目录 (OKF v0.3 §3)。采用最后一种方式时，用 bundle 根目录中带 frontmatter 的 `index.md` 标出 bundle 的起点 (OKF v0.3 §2)。

![只有带非空 type 的 Markdown 文件才是概念；index.md 和 log.md 是保留名称，其他文件或是静态资源，或被跳过。](bundle-anatomy.svg)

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

区分这些文件的规则如下 (OKF v0.3 §3.1、§3.2)：

- 文件名以 `.md` 结尾、不是保留名称、frontmatter 中有非空的 `type`，满足这三点的文件是概念。
- 没有 frontmatter 或没有 `type` 的文件不是概念。消费者会跳过这类文件，符合性也不受影响，不过验证器应当给出警告。正因为这样，`README.md` 可以放在 bundle 里。
- 不以 `.md` 结尾的文件是静态资源，可以作为链接目标或路径字段的值。
- 名称以 `.` 开头的文件和目录不属于 bundle。指向 bundle 根目录之外的符号链接不会被跟随。
- `index.md` 和 `log.md` 是保留名称。不管 frontmatter 写了什么，生产者都不得用这两个文件存放概念，消费者也不得把它们当作概念。

概念 ID 是概念文件在 bundle 内的路径去掉 `.md` 后缀 (OKF v0.3 §2)。在上面的目录树中，`onboarding/first-week` 就是一个概念 ID。

## 概念只需要一个键

frontmatter 从内容恰好是 `---` 的第一行开始，到下一个内容恰好是 `---` 的行结束，必须能按核心模式 (core schema) 解析为 YAML 1.2 映射 (OKF v0.3 §4)。关于最低要求，规范写得很直接："`type` is the only key that is always required. A concept that has only `type` is fully conformant." (OKF v0.3 §4.1)。也就是说，`type` 是唯一在任何情况下都必需的键，只有 `type` 的概念也完全符合规范。

```markdown
---
type: Playbook
title: First week for new support staff
description: The accounts, shadowing sessions and reading a new support engineer completes in the first five working days.
tags: [onboarding, support]
---

# First week for new support staff
```

`type` 的取值没有集中登记的列表，消费者必须接受自己不认识的类型 (OKF v0.3 §4.1)。`title`、`description` (一句话)、`resource` 和 `tags` 是可选的。自定义的键加上 `x-` 前缀，OKF 今后的版本不会使用这个前缀 (OKF v0.3 §4.1)。正文采用 CommonMark，另外支持 GitHub Flavored Markdown 的表格和脚注 (OKF v0.3 §4.2)。

## index 和更新日志是可选的，但格式固定

`index.md` 可以放在任何一层目录。正文由若干标题组成，标题下是 `* [Title](url) - description` 形式的行，每一条都应当带上对应概念的 `description` (OKF v0.3 §8)。只有 bundle 根目录的 index 带 frontmatter，其中的 `okf_version`、`title`、`description` 和 `license` 都是可选的。不过规范规定，生产者应当在每个 bundle 中放一个带 `okf_version` 的根目录 index (OKF v0.3 §8.1)。

`log.md` 在 `## YYYY-MM-DD` 标题下记录变更，最新的日期在前；条目用文字书写，没有 frontmatter (OKF v0.3 §9)。

## 链接没有类型，信任字段是可选的

链接就是普通的 Markdown 链接。"A link asserts an untyped, directed relationship." (OKF v0.3 §2)，即链接表示一种无类型、有方向的关系。`[[wikilink]]` 不算链接 (OKF v0.3 §6.1)。以 `/` 开头的路径从 bundle 根目录开始解析，其他路径从文件所在的目录开始解析，消费者必须能处理这两种路径 (OKF v0.3 §6)。

与来源和生命周期相关的键 (`sources`、`generated`、`verified`、`status`、`stale_after`) 都是可选的 (OKF v0.3 §5)。由这些键算出的信任层级 "are advisory signals, not access control." (OKF v0.3 §5.3)，即只是参考信号，不是访问控制。

## 符合性只要求两件事

只要每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且两个保留文件都遵守各自的章节，bundle 就符合规范 (OKF v0.3 §11)。消费者不得以缺少可选字段、类型未知、扩展键未知、链接损坏或缺少 `index.md` 为由拒绝 bundle (OKF v0.3 §11)。符合规范之后还有哪些事要自己决定，见[规范留给你的事项](what-the-spec-leaves-to-you.md)。

## 在哪里阅读规范

规范全文是[规范仓库](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)中的 `SPEC.md`，采用 Apache-2.0 许可。要对规范提出修改建议，先在该仓库中提 issue。

OKF 还没有到 1.0。1.0 之前，次版本可能包含不兼容变更，每一项都必须列在规范的 Changes 一节中 (OKF v0.3 §12)。规范没有说明 1.0 何时发布。

其他网站上也有 OKF 的概述，但写的可能是旧版本，读的时候请核对它对应的是哪一版。任何概述 (包括本指南) 与规范不一致时，都以规范为准。

要判断 OKF 是否适合你的文档，请读[收益与代价](benefits-and-costs.md)。想先拿一个目录试一试，请按[你的第一个 bundle](your-first-bundle.md)操作。术语的定义见[术语表](../meta/glossary.md)。
