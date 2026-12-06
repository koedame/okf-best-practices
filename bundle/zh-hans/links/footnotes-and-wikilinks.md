---
type: Pitfall
title: 脚注和 wikilink 在 OKF 中另有含义
description: "OKF 把脚注标签读作指向 sources 的指针，所以普通脚注会引来验证器的警告；它也根本不把 [[wikilinks]] 当作链接。我们保留了原有的脚注，不再使用 wikilink，并把正文中失效的链接作为信息而不是错误来报告。"
tags: [links, markdown, validation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "6e5f85d458c38ee9fd9de0f793eddb27cfed4e57b704d7e89dafeaef5c1ea25e"
---

# 脚注和 wikilink 在 OKF 中另有含义

有两种 Markdown 习惯迁移过来后效果不好。脚注是允许的，但 OKF 期望它的标签指向 `sources` 中的一个条目。`[[wikilink]]` 在 OKF 里根本不是链接。迁入页面之前，要先决定怎样处理这两者。

## 发生了什么

### 脚注

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)允许正文使用 CommonMark，并支持 GFM 表格和 `[^label]` 脚注 (OKF v0.3 §4.2)。它也给脚注规定了用途：要引用某个论断的来源，就把 `sources` 条目的 `id` 用作脚注标签 (OKF v0.3 §4.2、§5.1)。

```markdown
---
type: Reference
title: Request limits
sources:
  - id: api-docs
    resource: https://api.example.com/docs/limits
---

Each key may send 600 requests per minute.[^api-docs]

[^api-docs]: Rate limits section of the public API documentation.
```

我们的一些操作指南页面按普通方式使用脚注，用作旁注：

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

用官方验证器检查我们的 bundle 时，它发出了 17 条警告，都是脚注没有对应的 `sources` 条目。这 17 条全部来自同一批操作指南页面。

### Wikilink

在笔记工具里写的页面，常用 `[[Page name]]` 来建立链接。规范讲得很明确：链接是行内的 `[text](target)` 链接和引用式链接，`[[wikilink]]` 不是链接 (OKF v0.3 §6.1)。读取 bundle 的工具看到的只是字面上的方括号。这个关系不存在于 bundle graph 中 (OKF v0.3 §6.4)。

## 我们做了什么

**我们没有动这 17 个脚注**。它们是合法的 Markdown，也是合法的 OKF；这条警告是建议，不是符合性失败。当每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，并且保留文件遵循各自的规则时，这个 bundle 就是符合规范的 (OKF v0.3 §11)。我们只在一个 bundle 里写 `sources`，用来对照设计页面和它们所描述的文件 (参见[只在必须跟上某个来源的页面上放置信任字段](../trust/trust-fields-where-they-pay.md))，所以为了消除警告而给操作指南页面加上 `sources` 条目，只会增加我们没有任何工具会读取的字段。

**我们不使用 wikilink**。我们的写作指南和可追溯性工具只使用普通的 Markdown 链接。指向参考页面 (例如决策记录或术语表条目) 的链接，就是普通的正文链接。

**正文中失效的链接是信息，不是错误**。消费者必须接受失效的链接 (OKF v0.3 §6.1、§11)。我们认为，指向缺失页面的正文链接，可能指向的是还没写出来的知识，所以我们的可追溯性工具把它作为 info 级别报告，不让构建失败。`superseded_by` 这类路径字段中的失效值则不同：对这些我们会让检查失败 (参见 [superseded_by 要写成相对于页面的路径](superseded-by-needs-bundle-paths.md))。

## 代价，以及何时不要这样做

- 这 17 条警告会留在每次验证器的输出里。阅读输出的人必须知道它们是预期之中的。如果你的团队把每条警告都当作任务，那就改为把脚注转成普通句子或括号。
- 把 wikilink 转成 Markdown 链接，意味着要把每个页面名称解析成路径。
- 如果你到处使用 `sources`，那么用作旁注的脚注就会变得有歧义：读者分不清哪个是引用，哪个是评论。这种情况下，脚注只用于引用。

## 我们怎么知道

证据等级是 experienced。脚注的数量来自官方验证器对我们的 bundle 的一次运行：17 条警告，全部来自同一批操作指南页面中的普通脚注。wikilink 规则和失效链接的级别是我们根据规范文本定下的设计规则。我们没有迁移过大量使用 wikilink 的集合，所以没有那方面的数字。
