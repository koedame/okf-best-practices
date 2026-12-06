---
type: Policy
title: 英文是来源，译文落后时会标明，出现任何分歧都以规范为准
description: 这份非官方指南是一个用英文编写的 OKF v0.3 bundle，并被翻译成日语、简体中文、西班牙语和韩语。每份译文都记录它所依据的英文版本，并在英文较新时予以说明；文字采用 CC BY 4.0，代码采用 Apache-2.0，不接受议题和拉取请求。
tags: [meta, translation, license]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/how-this-guide-is-maintained.md
x-okfbp-source-sha256: "56c336b79de2ca1cccb3b5787977b2da350cbc4df27b96e5d07a58494c92cde7"
---

# 英文是来源，译文落后时会标明，出现任何分歧都以规范为准

本指南先用英文写成，再翻译成四种语言。当英文页面在翻译之后发生了变化，译文页面会告诉你。本指南是非官方的：它与 OKF 规范不一致的地方，规范是对的。

## 这是一份非官方指南

本指南与 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)的维护者没有任何关联，也不代表他们发言。当某个页面说明规范要求什么时，它会标注章节，你可以对照原文核实这一主张。如果页面与规范不一致，规范是对的，页面是错的。

每个页面都在 `x-okfbp-okf-version` 中记录它所依据的 OKF 版本。本版的页面依据的是 OKF v0.3。

## 英文是来源

每个页面都先用英文写成。译文有：

- 日语
- 简体中文
- 西班牙语
- 韩语

译文与英文页面以同样的强度承载同样的主张，并带有相同的 [evidence level](evidence-levels.md)。键、类型名、文件路径和代码在每种语言里都保持英文。译文的规则见[语气与措辞](tone-of-voice.md)。

## 译文页面知道自己来自哪个英文版本

每个译文页面都保存着翻译时那个英文页面的哈希。英文页面一变，它的哈希就不再匹配，译文页面就会显示一条提示，说明英文版本较新，并附上指向它的链接。看起来是最新的过时页面会误导读者，而承认自己年代的页面不会。

![译文页面把自己所依据的英文哈希与当前的哈希做比较，在英文版较新时给出提示。](translation-tracking.svg)

## 本指南自身就是一个 OKF bundle

本指南是一个 OKF v0.3 bundle，放在仓库的 `bundle/` 目录里。每个页面是一个带有 `type`、`title` 和 `description` 的概念，每一节都有一个 `index.md`，列出该节的页面及其 description。你既可以在网站上读这些页面，也可以在仓库里把它们当作文件来读。

## 许可证

- **文字**：CC BY 4.0。
- **代码**：Apache-2.0。

OKF 规范有它自己的许可证，Apache-2.0，在它自己的仓库里。

## 贡献与报告

我们不接受议题和拉取请求。唯一的例外是安全漏洞：请通过仓库的私密漏洞报告渠道报告，不要公开报告。

## 页面如何变化

我们继续使用 OKF，并把从这种使用中学到的东西，作为新页面或修订加进来。当某个页面的证据发生变化时，页面会被改写来报告它，它的 evidence level 也随之改变。

## 在哪里找到它

- 仓库：https://github.com/koedame/okf-best-practices
- 网站：https://okf-best-practices.koeda.me
