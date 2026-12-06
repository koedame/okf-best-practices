---
type: Practice
title: 迁移时保留文件名和位置
description: 概念的 ID 就是它的路径，而其他文件已经按路径指向你的页面。迁移时只添加 frontmatter 和一行 index，不要移动或重命名文件。
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 迁移时保留文件名和位置

迁移一个页面时，添加 frontmatter 和 index 中的一行即可。不要在同一步里移动它或给它重命名。其他文件正是靠路径找到你的页面，而在 OKF 中，概念的 ID 就是它在 bundle 内的路径 ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。

## 发生了什么

在迁移约 360 个页面之前，我们看了有哪些东西指向它们。我们的智能体指令文件、规则文件和脚本，都按路径引用文档页面。决策记录以编号命名，这个编号是约 190 处引用的目标。

迁移是个很容易让人想顺手整理的时机：把页面归入更清晰的层级，去掉编号前缀，统一名称。我们预计每一次移动都会破坏某些引用，而漏掉的那一处，要等到有人顺着它走才会暴露。

## 我们做了什么

我们让每个文件留在原处，沿用旧名称。迁移一个页面，只改变它开头的几行，再加上它所在 bundle 的 index 里的一行：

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

正文没有改变。每一条现有的链接、脚本路径和被引用的编号，都继续有效。

## 代价，以及何时不要这样做

- **旧名称保留下来**。早于 OKF 的名称保留着它们的前缀和不一致之处。目录层级仍是你原有的那一套，不是你今天会设计的那一套。
- **以后再移动，每个页面的成本更高**。如果你之后移动某个概念，规范要求你在旧路径留下一个简短的概念，带 `status: deprecated`，并用 `superseded_by` 指向新路径 (OKF v0.3 §5.4)。每移动一个页面，就要在旧路径留下一个这样的占位页，并且无限期保留。

只有在引用你的地方很少、你能找到所有这些引用时，或者你本来就要因为别的原因重新组织时，才在迁移期间重新组织。那时把它作为与 frontmatter 分开的单独一次变更来做，这样评审者能看出哪些提交移动了文件，哪些提交添加了元数据，并在旧路径上留下已弃用的占位页。怎样写 `superseded_by` 才能让工具跟随它，见 [`superseded_by` 需要 bundle 内的路径](../links/superseded-by-needs-bundle-paths.md)。

## 我们怎么知道

`anticipated`。我们没有移动文件再去数破坏了多少，而是避开了这件事。约 190 处引用编号决策记录的数字，来自一次搜索。概念的 ID 就是它的路径这条规则在规范中 (OKF v0.3 §2)，移动概念时留下已弃用占位页的规则也在规范中 (OKF v0.3 §5.4)。
