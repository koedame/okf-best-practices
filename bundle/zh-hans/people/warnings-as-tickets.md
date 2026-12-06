---
type: Pitfall
title: 自动提交为议题的警告，到得不是时候
description: 把 lint 警告变成议题跟踪系统里的议题，会在 bundle 建到一半时、在决策还在讨论时提交，同一类警告还会提交好几次。工作进行中就暂缓提交，并且每个项目同一时间最多提交一个议题。
tags: [people, warnings, issue-tracker, automation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/warnings-as-tickets.md
x-okfbp-source-sha256: "86faa178c9e7a2019286c3660e2fe9aae4923639595aa4f29cfc2f00edd8ae3e"
---

# 自动提交为议题的警告，到得不是时候

把每条 lint 警告都变成议题跟踪系统里的一个议题的任务，听起来像是确保警告得到修复的办法。我们的任务却为还在编写的文档、还在讨论的决策提交了议题，同一类警告还提交了好几次。每个这样的议题，都要有人花时间去读、去关闭。

## 发生了什么

当 bundle 与它所描述的内容出现偏差时，我们的可追溯性工具会报告警告：一份镜像副本不再与其来源匹配，一个测试在指向它的文档之后又变了，诸如此类。某个项目的 bundle 被重建时，有一个任务会把它发现的警告，作为议题提交到该项目的议题跟踪系统。

它在三种没人想要议题的情形下提交了：

1. **bundle 正在建设时**。有人正分几步创建文档并把它们链接起来。到一半时，bundle 里满是警告，而接下来的几步会把它们清掉。
2. **决策正在做出时**。一个人和一个智能体正在对话中一起修改需求。在决策确定之前，文档有意与代码不同步。
3. **同一类警告，提交了许多次**。同一类警告有好几个议题同时开着，描述的是同一个底层状态。

三种情形下，警告都是对的。议题却没有用。警告描述的是文件的状态；议题则是请一个人去处理。这两件事并非在每个时刻都是一回事。

## 我们做了什么

**一个表示“工作进行中”的标志**。项目可以在配置里设置一个暂缓标志。设置之后，就不提交警告议题。建设 bundle 的人在链接完成后把它去掉。

```yaml
# acme-trace.yaml (project configuration)
hold_warning_issues: true   # remove when the bundle is linked; until then no warning issues are filed
```

**活动迹象即使没有标志也会暂缓提交**。只要下面任何一条成立，任务就在这一轮跳过这个项目，下一轮再试：

```text
skip_this_run(project) if any of:
  a commit touched the bundle on the main branch in the last 30 minutes
  the working copy has uncommitted changes in the bundle
  the project has an issue in progress
```

**每个项目一个议题，所有类型的警告合在一起，而且不要太频繁**。一个项目最多有一个开着的警告议题，涵盖所有类型的警告。只有在没有开着的警告议题、并且距离上一个已过去至少七天时，才提交新的。

## 代价，以及何时根本不要提交

- **警告等得更久**。一个真实的问题可能搁置至多一周，项目保持活跃时还会更久。对于预示着破损的警告，一周太慢；把它们改成会失败的检查 (参见[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md))。
- **标志可能被忘记**。留着标志的项目什么也不会提交。谁设置它，谁就要负责去掉它。
- **活动规则是猜的**。三十分钟和七天是我们的选择，不是测量出的最优值。

可以考虑根本不为警告提交议题。如果警告展示在人们本来就会看的地方，例如 lint 输出、可追溯性页面、会话结束时，议题就会多出第二份副本，还得手动关闭。只有当警告需要负责人和截止日期时，才提交议题。参见[先用工具展示问题，再考虑用它拦下工作](visibility-over-enforcement.md)。

## 我们怎么知道

`experienced`：这三种不需要的议题，每一种都发生在我们身上，上面的规则就是为应对它们而加的。我们没有统计过提交了多少不需要的议题，也没有统计它们花了多少时间。
