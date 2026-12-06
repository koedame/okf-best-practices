---
type: Practice
title: 给每份决策记录加一节“没有验证的内容”
description: 决策建立在假设之上，而读者看不出哪些假设检查过。逐条列出，写明是怎么检查的和结果，或者为什么没检查就继续了、什么情况会让你再去看；两者都没有的条目，让检查工具拒绝。
tags: [decisions, review, people, checks]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "19c536b31af2e3750098e3a78264267f866782a4b01f5102755f8bedb2504822"
---

# 给每份决策记录加一节“没有验证的内容”

每份决策记录都建立在假设之上：某项服务的条款允许这种用法，某项成本不超过上限，某个库的行为与它的文档一致。读者分不出这些假设中哪些是作者检查过的，哪些只是作者的期望。我们在决策记录模板里加了一节，逐条列出每个假设，并给出两种回答之一，还加了一个检查工具，拒绝两种回答都没有的条目。

这是我们决定采用、并用检查来强制执行的做法。我们没有测量过它是否改变了决策。

## 它要解决的问题

决策记录通常会说明决定了什么、为什么。它很少说明作者不知道什么。几个月之后，当这个决策看起来错了，没人说得清某项风险是被考虑过并接受了，还是从来没被看到。当智能体起草记录时，这个缺口更大：流畅的文字，不论是否检查过什么，读起来都显得有把握。

## 我们做了什么

### 一节，两种允许的写法

模板里有一节，标题是“What we did not verify”(没有验证的内容)。每个条目是这项决策所依赖的一个关注点，用两种写法之一来写：

- **检查过**：是怎么检查的，以及结果。
- **没有检查**：为什么没有检查就继续了，以及什么事件会让我们去检查。

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### 写之前，先检查开销小的

如果一个假设几分钟就能检查，作者在写记录之前就去检查：读条款，做乘法，跑一次简短的试验。“没有检查”这种写法，是留给检查开销大的假设的，不是留给没人试过的假设的。

当检查的结果比期望的更糟时，作者不独自决定是提高上限、缩小范围，还是放弃这个计划。他们写下结果，去问这项决策的负责人。

### 检查工具拒绝不完整的条目

我们写的检查工具会读这一节，并在条目出现下列情况时让构建失败：

- 两种写法都不是，
- 只有一种写法的一半 (有方法没有结果，有理由没有触发条件)，或者
- 仍然含有模板的占位文本。

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### 不动旧记录

在这一节出现之前写的决策记录不受约束，模板本身也不受约束。我们没有回头给旧记录补上这一节。事后补写，记录的会是我们现在的看法，而不是做决定时我们所知道的。参见[不要对旧内容追溯适用新规则](../checks/dont-apply-new-rules-retroactively.md)。

## 代价，以及何时不要这样做

- **写作时间**。每个条目两三行，真正的工作是想出有哪些条目。
- **凑数的压力**。必填的一节可能被琐碎的关注点填满。检查工具看的是写法，不是重要性；仍然需要评审者去读。
- **它不会让一份记录变成真的**。“怎么检查的”是作者的说法。它让主张变得可见，更容易被质疑；它不证明这些主张。

对于不决定任何有风险事项的记录，例如命名约定，可以跳过。凡是决策依赖外部事实的地方都要用它：价格、上限、许可证、某项服务的行为。

## 相关的做法

当后来的决策取代这一份时，请保留这份记录并加上标记，让当时有效的假设仍然可读：参见[决策被取代时，保留旧记录并标记](supersede-dont-delete.md)。决策记录和其他概念一样，也是一个概念，规范并不固定它的 `type` (OKF v0.3 §4.1)；这一节是正文里的约定，规范里没有对应的字段。

## 我们怎么知道

`reasoned`。模板中的这一节和检查工具正用于新的决策记录。我们没有统计过这一节里的条目后来有多少次被证明很重要。
