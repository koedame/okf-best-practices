---
type: Practice
title: "给待解决问题一个临时答案、一个截止日期和一个负责人"
description: "没人能回答的问题，会卡住所有等着它的需求。让问题带上临时答案、截止日期和负责人，过了截止日期就发警告；问题定下之后，在依赖它的页面记录已读之前，也一直发警告。"
tags: [people, open-questions, decisions]
x-okfbp-nav-title: "待解决问题的临时答案"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /people/give-open-questions-a-provisional-answer-and-a-closing-day.md
x-okfbp-source-sha256: "c26a3791c4a3bd0556f982b2edc0a199907fc4d9f8a5413ad683ee4d60e3da7d"
---

# 给待解决问题一个临时答案、一个截止日期和一个负责人

人暂时答不出一个问题时，就写下临时答案、它不再可接受的日期，以及由谁来关闭这个问题。在这期间，依赖该问题的工作可以继续。日期一过，工具会提示。这是我们采用的一种设计，不是我们测量出来的结果。

## 经过

我们的可追溯性工具把待解决问题当作一份单独的页面。任何依赖未决问题的需求都得等着。这个默认做法是对的：基于一个没人意识到是猜测的猜测往下做，会把这个猜测藏起来。

代价是，问题提出时，人不一定已经有答案。可能要先看到原型，要等供应商回复，或者要问一个不在的人。问题一直开着，它下面的一切就一直被挡住，也没人分得清哪个问题还在考虑，哪个已经被遗忘。

## 我们的做法

我们给问题页面加了三个字段和一节。

```yaml
---
type: Question
title: Which storage engine do the workers use
description: The workers need a queue that survives a restart; the choice between two engines is not made.
x-acme-provisional:
  until: 2027-01-15
  owner: human:maintainer
  on-expiry: flag
---

# Which storage engine do the workers use

# Provisional answer

Use the engine already installed on the host. Revisit when the load test is done.
```

规则很简短。

- **临时答案让工作继续。** 只要这一节存在、日期没过，依赖该问题的需求就不再被挡住。
- **`until` 之后的那一天，问题重新挡住工作**，工具为它打印一条警告。不管有多少需求在等它，每个问题只打印一条发现。
- **关闭仍由人来做。** `on-expiry: flag` 只发警告。`on-expiry: adopt` 允许负责人把临时答案变成决定，而且只限负责人是人的问题。这一步是有人特意运行的命令。lint 和 status 命令从不写入页面。
- **工具不会自行决定。** 智能体不能让问题停在“看上去已有决定、实际没有人做过决定”的状态。

另一半处理问题定下之后的情况。决定本身不起作用，要等它涉及的页面对照它读过之后才算数。已定的问题用链接指向这些页面。它指向的页面一旦没有“作者读过这项决定”的记录，或者决定后来有了变化，工具就发警告。记录已读只需一条命令，警告随之消失。

```text
warn  decision-unheard  design/queue.md
      Q-0007 was decided after this page was last confirmed
```

临时答案的键是扩展键 (OKF v0.3 §4.1)，通用工具不会应用这些规则，要由你自己的检查工具来做。

## 代价与不适用的场景

- **每个问题多三个字段**，还多一节，需要有人负责保持它如实。没人读的临时答案，等于把待解决问题藏了起来。
- **临时答案可能是错的。** 按它做下去的工作，可能得撤销。这种情况多常发生，我们没有测量。
- **不必使用**：问题很少，而且几天内就有答案。普通的待解决问题就够了。

## 证据

证据等级：推论 (`reasoned`)。临时答案相关的字段我们做出来不久，所有 bundle 里还没有一份带临时答案的页面，也没见过有人使用 `adopt` 命令。所以我们不能说这个做法会让工作更快，或者减少返工。

我们确实统计了有多少等待可以缓解。在我们的项目 bundle (约 20 个) 里，91 个待解决问题中有 13 个仍未解决，它们卡住了约 620 条需求中的 13 条，约占 2%。在我们现在的 bundle 里，这个做法能消除的阻塞不多。

我们还在一个 bundle 的副本上检查了工具的行为是否与描述一致。一个卡住两条需求的问题，加上临时答案一节后就不再卡住它们，无论有没有写一个还没到的截止日期。截止日期写成已经过去的日子时，两条需求又重新等待，工具为这个问题打印了一条警告，而不是每条需求一条。只有字段、没有这一节时，什么都没有变：答案指的就是这一节。

针对“页面尚未读过决定”的警告运行得稍久一些。我们统计时，在有待解决问题的六个 bundle 里，它都没有发现要报告的内容：每个被已解决问题指向的页面，都已记录读过它。在那之前这些警告保持了多久，我们没有统计。

关于决定怎样在一个人那里排起队，见[人做判断，靠的是决定待解决问题，而不是评审](judgment-entered-through-decisions.md)；关于 OKF 里日期的局限，见[截止日期和里程碑没有对应的字段，所以一个项目把它们记在了笔记里](../limits/deadlines-have-no-field.md)。[智能体没有用猜测填补未知事项，所以要从格式的角度选择记录位置](../agents/where-to-record-unknowns.md)讲的是 bundle 内外哪些位置是 OKF 的读者和验证器看得到的。
