---
type: Pitfall
title: 只在别的系统里有效的链接，在 bundle 里指向外面
description: 为 wiki 或议题跟踪器写的链接，例如 /issues/42，在 OKF 中会从 bundle 根目录开始解析，指向一个不存在的文件。这类引用要写成纯文本，或写成带 scheme 的完整 URL。
tags: [links, paths, migration]
x-okfbp-nav-title: "只在别处有效的链接"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /links/links-that-only-work-elsewhere.md
x-okfbp-source-sha256: "4177def53849362fc2314a3694e731d332ea5d7152037bc72fe958bb5972304a"
---

# 只在别的系统里有效的链接，在 bundle 里指向外面

有些链接能用，是因为某个 Web 应用替它做了解析，例如议题跟踪器里的 `/issues/42`。放进 bundle 后，含义就变了：在 OKF 中，开头的 `/` 表示 bundle 根目录，这样的链接指向的是一个不存在的文件。

## 经过

我们有个操作指南页面引用了任务跟踪系统里的一个问题，用的是那个系统自带 wiki 能识别的链接写法：

```markdown
The retry limit was raised in [#42](/issues/42).
```

在跟踪系统里，`/issues/42` 会打开那个问题。在 bundle 里，[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)规定以 `/` 开头的值从 bundle 根目录开始解析 (OKF v0.3 §6)。bundle 里没有 `issues/42`，所以官方验证器发出警告，说链接目标不在 bundle 中。

在我们所有 bundle 约 2,000 个 Markdown 文件中，这只是一个页面里的一条警告，很容易被忽略，原因有两个：

- 写链接的人觉得没问题，因为他上次在跟踪系统里看到时，链接还能正常打开。
- 失效的链接不算错误。消费者必须接受失效的链接 (OKF v0.3 §6.1、§11)，所以什么都不会报错。智能体顺着链接找不到东西，就接着往下做了。

## 我们的做法

我们把链接改成了纯文本：

```markdown
The retry limit was raised in issue #42 of the task tracker.
```

私有的跟踪系统适合用纯文本：系统外的读者本来就打不开那个问题，读取 bundle 的智能体也没有跟踪系统的登录会话。

如果另一个系统有一个在哪里都能打开的地址，也可以改用完整的 URL。带 scheme 的值是绝对 URL (OKF v0.3 §6)，工具会把它当作外部地址，不会去找文件：

```markdown
The retry limit was raised in [issue 42](https://tracker.example.com/acme/ops/issues/42).
```

从 wiki 或跟踪系统把页面迁入 bundle 时，要找出以 `/` 开头、又不指向 bundle 内文件的链接。在迁入的页面里搜索 `](/`，就能列出候选。在我们的 bundle 里，这样搜出了四行，只有一行是真正的链接；另外三行是行内代码里的示例，验证器会跳过它们。所以把搜索结果当作一份要逐条阅读的短名单，迁移之后再运行官方验证器，不能只看错误，也要读关于链接目标的警告。

## 代价与不适用的场景

纯文本没法点击跳转。能打开跟踪系统的读者，得按编号自己去搜那个问题。

完整 URL 保留了点击跳转，但会把主机名带进 bundle。如果 bundle 要公开发布，而这个主机是私有的，就会出问题。

如果 bundle 只在渲染它的那个系统里阅读，这些链接在那里都能用，那条警告就只是噪声。但按定义，bundle 是分发的单元 (OKF v0.3 §2)，所以要料到有人会在别处读它。

反方向也有陷阱：带 frontmatter 的页面导回 wiki 时会出问题，见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。

## 证据

证据等级：实测 (`measured`)，测量对象是一组 bundle。我们在修复之前那一版的仓库上重新运行了官方 v0.3 验证器：在约 2,000 个 Markdown 文件中，只有一条警告说链接目标在 bundle 之外，就是这个链接引起的。修复之后一条也没有。接着，我们在一个 bundle 的副本上把本页的三种写法逐一加进去：`/issues/42` 链接引来一条警告，纯文本和完整 URL 都没有引来警告。在同样这些文件里对 `](/` 做文本搜索，找到四个候选行，其中一个是真的。这些检查的结果是确定的，各运行了一次。从大型 wiki 迁移过来的 bundle 里这种情况有多常见，我们没有测量过。
