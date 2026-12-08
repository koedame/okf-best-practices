---
type: Pitfall
title: 脚注和 wikilink 在 OKF 中另有含义
description: "OKF 把脚注标签当作指向 sources 的指针，所以普通脚注会引来验证器的警告；[[wikilinks]] 则根本不算链接，所以没有任何检查会报告它们。我们保留了原有的脚注；在来自 wiki 的页面里找到约 650 个残留的 wikilink；正文中的失效链接按信息报告，不按错误报告。"
tags: [links, markdown, validation]
x-okfbp-nav-title: "脚注与 wikilink"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/footnotes-and-wikilinks.md
x-okfbp-source-sha256: "67d0194b7edc0e6513f829f3997aa01aef94504d7dc28bb8a014075330d3cfd4"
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

在笔记工具和 wiki 里写的页面，常用 `[[Page name]]` 建立链接。规范说得很清楚：链接指行内的 `[text](target)` 链接和引用式链接，`[[wikilink]]` 不是链接 (OKF v0.3 §6.1)。读取 bundle 的工具只会看到字面上的方括号，这个关系也不会出现在 bundle graph 中 (OKF v0.3 §6.4)。

wikilink 不是链接，所以也不算失效链接。官方验证器对它只字不提，我们的检查工具也一样。我们的写作指南只允许普通的 Markdown 链接，所以我们以为自己一个 wikilink 也没有。实际一搜，在主 bundle 约 2,000 个文件中的 15 个里找到约 24 个 wikilink，在可追溯性 bundle 约 2,700 个文件中的约 200 个里找到约 630 个。我们查看过的那些，所在的页面要么来自任务跟踪工具的 wiki，要么同时也保存在那个 wiki 里。那个 wiki 使用这种语法，这些 wikilink 都按标题指向 wiki 页面。

## 我们的做法

**这 17 个脚注我们没有动**。它们既是合法的 Markdown，也是合法的 OKF；这条警告只是建议，不是不符合规范。只要每个 `.md` 文件的 frontmatter 都能解析为 YAML 映射，保留文件也遵守各自的规则，bundle 就符合规范 (OKF v0.3 §11)。我们只在一个 bundle 里写 `sources`，用于把设计页面和它们描述的文件对应起来 (见[信任字段只写在必须与来源同步的页面上](../trust/trust-fields-where-they-pay.md))。为了消除警告给操作指南页面加 `sources` 条目，只会多出一些我们的工具都不读的字段。

**我们不再写新的 wikilink，但这条规则挡不住旧的**。我们的写作指南和可追溯性工具只用普通的 Markdown 链接。指向参考页面 (例如决策记录或术语表条目) 的链接，就是普通的正文链接。来自 wiki 的页面里的 wikilink 还留在那里；给写作者定的规则，管不了复制过来的文字。如果你要把页面从 wiki 搬过来，就把搜索 `[[` 当作搬迁的一部分，因为没有任何 OKF 检查会替你做这件事。

**正文中的失效链接是信息，不是错误**。消费者必须接受失效的链接 (OKF v0.3 §6.1、§11)。我们认为，正文链接指向的页面不存在，可能只是那部分知识还没写出来，所以我们的可追溯性工具把它报告为 info 级别，不让构建失败。`superseded_by` 这类路径字段里的失效值则不同，我们会让检查失败 (见 [superseded_by 要写成相对于页面的路径](superseded-by-needs-bundle-paths.md))。

## 代价与不适用的场景

- 这 17 条警告每次都会出现在验证器的输出里，看输出的人得知道这是意料之中的。如果你的团队把每条警告都当成待办，那就把脚注改写成普通句子或括号里的说明。
- 把 wikilink 转成 Markdown 链接，需要把每个页面名称解析成路径。我们找到的那些还没有转换。
- 如果你到处都用 `sources`，当旁注用的脚注就会产生歧义：读者分不清哪些是引用，哪些是评注。这时脚注只用于引用。

## 证据

证据等级：实测 (`measured`)，测量对象是一组 bundle。我们在两个版本的仓库上重新运行了官方 v0.3 验证器：一个是第一次运行时的版本，一个是现在的版本。两次都是 17 条脚注警告，分别出自同一批操作指南页面中的 17 个页面，每页一条。接着，我们在一个 bundle 的副本上每种情况各加一个示例，一次只加一个：当旁注用的脚注引来一条警告；标签与某个 `sources` 的 id 相同的脚注没有引来警告；指向已有页面的 `[[wikilink]]` 没有引来警告；指向不存在页面的普通链接引来的是警告，而不是错误。wikilink 的数量，是在仓库的每个 Markdown 文件里、代码块之外做文本搜索统计出来的，按 bundle 的种类分组。这些检查的结果是确定的，各运行了一次。失效链接的级别，是我们根据规范原文定下的设计规则。我们找到的 wikilink 还没有解析，所以不知道其中有多少会指向 bundle 内的页面。
