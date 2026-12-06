---
type: Pitfall
title: 脚注和 wikilink 在 OKF 中另有含义
description: "OKF 把脚注标签当作指向 sources 的指针，所以普通脚注会引来验证器的警告；[[wikilinks]] 则根本不算链接。我们保留了原有的脚注，不再使用 wikilink，并把正文中的失效链接作为信息报告，而不是作为错误。"
tags: [links, markdown, validation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "6e5f85d458c38ee9fd9de0f793eddb27cfed4e57b704d7e89dafeaef5c1ea25e"
---

# 脚注和 wikilink 在 OKF 中另有含义

有两种 Markdown 写法搬进 OKF 后不太好用。脚注可以用，但 OKF 期望脚注标签指向 `sources` 中的某个条目；`[[wikilink]]` 在 OKF 里则根本不是链接。迁入页面之前，要先想好这两者怎么处理。

## 经过

### 脚注

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)允许正文使用 CommonMark，并支持 GFM 表格和 `[^label]` 脚注 (OKF v0.3 §4.2)。规范还给脚注定了用途：引用某个论断的出处时，用 `sources` 条目的 `id` 作脚注标签 (OKF v0.3 §4.2、§5.1)。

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

我们有些操作指南页面按一般的方式把脚注当旁注用：

```markdown
Run the migration after 22:00.[^why]

[^why]: Fewer jobs are running then.
```

用官方验证器检查我们的 bundle 时，它报了 17 条警告，都是脚注找不到对应的 `sources` 条目。这 17 条全部出自同一批操作指南页面。

### Wikilink

在笔记工具里写的页面，常用 `[[Page name]]` 建立链接。规范说得很清楚：链接指行内的 `[text](target)` 链接和引用式链接，`[[wikilink]]` 不是链接 (OKF v0.3 §6.1)。读取 bundle 的工具只会看到字面上的方括号，这个关系也不会出现在 bundle graph 中 (OKF v0.3 §6.4)。

## 我们的做法

**这 17 个脚注我们没有动**。它们既是合法的 Markdown，也是合法的 OKF；这条警告只是建议，不是不符合规范。只要每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，保留文件也遵守各自的规则，bundle 就符合规范 (OKF v0.3 §11)。我们只在一个 bundle 里写 `sources`，用于把设计页面和它们描述的文件对应起来 (见[信任字段只写在必须与来源同步的页面上](../trust/trust-fields-where-they-pay.md))。为了消除警告给操作指南页面加 `sources` 条目，只会多出一些没有任何工具读取的字段。

**我们不使用 wikilink**。我们的写作指南和可追溯性工具只用普通的 Markdown 链接。指向参考页面 (例如决策记录或术语表条目) 的链接，就是普通的正文链接。

**正文中的失效链接是信息，不是错误**。消费者必须接受失效的链接 (OKF v0.3 §6.1、§11)。我们认为，指向不存在页面的正文链接，指向的可能是还没写出来的知识，所以我们的可追溯性工具把它报告为 info 级别，不让构建失败。`superseded_by` 这类路径字段里的失效值则不同，我们会让检查失败 (见 [superseded_by 要写成相对于页面的路径](superseded-by-needs-bundle-paths.md))。

## 代价与不适用的场景

- 这 17 条警告每次都会出现在验证器的输出里，看输出的人得知道这是意料之中的。如果你的团队把每条警告都当成待办，那就把脚注改写成普通句子或括号里的说明。
- 把 wikilink 转成 Markdown 链接，需要把每个页面名称解析成路径。
- 如果你到处都用 `sources`，当旁注用的脚注就会产生歧义：读者分不清哪些是引用，哪些是评注。这时脚注只用于引用。

## 证据

证据等级：亲历 (`experienced`)。脚注的数量来自官方验证器对我们 bundle 的一次运行：17 条警告，全部来自同一批操作指南页面里的普通脚注。wikilink 的规则和失效链接的级别，是我们根据规范原文定下的设计规则。我们没有迁移过大量使用 wikilink 的页面集合，所以没有这方面的数字。
