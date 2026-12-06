---
type: Pitfall
title: 自动转成议题的警告，来得不是时候
description: 把 lint 警告转成议题跟踪系统里的议题，会在 bundle 搭到一半、决策还在讨论时提交，同一类警告还会重复提交。工作进行中就暂缓提交，并且每个项目同一时间最多只开一个议题。
tags: [people, warnings, issue-tracker, automation]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/warnings-as-tickets.md
x-okfbp-source-sha256: "86faa178c9e7a2019286c3660e2fe9aae4923639595aa4f29cfc2f00edd8ae3e"
---

# 自动转成议题的警告，来得不是时候

让定时任务把每条 lint 警告都转成议题跟踪系统里的议题，听上去能确保警告得到修复。但我们的任务给还在编写的文档、还在讨论的决策提交了议题，同一类警告还提交了好几次。每个这样的议题，都要有人花时间读完再关掉。

## 经过

bundle 与它描述的对象出现偏差时，我们的可追溯性工具会报告警告，例如镜像副本与来源不再一致，或者测试在指向它的文档写好之后又改了。每当某个项目的 bundle 重建，就有一个任务把发现的警告作为议题，提交到该项目的议题跟踪系统。

有三种情形，谁都不想要议题，任务却照样提交了：

1. **bundle 正在搭建时**。有人正分几步创建文档并加上链接。做到一半时 bundle 里全是警告，而接下来几步就会把它们清掉。
2. **决策正在讨论时**。一个人和一个智能体正在对话里一起修改需求。决策定下来之前，文档本来就有意与代码不同步。
3. **同一类警告，提交了好几次**。同一类警告同时开着好几个议题，描述的都是同一个底层状态。

三种情形下警告都没错，议题却没有用处。警告描述的是文件的状态；议题则是请人去处理。这两件事并不是随时都能画等号。

## 我们的做法

**用一个标志表示“工作进行中”**。项目可以在配置里设置暂缓标志，设置之后就不再提交警告议题。搭建 bundle 的人在链接完成后去掉这个标志。

```yaml
# acme-trace.yaml (project configuration)
hold_warning_issues: true   # remove when the bundle is linked; until then no warning issues are filed
```

**即使没有标志，看到活动迹象也会暂缓**。只要下面任意一条成立，任务在这一轮就跳过该项目，下一轮再试：

```text
skip_this_run(project) if any of:
  a commit touched the bundle on the main branch in the last 30 minutes
  the working copy has uncommitted changes in the bundle
  the project has an issue in progress
```

**每个项目只开一个议题，所有类型的警告合在一起，而且不要太频繁**。每个项目最多只有一个开着的警告议题，涵盖所有类型的警告。只有当前没有开着的警告议题、并且距上一个议题至少已过七天，才提交新的。

## 代价与完全不必提交议题的场景

- **警告要等更久**。真实的问题最多可能搁置一周，项目一直活跃的话还会更久。对预示着故障的警告来说，一周太慢，应当把它们改成会失败的检查 (参见[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md))。
- **标志可能忘了去掉**。标志一直留着的项目什么都不会提交。谁设置，谁负责去掉。
- **活动判断规则只是估计**。三十分钟和七天是我们选的值，不是测出来的最优值。

也可以考虑完全不为警告提交议题。如果警告已经展示在大家本来就会看的地方，例如 lint 输出、可追溯性页面、会话结束时，议题只是多出一份副本，还得手动关闭。只有当警告需要指定负责人和截止日期时，才提交议题。参见[先用工具展示问题，再考虑用它拦下工作](visibility-over-enforcement.md)。

## 证据

证据等级：亲历 (`experienced`)。这三种多余的议题我们都实际遇到过，上面的规则就是为此加上的。多余的议题提交了多少个、耗费了多少时间，我们都没有统计。
