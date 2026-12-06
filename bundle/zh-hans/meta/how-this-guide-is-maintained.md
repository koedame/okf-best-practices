---
type: Policy
title: 以英文为原文，译文落后时会注明，与规范冲突时以规范为准
description: 这份非官方指南是用英文编写的 OKF v0.3 bundle，另有日语、简体中文、西班牙语和韩语译文。每份译文都记录所依据的英文版本，英文更新后会在页面上注明。文字采用 CC BY 4.0 许可，代码采用 Apache-2.0 许可，不接受议题和拉取请求。
tags: [meta, translation, license]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/how-this-guide-is-maintained.md
x-okfbp-source-sha256: "56c336b79de2ca1cccb3b5787977b2da350cbc4df27b96e5d07a58494c92cde7"
---

# 以英文为原文，译文落后时会注明，与规范冲突时以规范为准

本指南先用英文写成，再译成四种语言。英文页面在翻译之后改过的话，译文页面会告诉你。本指南是非官方的：与 OKF 规范不一致时，以规范为准。

## 这是一份非官方指南

本指南与 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)的维护者没有任何关联，也不代表他们发言。页面提到规范的要求时会注明章节，你可以对照原文核实。页面与规范不一致时，错的是页面。

每个页面都在 `x-okfbp-okf-version` 中记录所依据的 OKF 版本。本版的页面依据的是 OKF v0.3。

## 英文是原文

所有页面都先用英文写成，现有以下译文：

- 日语
- 简体中文
- 西班牙语
- 韩语

译文和英文页面的主张相同、强度相同，[证据等级](evidence-levels.md)也相同。键、类型名、文件路径和代码在所有语言中都保持英文。翻译规则见[语气与措辞](tone-of-voice.md)。

## 每个译文页面都记录着所依据的英文版本

每个译文页面都保存着翻译时英文页面的哈希。英文页面一有改动，哈希就对不上，译文页面随即显示提示，说明英文版已有更新，并附上英文页面的链接。页面过时了却看起来像最新的，会误导读者；页面坦白自己已经落后，就不会。

![译文页面比较所依据的英文页面哈希与当前哈希，英文版有更新时显示提示。](translation-tracking.svg)

## 本指南自身就是一个 OKF bundle

本指南是一个 OKF v0.3 bundle，放在仓库的 `bundle/` 目录里。每个页面都是带有 `type`、`title` 和 `description` 的概念；每一节都有 `index.md`，列出该节的页面及其 description。这些页面既可以在网站上阅读，也可以在仓库里直接当作文件阅读。

## 许可证

- **文字**：CC BY 4.0。
- **代码**：Apache-2.0。

OKF 规范另有许可证 (Apache-2.0)，见规范所在的仓库。

## 贡献与报告

本指南不接受议题和拉取请求。唯一的例外是安全漏洞：请通过仓库的私密漏洞报告功能提交，不要公开报告。

## 页面如何变化

我们还在继续使用 OKF，用的过程中学到的东西，会写成新页面，或者修订进现有页面。页面的证据有了变化，我们就改写页面，写明新的证据，证据等级也跟着调整。

## 地址

- 仓库：https://github.com/koedame/okf-best-practices
- 网站：https://okf-best-practices.koeda.me
