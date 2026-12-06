---
type: Practice
title: 迁移时保留文件名和位置
description: 概念的 ID 就是它的路径，其他文件也已经按路径指向你的页面。迁移时只加 frontmatter 和 index 里的一行，不要移动或重命名文件。
tags: [adoption, migration, paths]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /adopt/keep-paths-stable.md
x-okfbp-source-sha256: "50afd55f06e10c65b4dd9b5c7cf2b248602d9f3a267fb3357149fc3f9aa82491"
---

# 迁移时保留文件名和位置

迁移页面时，只加 frontmatter 和 index 里的一行。不要在同一步里移动或重命名页面。其他文件正是靠路径找到你的页面；而在 OKF 中，概念的 ID 就是它在 bundle 内的路径 ([OKF v0.3 §2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。

## 经过

迁移约 360 个页面之前，我们先查了有哪些东西指向它们。智能体的指令文件、规则文件和脚本都按路径引用文档页面。决策记录以编号命名，约 190 处引用指向这些编号。

迁移很容易让人想顺手整理一番：把页面归入更清晰的层级，去掉编号前缀，统一命名。我们预计每次移动都会弄断一些引用，而漏掉的那一处，要等有人顺着它点过去才会暴露。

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

- **旧名称保留了下来**。OKF 之前的名称保留着原来的前缀和不一致之处。目录层级仍是原有的那一套，而不是你今天会设计的那一套。
- **以后再移动，每个页面的成本更高**。如果之后要移动某个概念，规范要求在旧路径留一个简短的概念，带 `status: deprecated`，并用 `superseded_by` 指向新路径 (OKF v0.3 §5.4)。每移动一个页面，旧路径上就要多一个这样的占位页，而且要一直保留。

只有在引用你的地方很少、能全部找出来，或者本来就要因为别的原因重新组织时，才在迁移期间重新组织。即便如此，也要把它和添加 frontmatter 分成两次变更，让评审者分得清哪些提交移动了文件、哪些提交添加了元数据，并在旧路径上留下已弃用的占位页。`superseded_by` 怎样写工具才能跟随，见 [`superseded_by` 需要 bundle 内的路径](../links/superseded-by-needs-bundle-paths.md)。

## 证据

证据等级：预判 (`anticipated`)。我们没有先移动文件、再统计弄断了多少引用，而是避开了这件事。约 190 处引用编号决策记录这个数字，来自一次搜索。“概念的 ID 就是它的路径”这条规则见规范 (OKF v0.3 §2)，移动概念时留下已弃用占位页的规则也见规范 (OKF v0.3 §5.4)。
