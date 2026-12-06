---
type: Pitfall
title: "正文里写下的版本号会在升级后过时"
description: "我们把一个 bundle 从 OKF v0.2 迁到 v0.3 时，有一个页面的正文里仍然写着这些文档使用 v0.2。在提高 okf_version 的同一次变更里，搜索正文中提到版本的地方。"
tags: [versions, prose, upgrades]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "a411500e5fba9ac5214b08f38e98dd2e1ae2e9e7d25be75faa9cdf5f351ef569"
---

# 正文里写下的版本号会在升级后过时

提高 `okf_version` 只会更新一个键。别处写明版本的句子不会随之更新。要在同一次变更里把它们找出来。

## 发生了什么

我们把自己的一个 bundle 从 OKF v0.2 迁到了 v0.3。维护它的工具，在同一步里也跳过了许多个次版本。frontmatter 和 bundle 根目录的 `okf_version` 都由这次升级更新了。

bundle 里有一个页面，是对项目所依赖的许可证和条款的评审，它在正文里写着：“Documents use OKF (Open Knowledge Format v0.2).”升级没有触及它。它需要单独编辑，否则该页面的读者会被告知错误的版本。

## 我们做了什么

在提高版本的那次提交里，我们还要修改每一个声明文档所用 OKF 版本的页面。

要找到它们，在提交之前，在 bundle 的 Markdown 里搜索正文中的版本：

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

第二条匹配是这个键本身，这是预期之中的。其余每一条匹配，都是一个需要阅读、通常也需要修改的句子。

在可能的情况下，只在一个地方写明版本，其他地方指向它。bundle 根目录的 `index.md` 用 `okf_version` 声明版本 (OKF v0.3 §8.1)。像“文档使用 bundle 根目录 index 中声明的 OKF 版本”这样的句子，就不会过时。

## 代价，以及何时不适用

搜索只需要几秒钟。上面的模式能匹配“OKF v0.2”“OKF 0.2”和“OKF (Open Knowledge Format v0.2)”，忽略大小写。它会漏掉不带缩写、只写成“Open Knowledge Format v0.2”的写法；如果你的页面只使用全称，就再加第二个模式。它也抓不到附近没有名称的版本说法，例如“the 0.2 rules”。

如果你的页面从不在正文里写明版本，就没有什么可找的。同样的陷阱适用于正文里的任何版本号，例如某个工具的版本或某个 API 的版本，只要有别的东西持有权威的取值。

关于更完整的升级流程，参见[两次升级里的四处不兼容变更](four-breaking-changes-in-two-upgrades.md)和[只有在新版本通过你自己的 bundle 时才采用新工具版本](gate-upgrades-on-your-own-bundle.md)。

## 我们怎么知道

这是 `experienced`。它发生过一次，在一个 bundle 上，发生在一次 v0.2 到 v0.3 的升级期间。
