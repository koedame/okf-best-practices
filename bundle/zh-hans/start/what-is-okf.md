---
type: Overview
title: 什么是 OKF？
description: 对 Open Knowledge Format 以及本指南涵盖内容的简短介绍。
tags: [okf, introduction]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/what-is-okf.md
x-okfbp-source-sha256: "a8fd8bf6af834483610e21be557752974e51e3095c503b18fb887133b6d72afe"
---
# 什么是 OKF？

Open Knowledge Format (OKF) 是一种开放格式，用 Markdown 文件组成的目录来分发知识。每个文件以一段描述该页面的 YAML frontmatter 开头，后面是普通的 Markdown 正文。

这样的一组文件称为 bundle。bundle 的根目录有一个 `index.md`，介绍整个集合并链接到其中的页面。由于 bundle 只是普通文件，人们可以用任何编辑器阅读，团队可以把它放进版本控制，工具和 AI 智能体也无需专门的软件就能加载它。

本指南根据实际使用中的尝试，收集编写和维护 OKF bundle 的做法。它本身也是一个 OKF bundle，因此遵循它所描述的做法。

规范由 [open-knowledge-format](https://github.com/open-knowledge-format/open-knowledge-format) 仓库维护。本指南是非官方的，与规范的维护者没有关联。两者不一致时，以规范为准。
