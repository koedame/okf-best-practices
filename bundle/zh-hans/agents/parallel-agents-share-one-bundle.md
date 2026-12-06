---
type: Pitfall
title: "同一份工作副本里的并行智能体会争抢同一批指纹"
description: "当多个智能体在同一个检出里工作时，存放在 frontmatter 里的指纹就成了共享状态，每次并发的变更都会重写它。我们让粗粒度文档不带复查指纹，并让检查工具抓出重复的文件编号，这是并行写入者确实造成过的问题。"
tags: [agents, concurrency, fingerprints]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/parallel-agents-share-one-bundle.md
x-okfbp-source-sha256: "44d380bfed7b62eb9ddd55c7ff5730fd7904fe9f4ce66cc3e1b80719b3518789"
---

# 同一份工作副本里的并行智能体会争抢同一批指纹

当多个写入者共享同一份工作副本时，工具在每次变更中写进 frontmatter 的任何内容，都会变成争抢的对象。在并行运行智能体之前，先决定哪些文档携带这样的状态。

## 发生了什么

我们的环境里，同一个检出中同时有多个写入者：处理排队任务的智能体，以及一个有人参与的交互会话。它们可能在同一时间改动同样的文件和同一个版本控制索引。

我们的可追溯性工具在每个文档的 frontmatter 里存放指纹，记录文档上一次看到的、它所描述的代码是什么样子。代码变化时，该工具报告漂移，记录一次复查就会重写指纹。

有一个方案是，用粗粒度的架构文档覆盖整个仓库，每个目录一份，每份带复查指纹。我们预计，每次并发的变更都会在某份共享文档上引发漂移，并行的智能体会各自试图重写同一份 frontmatter 指纹来清除它。我们因此否决了这个方案。

另一个相关的问题确实发生了。我们的决策记录和设计文档，文件名里带有编号。并行的任务通过列出自己工作状态中的目录来选取下一个编号，所以两个标题不同的任务取了同一个编号。有一次，我们的两份决策记录共用一个编号。

## 我们做了什么

我们按每份文档所携带的共享状态多少来划分覆盖范围：

```text
src/                      covered by module overviews: one per feature area,
                          drift is informational, no recheck asked
src/billing/              detailed design documents only where change is happening,
                          drift asks for a recheck
```

模块概览仍然描述每个领域，但代码的变更不会要求任何人重写它们的指纹。会提出这种要求的详细文档，只存在于工作正在进行的地方，所以在同一个文件上相遇的写入者更少。参见[粗粒度文档只给提示性的漂移通知，不给警告](../staleness/coarse-documents-coarse-alerts.md)和[从变化发生的地方开始](../adopt/start-where-change-happens.md)。

已记录的指纹取决于文件的确切字节。变更变基到主分支上时，字节可能会移位，所以我们的合并步骤在变基之后会重新检查指纹。

对于编号冲突，检查工具在两个页面的文件名里共用一个编号时失败，并把所有冲突的名称打印在一行里：

```text
duplicate number 0042: decisions/0042-queue-retries.md, decisions/0042-cache-keys.md
```

列出每个名称，意味着无论接下来哪个文件发生变化，这项检查都会触发。它也在变基之后运行，这正是两个并行分支第一次相遇的时候。我们的可追溯性工具对自己的 ID 报告同样的问题，较晚的文档会被重新编号。参见[并行写入者会撞号](../links/parallel-writers-collide-on-numbers.md)。

## 代价，以及何时不必担心

大部分代码只被粗粒度的文档覆盖，所以那里的漂移在发生的当下不会被报告。这是一项有意的取舍。

重新编号会改变文件名，而任何指向旧名称的链接，都必须在同一次提交里改过来。

如果一个检出里同一时间只有一个写入者，或者每个智能体都在自己的工作副本里工作、变更只在合并时相遇，指纹争抢的问题大多会消失。编号冲突则不会：只要两个分支各自独立地选取编号，它就会出现。

## 我们怎么知道

这个页面混合了两个层级。指纹争抢是 `anticipated`：我们预见到了它，并选择了一种避开它的布局，所以从未测量过它的代价。编号冲突是 `experienced`：它确实发生了，是我们在决策记录里发现的。frontmatter 里写的是两者中较弱的那一个。
