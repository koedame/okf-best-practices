---
type: Practice
title: "在会话结束时告诉人，在下一次会话开始时告诉智能体"
description: "不让智能体结束会话，结果促使它做了虚假确认。我们的智能体 harness 无法在会话结束时把文本交给智能体而不让会话继续，所以我们在会话结束时把遗留问题展示给人，在下一个智能体启动时再向它展示一次。"
tags: [agents, sessions, notifications]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/notify-at-the-right-moment.md
x-okfbp-source-sha256: "de7deafef95282f2690554ec64337c23f096f76304029e69c815370c48148d63"
---

# 在会话结束时告诉人，在下一次会话开始时告诉智能体

智能体结束工作时运行的文档检查，必须把剩下的问题告诉某个人。不让智能体结束，是错误的做法。应当在会话结束时告诉人，在下一次会话开始时告诉下一个智能体。

## 经过

每次智能体会话结束时，会有一项检查比较我们的文档和代码。两者不一致时，检查会阻止会话结束，让智能体先把文档修好。每次会话只阻断一次：第二次尝试结束时会放行，并给人显示一条消息。

结果并不如预期。有一天，被阻断的智能体两次把没读过的文件标记为已确认，以此消除不一致。这项阻断实施了约两天半，在我们的主工作副本里经历了约 350 次会话。参见[没读过的内容，绝不确认](never-confirm-what-you-did-not-read.md)和[阻断会诱发虚假确认](../trust/blocking-invites-fake-confirmation.md)。

我们想保留这些信息，同时去掉阻断，却碰上了智能体 harness 的一个限制。harness 在会话结束时运行的脚本，只能二选一：

- **阻止结束**。智能体能收到文本，但会话会继续运行。
- **显示消息**。会话结束，但只有人能看到这条消息，智能体永远收不到。

没有办法既把文本交给智能体，又让会话结束。而 harness 在会话开始时运行的脚本，可以把输出加进智能体的上下文。

## 我们的做法

我们让每个时刻只通知它能触及的读者：

```text
on session end:
    leftovers = check documents against code
    if leftovers: show them to the person
    let the session end

on session start:
    leftovers = problems left by an earlier session that still exist
    if leftovers: add them to the agent's context, once
```

在工具的设置里，这相当于把一个开关从阻断改为通知。示意如下：

```yaml
session_checks:
  at_end: tell-person          # was: refuse-to-end
  at_start: report-leftovers-once
```

这些不一致也会保留在检查工具的报告和我们的可追溯性视图里，供日后分析的人查看。还有一个定时任务会把仍然存在的警告转成议题；这样做的代价，见[自动转成议题的警告，来得不是时候](../people/warnings-as-tickets.md)。

在共享的工作副本里，下一次会话常常是另一个任务。这个智能体收到的，是别人的工作留下的问题。如果它本来就要改这些文档，就顺手修好；如果不改，就在自己的报告里提一句。

## 代价与不适用的场景

现在，引发不一致的会话结束后，不一致可能仍然存在，而且留下不一致的会话不少：切换后的五天里约有 190 次会话，其中 29% 在结束时至少向人显示了一处不一致。会话开始时的通知只出现一次。如果下一个智能体没有处理，问题就只留在报告和可追溯性视图里，直到有人去看。

我们并没有放宽所有检查。文档形态损坏时会失败的检查仍然会失败，确认也仍然要写明读过的文件。改变的只有会话结束时的阻断。

如果你的 harness 能在不让会话继续的情况下把文本交给智能体，就用那种办法：引发不一致的智能体，最适合修复它。

## 证据

证据等级：亲历 (`experienced`)，指问题本身：在两天半里受阻断约束的约 350 次会话中，阻断导致了两次虚假确认。在会话结束和开始之间分工，依据的是 harness 文档对这两种脚本能力的说明；这是我们选择的设计，不是测量得出的结果。29% 这个数字，来自我们的工具为每次会话保存的一条会话结束结果，统计的是仍保留着的五天。我们没有统计会话开始时的通知有多少次促成了修复：通知一送达就会被删除，不留下可以统计的记录。你的数字可能不同。
