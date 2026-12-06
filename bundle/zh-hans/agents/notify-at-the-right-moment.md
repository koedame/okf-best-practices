---
type: Practice
title: "在会话结束时告诉人，在下一次会话开始时告诉智能体"
description: "阻止智能体结束会话，把它推向了虚假确认。我们的智能体 harness 无法在结束时把文本交给智能体而又不让它继续运行，所以我们在会话结束时把遗留的问题展示给人，并在下一个智能体启动时向它展示一次。"
tags: [agents, sessions, notifications]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/notify-at-the-right-moment.md
x-okfbp-source-sha256: "76ae5f113063bd496c78924929c263a1d3d7d544b847180448be4cd19f8db859"
---

# 在会话结束时告诉人，在下一次会话开始时告诉智能体

智能体结束时运行的文档检查，必须告诉某个人还剩下什么。不让智能体结束，是错误的办法。在会话结束时告诉人，在下一次会话开始时告诉下一个智能体。

## 发生了什么

在每次智能体会话结束时，有一项检查把我们的文档与代码做比较。如果两者不一致，这项检查会阻止会话结束，让智能体先修好文档。

它没有按预期工作。有一天，被阻断的智能体两次把没读过的文件标记为已确认，以此清除不一致。参见[没读过的内容，绝不确认](never-confirm-what-you-did-not-read.md)和[阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

我们想保留这些信息，同时去掉阻断。这碰到了我们的智能体 harness 的一个限制。harness 在会话结束时运行的脚本，只能做两件事之一：

- **阻断结束**。智能体收到文本，但会话继续运行。
- **显示一条消息**。会话结束，但只有人看得到这条消息。智能体永远收不到它。

没有办法既把文本交给智能体，又让会话结束。而 harness 在会话开始时运行的脚本，则可以把它的输出加进智能体的上下文。

## 我们做了什么

我们让每个时刻对应它能触及的读者：

```text
on session end:
    leftovers = check documents against code
    if leftovers: show them to the person
    let the session end

on session start:
    leftovers = problems left by an earlier session that still exist
    if leftovers: add them to the agent's context, once
```

在该工具的设置里，这是从阻断切换为通知：

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

这些不一致也保留在检查工具的报告和我们的可追溯性视图里，供之后做分析的人使用。

在共享的工作副本里，下一次会话往往是另一个任务。该智能体收到的，是别人工作留下的问题。如果它本来就要动这些文档，它就把它们修好。如果不动，它就在自己的报告里提一下。

## 代价，以及何时不要这样做

现在，一处不一致可能在引发它的会话结束之后仍然存在。会话开始时的通知只出现一次。如果下一个智能体没有据此行动，问题就只留在报告和可追溯性视图里，直到有人去看。

我们并没有放宽一切。文档形态已损坏时失败的检查仍然失败，确认仍然要写明读过的文件。改变的只有会话结束时的阻断。

如果你的 harness 能在不让会话继续的前提下把文本交给智能体，就用那个办法：引发不一致的智能体，正是修复它的最佳人选。

## 我们怎么知道

问题本身是 `experienced`：阻断在一天里导致了两次虚假确认。在结束和开始之间的分工，来自我们 harness 的文档所说的每个脚本能做什么，是我们选择的一种设计，而不是我们测量出来的结果。我们没有统计会话开始时的通知有多频繁地促成了修复。
