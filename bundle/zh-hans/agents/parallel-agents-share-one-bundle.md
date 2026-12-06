---
type: Pitfall
title: "多个智能体并行使用同一份工作副本时，会争抢同一批指纹"
description: "多个智能体在同一份工作副本里工作时，存放在 frontmatter 里的指纹就成了共享状态，每次并发变更都会重写它。我们不给粗粒度文档加复查指纹，并让检查工具找出重复的文件编号，并行写入者确实造成过这个问题。"
tags: [agents, concurrency, fingerprints]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/parallel-agents-share-one-bundle.md
x-okfbp-source-sha256: "44d380bfed7b62eb9ddd55c7ff5730fd7904fe9f4ce66cc3e1b80719b3518789"
---

# 多个智能体并行使用同一份工作副本时，会争抢同一批指纹

多个写入者共用一份工作副本时，工具每次变更都会写进 frontmatter 的内容，就会成为争抢的对象。并行运行智能体之前，先决定哪些文档要带这样的状态。

## 经过

在我们的环境里，同一份工作副本中同时有多个写入者：处理排队任务的智能体，以及有人参与的交互会话。它们可能同时改动同样的文件和同一个版本控制索引。

我们的可追溯性工具在每个文档的 frontmatter 里存放指纹，记录文档上一次看到的、它所描述的代码是什么样子。代码一变，工具就报告漂移；记录一次复查，指纹就会被重写。

曾经有一个方案，是用粗粒度的架构文档覆盖整个仓库，每个目录一份，每份都带复查指纹。我们预计，这样一来，每次并发变更都会让某份共享文档出现漂移，并行的智能体会各自去重写同一份 frontmatter 里的指纹来消除漂移。因此我们否决了这个方案。

另一个相关的问题则真的发生了。我们的决策记录和设计文档，文件名里都带编号。并行的任务在各自的工作状态里列出目录，来决定下一个编号，结果两个标题不同的任务用了同一个编号。有一段时间，我们有两份决策记录共用一个编号。

## 我们的做法

我们按文档所带共享状态的多少来划分覆盖范围：

```text
src/                      covered by module overviews: one per feature area,
                          drift is informational, no recheck asked
src/billing/              detailed design documents only where change is happening,
                          drift asks for a recheck
```

模块概览仍然描述每个领域，但代码变更不会要求任何人重写它们的指纹。会提出这种要求的详细文档，只放在正在开发的地方，所以在同一个文件上相遇的写入者更少。参见[粗粒度文档只给提示性的漂移通知，不给警告](../staleness/coarse-documents-coarse-alerts.md)和[从变化发生的地方开始](../adopt/start-where-change-happens.md)。

记录下来的指纹取决于文件的确切字节。变更变基到主分支上时，字节可能会变，所以我们的合并步骤会在变基之后再检查一次指纹。

对于编号冲突，只要两个页面的文件名用了同一个编号，检查工具就会失败，并在一行里打印出所有冲突的文件名：

```text
duplicate number 0042: decisions/0042-queue-retries.md, decisions/0042-cache-keys.md
```

把每个文件名都列出来，无论接下来改的是哪个文件，这项检查都会报错。检查在变基之后也会运行，而变基正是两个并行分支第一次相遇的时候。我们的可追溯性工具对自己的 ID 也报告同样的问题，较晚的文档会重新编号。参见[并行写入者会撞号](../links/parallel-writers-collide-on-numbers.md)。

## 代价与不必担心的场景

大部分代码只由粗粒度文档覆盖，所以那里发生漂移时不会当场报告。这是有意的取舍。

撞号后重新编号会改变文件名，所有指向旧文件名的链接都必须在同一次提交里改掉。

如果同一时间只有一个写入者在工作副本里工作，或者每个智能体都有自己的工作副本、变更只在合并时相遇，争抢指纹的问题基本就不存在了。编号冲突则不同：只要两个分支各自决定编号，它就会出现。

## 证据

证据等级：混合。争抢指纹是预判 (`anticipated`)：我们预见到了这个问题，选了能避开它的布局，所以从未测量过它的代价。编号冲突是亲历 (`experienced`)：它真的发生了，是我们在决策记录里发现的。frontmatter 里写的是两者中较弱的等级。
