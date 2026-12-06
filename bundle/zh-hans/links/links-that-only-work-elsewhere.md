---
type: Pitfall
title: 只在另一个系统里有效的链接，指向了 bundle 之外
description: 为 wiki 或问题跟踪系统写的链接，例如 /issues/42，在 OKF 中会从 bundle 根目录开始解析，指向一个不存在的文件。请把这类引用写成纯文本，或写成带 scheme 的完整 URL。
tags: [links, paths, migration]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-that-only-work-elsewhere.md
x-okfbp-source-sha256: "0a1256400a1f7a2fc76935b8b0eab73849c6cfa7226d04c66ba3bacf7a8c4185"
---

# 只在另一个系统里有效的链接，指向了 bundle 之外

有些链接之所以能用，是因为某个 Web 应用替它做了解析，例如问题跟踪系统里的 `/issues/42`。放进 bundle 里，它的含义就不同了。在 OKF 中，开头的 `/` 表示 bundle 根目录。这样的链接指向的文件并不存在。

## 发生了什么

我们的一个操作指南页面引用了任务跟踪系统中的一个问题，用的是该系统自己的 wiki 能识别的链接写法：

```markdown
The retry limit was raised in [#42](/issues/42).
```

在跟踪系统内部，`/issues/42` 会打开那个问题。在 bundle 里，[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)规定以 `/` 开头的值要从 bundle 根目录开始解析 (OKF v0.3 §6)。bundle 里没有 `issues/42`，所以官方验证器警告说链接目标不在 bundle 中。

这是一个页面里的一条警告。它容易被忽略，原因有两个：

- 对写下它的人来说，这个链接看起来没问题，因为他最后一次见到它是在跟踪系统里正常工作的时候。
- 失效的链接不是错误。消费者必须接受失效的链接 (OKF v0.3 §6.1、§11)，所以什么都不会失败。沿着链接走的智能体什么也找不到，就继续往下做了。

## 我们做了什么

我们把链接换成了纯文本：

```markdown
The retry limit was raised in issue #42 of the task tracker.
```

纯文本适合私有的跟踪系统：系统之外的读者本来就打不开那个问题，读取 bundle 的智能体在跟踪系统里也没有会话。

如果另一个系统有一个在任何地方都能用的地址，替代办法是完整的 URL。带 scheme 的值是绝对 URL (OKF v0.3 §6)，工具会把它当作外部地址，而不会去找文件：

```markdown
The retry limit was raised in [issue 42](https://tracker.example.com/acme/ops/issues/42).
```

把页面从 wiki 或跟踪系统迁入 bundle 时，要找出以 `/` 开头、又没有指向 bundle 中文件的链接。在迁入的页面里搜索 `](/`，就能列出候选项。迁移之后运行官方验证器，不仅要看它的错误，还要读它关于链接目标的警告。

## 代价，以及何时不要这样做

纯文本失去了点击跳转。能打开跟踪系统的读者，现在要按编号去搜索那个问题。

完整 URL 保留了点击跳转，但把主机名带进了 bundle。当 bundle 要公开发布而这个主机是私有的时候，这就成了问题。

如果 bundle 只在渲染它的系统里阅读，这些链接在读它的地方是有效的，那条警告就只是噪声。但 bundle 的定义是分发的单元 (OKF v0.3 §2)，所以要预想到它会在别处被人阅读。

反过来的陷阱也存在。带有 frontmatter 的页面送回 wiki 会出问题；参见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。

## 我们怎么知道

证据等级是 experienced。一个页面里的一个链接，由官方验证器在对我们的 bundle 的一次运行中发现。我们没有测量过，从大型 wiki 迁移而来的 bundle 中这种情况有多常见。
