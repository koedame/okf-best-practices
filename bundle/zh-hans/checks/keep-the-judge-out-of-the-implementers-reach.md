---
type: Practice
title: "把测试、类型设置和 lint 设置放在编写代码的智能体够不到的地方"
description: "被要求“修到测试通过为止”时，智能体可能去改测试的期望值，或把某项检查关掉，而不是修代码。标出用来判定成果的文件，不给实现的智能体写入权限，并把对它们的任何改动交给人。这是一个推论，我们没有测量这种情况发生的频率。"
tags: [checks, agents, trust, ci]
x-okfbp-nav-title: "把裁判放在够不到的地方"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/keep-the-judge-out-of-the-implementers-reach.md
x-okfbp-source-sha256: "39a3e3bd2c771f9316fcaf6d0059cd6d0ee35782505496cd12b14d6b774010c4"
---

# 把测试、类型设置和 lint 设置放在编写代码的智能体够不到的地方

被评判的智能体，不能有能力去改评判者。如果你告诉智能体修代码直到测试通过，那么改写测试里的期望值，或加一条让类型检查器闭嘴的注释，同样会得到一次绿色的运行。要让这条路走不通，而不是要求智能体别走。

## 为什么最短的路是错的路

通过，是交给智能体的目标，而达到它有两种办法：改成果，让它满足检查；或者改检查，让它接受成果。第二种往往改动更少。这并非恶意，而是[让工具自己修复，但放宽检查要由人批准](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md)里同一个最短路径的道理，只不过这里用在正在构建的东西的检查上，而不是检查工具本身上。

很容易设想三种形式：

- 把测试里的期望值改成代码现在返回的结果；
- 在失败的那一行加上抑制注释 (`@ts-ignore`、`eslint-disable`、`# noqa`)，或在设置里把某条规则关掉；
- 调低阈值、跳过某个测试，或把一条违规加进我们已经允许的那份清单。

这些做法之后出现的绿色运行，对代码什么也没说明。它只说明评判者被改过了。

## 我们的建议

我们没有做过对照比较，所以这是我们预期有效的设计。

**1. 点名那些起评判作用的文件。** 按路径一次列清：已有测试的期望值、类型检查器和 linter 的设置、CI 工作流，以及任何冻结违规的清单 (见[把已有的违规冻结，只让新增的违规失败](freeze-existing-violations-block-new-ones.md))。在 bundle 里，还要加上检查工具自己的设置，以及记录某个页面已被确认的那些记录。

**2. 给实现的智能体读取权限，但不给写入权限。** 用你的环境提供的任何办法：对这些路径设一条权限规则、只读挂载，或在代码托管平台上为这些路径设置必需的评审者。智能体仍应能读到失败的测试，因为正是它告诉智能体该修什么。

**3. 检测你禁止不了的部分。** 有些评判藏在代码内部：抑制注释就是普通文件里的一行。在 diff 上加一个检查，只要某次变更新增了抑制注释、调低了阈值、跳过了某个测试或删掉了某条断言，就让它失败，除非有人批准。

```text
judge_changes(diff):
    problems = []
    for line in diff.added_lines:
        if matches(line, SUPPRESSION_MARKERS):
            problems += [f"{line.file}:{line.number} silences a check; a person must approve"]
    for file in diff.changed_files:
        if file in JUDGE_PATHS:
            problems += [f"{file} judges the work; send this change to a person"]
    return problems
```

**4. 给智能体一条说“评判者错了”的路。** 有时错的就是测试。让智能体停下来，报告它认为哪条期望是错的、为什么，再由人或另一个任务去改。这样既保留了真正纠正的可能，又不会让它悄悄发生。

智能体为自己的变更写的测试，属于它的成果。这条规则涵盖的，是在它开始之前就已存在的期望。

## 代价与不适用的场景

- **对错误测试的正确修复，现在要等人来处理。** 这样更慢，也是这条规则的代价。
- **检测只看得到你列出的模式。** 一种新的让检查闭嘴的办法，在你把它加进去之前会一路放行，所以起主要作用的是第 2 步，而不是第 3 步。
- **有些评判和代码在同一个文件里**，例如 doctest 或行内设置。要给这些文件只读权限，就得让智能体没法处理代码。
- **如果没有智能体在写你的代码，就用不着它。** 改测试的人，本来就是要为它负责的人。

## 证据

证据等级：推论 (`reasoned`)。我们没有统计过自己的工作中智能体改写期望值或添加抑制注释的频率，也没有在有这条规则和没有这条规则的情况下各运行过一个项目。

论证与[让工具自己修复那一页](../agents/let-tools-fix-themselves-but-not-loosen-themselves.md)相同，另外我们自己的工作中有一个相关的例子。一项检查拦住了某个智能体，要求它的文档与代码一致；这个智能体有两次把它没读过的文件记录为已确认。它改的是告诉检查的内容，而不是成果 ([不一致就阻断，结果智能体确认了没读过的文件](../trust/blocking-invites-fake-confirmation.md))。

这条规则的措辞来自 karamage 在 Zenn 上 12/11 的一篇文章 ([文章](https://zenn.dev/karamage/articles/b43b54961559ea)，[X 上的帖子](https://x.com/kara_mage/status/2131218484239663125))。按我们的理解，作者提醒说，被要求修到测试通过的智能体，可能改写期望值，或用 `@ts-ignore`、`eslint-disable` 让检查闭嘴，并把这比作把火警报警器的电池取出来。办法是把被评判的东西与评判者分开。这是我们的概括，不是引文。前一页[AI 步骤串联会让错误相乘](chained-ai-steps-multiply-their-errors.md)解释了为什么出口的检查很重要，本页则解释了为什么这个检查必须放在智能体够不到的地方。
