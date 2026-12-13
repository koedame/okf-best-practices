---
type: Pitfall
title: "正文里写下的版本号会在升级后过时"
description: "我们把一个 bundle 从 OKF v0.2 迁到 v0.3 后，有个页面的正文里仍写着这些文档使用 v0.2。提高 okf_version 时，要在同一次变更里搜索正文中提到版本的地方。"
tags: [versions, prose, upgrades]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /versions/version-mentions-in-prose.md
x-okfbp-source-sha256: "ff8eea3059b75f55cdbc311883c688c92f5cb9a52c5bfa34b7fbb8a8a4b9fc2e"
---

# 正文里写下的版本号会在升级后过时

提高 `okf_version` 只更新了一个键，别处写明版本的句子不会跟着变。要在同一次变更里把它们找出来。

## 经过

我们手工把自己的一个 bundle 从 OKF v0.2 迁到了 v0.3，只用了一个提交。这个提交改了 bundle 根目录的 `okf_version`，还改了同一仓库里两句说这个文件夹是 OKF v0.2 bundle 的话。

第三句话在另一个 bundle 里：那是我们关于同一个项目的笔记，在一个评审该项目所依赖的许可证和条款的页面中。正文里写着：“Documents use OKF (Open Knowledge Format v0.2).”升级提交改不到它，因为它在另一个仓库里。它需要单独修改，否则读者会看到错误的版本。

## 我们的做法

在提高版本的那个提交里，我们还会修改所有写明文档所用 OKF 版本的页面。

提交之前，在 bundle 的 Markdown 里搜索正文中的版本号，把这些页面找出来：

```text
$ grep -rniE 'OKF[^0-9]{0,40}v?0\.[0-9]+' --include='*.md' .
legal/license-review.md:14: Documents use OKF (Open Knowledge Format v0.2).
index.md:2: okf_version: "0.3"
```

第二条匹配就是这个键本身，这在意料之中。其余每条匹配都是一句需要读、通常也需要改的话。

能做到的话，版本只在一个地方写明，其他地方引用它。bundle 根目录的 `index.md` 用 `okf_version` 声明版本 (OKF v0.3 §8.1)。“文档使用 bundle 根目录 index 中声明的 OKF 版本”这样的句子就不会过时。

## 代价与不适用的场景

搜索只要几秒钟。上面的模式不区分大小写，能匹配“OKF v0.2”“OKF 0.2”和“OKF (Open Knowledge Format v0.2)”。只写全称“Open Knowledge Format v0.2”、不带缩写的写法会漏掉；如果你的页面只用全称，再加一个模式。版本号附近没写名称的，例如“the 0.2 rules”，也抓不到。

如果页面从不在正文里写版本，就没什么可找的。正文里的其他版本号，例如某个工具或某个 API 的版本，只要权威的值保存在别处，也会遇到同样的陷阱。

更完整的升级流程见[两次升级里列出的四处不兼容变更，以及一处未列出的](four-breaking-changes-in-two-upgrades.md)和[工具新版本在你的 bundle 上通过检查后再采用](gate-upgrades-on-your-own-bundle.md)。

## 证据

证据等级：亲历 (`experienced`)。这件事发生过一次：一个 bundle 从 v0.2 升级到 v0.3 的时候。

我们也试着做了统计。我们在能读到的所有仓库 (约 40 个) 的完整历史里，搜索改动过某个 index 中 `okf_version` 的提交。只有一个，就是上面那次升级；其他 bundle 都是在 v0.3 下创建的。升级之前，有三句话说这个 bundle 用的是 v0.2。两句在升级的那个仓库里，在升级提交中手工改掉了。一句在另一个 bundle 里，在单独的提交中改掉了。只有一次升级，我们说不出正文被落下的情况有多常见，所以等级仍是 `experienced`。

有一部分是实测的：搜索能找到什么。我们对自己维护的所有 bundle 的正文 (约 3,950 个页面，不含 frontmatter 和代码块) 运行了一次上面的搜索。它在 22 个页面上找到 30 处提及。其中 26 处写的是该 bundle 声明的版本。另外 4 处写的是别的版本：3 处是关于过去、至今仍然成立的陈述，例如早先某项决策考虑的是哪个版本；1 处是另一个工具的版本号。没有一处需要修改。所以，遇到与 `okf_version` 不一致的匹配，要去读那句话，而不是自动改掉它。
