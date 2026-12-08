---
type: Practice
title: 给每份决策记录加一节“没有验证的内容”
description: 决策建立在假设之上，而读者看不出哪些假设检查过。应当逐条列出：写明怎么检查的、结果如何，或者为什么没检查就继续了、发生什么情况时会再去检查；两者都没有的条目，由检查工具拒绝。
tags: [decisions, review, people, checks]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/write-down-what-you-did-not-verify.md
x-okfbp-source-sha256: "a0d180676c60c7897da9ac4c15e02b5fa8612756cd2ba4850466539603e0b100"
---

# 给每份决策记录加一节“没有验证的内容”

每份决策记录都建立在一些假设之上：某项服务的条款允许这种用法，某项成本不会超过上限，某个库的行为与文档一致。读者分不清其中哪些是作者检查过的，哪些只是作者的预期。我们在决策记录模板里加了一节，逐条列出每个假设，每条给出两种回答之一；还加了一个检查工具，拒绝两种回答都没有的条目。

这个做法是我们定下的，并用检查来强制执行。它还很新：第一周有六份记录用上了这一节；其中一份里，有个假设检查后发现不成立，设计随之改了。它能不能让决策变得更好，我们没有测量过。

## 要解决的问题

决策记录通常会写明决定了什么、为什么这样决定，却很少写作者不知道什么。几个月后，等这个决策看起来像是错了，没人说得清某项风险当初是考虑过并接受了，还是根本没注意到。由智能体起草记录时，这个缺口更大：行文流畅，不论有没有检查过，读起来都很笃定。

## 我们的做法

### 一节，两种写法

模板里有一节，标题是“What we did not verify”(没有验证的内容)。每个条目是该决策所依赖的一个关注点，只能用以下两种写法之一：

- **检查过**：怎么检查的，结果如何。
- **没有检查**：为什么没检查就继续了，以及发生什么情况时我们会去检查。

```markdown
## What we did not verify

- Concern: the export service allows one request per second without a paid plan.
  - How we checked: read the service's published rate-limit page.
  - Result: one request per second on the free plan; our nightly job sends one request every five seconds.
- Concern: the nightly export finishes before the morning report runs.
  - Why we went ahead: the export took under ten minutes on today's data, and the report starts six hours later.
  - What would make us check: the export's run time passes one hour, or the report starts failing on missing data.
```

### 容易检查的，先查再写

如果某个假设几分钟就能检查完，作者应当在写记录之前就去检查：读一读条款，算一算乘法，跑一次简短的试验。“没有检查”这种写法，留给检查成本高的假设，而不是留给没人尝试过的假设。

如果检查结果比预期差，作者不独自决定是提高上限、缩小范围，还是放弃计划，而是写下结果，去问这项决策的负责人。

### 检查工具拒绝不完整的条目

我们写的检查工具会读取这一节。条目出现以下情况时，构建失败：

- 两种写法都不是，
- 只写了一种写法的一半 (有方法没结果，有理由没触发条件)，或者
- 还留着模板的占位文本。

```text
decisions/0042-nightly-export.md: "What we did not verify", item 2:
  has "Why we went ahead" but no "What would make us check".
```

### 不改旧记录

这一节出现之前写的决策记录不受检查，模板本身也不受检查。我们没有回头给旧记录补写这一节。事后补写，记下的是我们现在的看法，而不是做决定时所知道的情况。参见[不要对旧内容追溯适用新规则](../checks/dont-apply-new-rules-retroactively.md)。

## 代价与不适用的场景

- **要花时间写**。每个条目两三行，真正费工夫的是想清楚有哪些条目。
- **可能为了凑数而写**。必填的一节里，可能塞满无关紧要的关注点。检查工具只看写法，不看重要性，仍然需要评审者去读。
- **检查工具不要求必须有这一节**。有这一节时它才检查。加上这一节后的第一周，我们写了 8 份决策记录，其中 3 份根本没有这一节。
- **它不能保证记录属实**。“怎么检查的”只是作者的说法。有了这一节，主张摆到了明面上，也更容易受到质疑，但这不能证明主张成立。

不涉及任何风险决定的记录，例如命名约定，可以不写这一节。凡是依赖外部事实的决策都应当写：价格、上限、许可证、某项服务的行为。

## 相关的做法

后来的决策取代这一份时，请保留这份记录并加上标记，让当时有效的假设仍然可读：参见[决策被取代时，保留旧记录并标记](supersede-dont-delete.md)。决策记录和其他页面一样，也是一个概念，规范没有固定它的 `type` (OKF v0.3 §4.1)；这一节是正文里的约定，规范中没有对应的字段。

## 证据

证据等级：亲历 (`experienced`)，来自一周的使用。这一周里，六份决策记录带有这一节，共 20 个条目：9 个写作检查过，11 个写作没有检查。其中一份记录假设某个分支可以推送到共享仓库，提出方案约两小时后做了检查，结果不成立，设计在动手实现之前就改了。11 个“没有检查”的触发条件目前都还没有出现，所以我们说不出它们能不能发现问题。我们把一份记录复制几份，分别改成上面列出的每一种不完整写法，再运行检查工具：它全部拒绝，两种完整写法都接受。它只检查写法：结果写着“尚未”的条目也能通过。你的数字可能不同。
