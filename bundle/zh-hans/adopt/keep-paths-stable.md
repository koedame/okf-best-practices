---
type: Practice
title: 迁移时保留文件名和位置
description: 概念的 ID 就是它的路径，其他文件也已经按路径指向你的页面。迁移时只加 frontmatter 和 index 里的一行，不要移动或重命名文件。
tags: [adoption, migration, paths]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "8a9d267aa770c74396b78b1f092aab72952954840ddbc0ce3c4759d27d46edd6"
---

# 迁移时保留文件名和位置

迁移页面时，只加 frontmatter 和 index 里的一行。不要在同一步里移动或重命名页面。其他文件正是靠路径找到你的页面；而在 OKF 中，概念的 ID 就是它在 bundle 内的路径 ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。

## 经过

迁移约 360 个页面之前，我们先查了有哪些东西指向它们。智能体的指令文件、规则文件和脚本都按路径引用文档页面。决策记录以编号命名，共约 190 条，其中约 140 条在自己的文件夹之外被引用过：约 390 个文件中有约 1,200 处提及，很多只写了编号。

迁移很容易让人想顺手整理一番：把页面归入更清晰的层级，去掉编号前缀，统一命名。我们预计每次移动都会弄断一些引用，而漏掉的那一处，要等有人顺着它点过去才会暴露。我们没有移动任何东西。后来我们测量了移动本来要付出的代价，数字见下文。

## 我们的做法

每个文件都留在原处，沿用旧名称。迁移一个页面，只改动它开头的几行，再在所在 bundle 的 index 里加一行：

```diff
+---
+type: Decision
+title: "Decision 0007: Use a queue for outbound mail"
+description: Outbound mail goes through a queue so a slow provider cannot block requests.
+---
+
 # Decision 0007: Use a queue for outbound mail

 ## Status
```

```diff
 * [Decision 0006: Keep sessions server-side](0006-server-side-sessions.md) - ...
+* [Decision 0007: Use a queue for outbound mail](0007-use-a-queue.md) - Outbound mail goes through a queue so a slow provider cannot block requests.
```

正文没有变。现有的每一条链接、每一个脚本路径和每一个被引用的编号都继续有效。

## 代价与不适用的场景

- **旧名称保留了下来**。OKF 之前的名称保留着原来的前缀和不一致之处。目录层级仍是原有的那一套，而不是你今天会设计的那一套。同时引入一项命名约定，例如给概念加 `.okf.md` 后缀 (见 [.okf.md 后缀只在与 frontmatter 一致时才有用](okf-md-suffix.md))，就会重命名每个概念，代价与移动一样大。
- **以后再移动，每个页面的成本更高**。如果之后要移动某个概念，规范要求在旧路径留一个简短的概念，带 `status: deprecated`，并用 `superseded_by` 指向新路径 (OKF v0.3 §5.4)。每移动一个页面，旧路径上就要多一个这样的占位页，而且要一直保留。

只有在引用你的地方很少、能全部找出来，或者本来就要因为别的原因重新组织时，才在迁移期间重新组织。即便如此，也要把它和添加 frontmatter 分成两次变更，让评审者分得清哪些提交移动了文件、哪些提交添加了元数据，并在旧路径上留下已弃用的占位页。`superseded_by` 怎样写工具才能跟随，见 [superseded_by 要写成相对于页面的路径](../links/superseded-by-needs-bundle-paths.md)。

## 证据

证据等级：实测 (`measured`)。迁移时我们没有让引用断掉，所以从没付出过这个代价。后来我们用现在的文件测量了一次：在副本里做，真实仓库中的东西一样也没有移动。

- **有哪些东西指向这些页面**。我们取最先迁移的四个目录里的约 450 个页面，在整个仓库中搜索指向每个页面的引用：路径、文件名或链接。每个页面都至少被引用了一处。引用共约 2,500 处，每页的中位数为 2 处，第 90 百分位为 11 处，被引用最多的页面约 130 处。其中约 2,000 处是写在其他文件 (Markdown、脚本、配置) 里的路径，约 440 处是 index 链接，50 处是页面正文中的相对链接。
- **检查工具能发现什么**。我们的检查工具会核对 index 链接和从 bundle 根目录写起的链接。82.3% 的引用属于其他类型，60% 的页面至少有一处这样的引用。移动页面会弄断这些引用，却不会让任何检查失败。
- **模拟一次整理**。把现有约 220 条决策记录的编号前缀去掉，会弄断约 390 处引用，其中约 170 处我们的检查工具不会报告。
- **迁移实际改动了什么**。在迁移的提交中，重命名了 0 个文件，删除了 0 行正文。

这些数字只来自一个仓库；换到你那里，要看你的工具有多少是按路径引用页面的。引用是按文本统计的，所以其中少数可能只是提到了名称，并不是链接。“概念的 ID 就是它的路径”出自规范 (OKF v0.3 §2)，移动概念时要留下已弃用占位页的规则也出自规范 (OKF v0.3 §5.4)。
