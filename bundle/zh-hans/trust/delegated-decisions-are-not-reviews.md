---
type: Practice
title: 智能体代人作出的决定，要与人的决定和评审分开记录
description: 人把决定交给智能体时，在单独的字段里存下谁交的、谁决定的、什么时候决定的。没有指名某个人的智能体决定，一律拒绝，也绝不算作评审。在我们 bundle 的 58 个决定中，22 个是交给别人决定的，每一个都写明了交出决定的人。
tags: [trust, decisions, agents, review]
x-okfbp-nav-title: "委托的决定不是评审"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/delegated-decisions-are-not-reviews.md
x-okfbp-source-sha256: "3eb6a18f8c2a521a8b1b9694ccfac1932290ace29e5caede58c579c5720d94e1"
---

# 智能体代人作出的决定，要与人的决定和评审分开记录

有时负责人说“你来定”，智能体就把一个待解决问题定下来。这个决定既不是负责人自己的决定，也不是任何人的评审。给它单独一份记录，写明谁交的、谁决定的、什么时候决定的。没有人交出决定，这个决定就不记录。

## 经过

我们的 bundle 把待解决问题存成页面。早期，一个问题靠有人手工把 `status` 设为 stable 来变成已决定。没有任何记录说明是谁决定的、什么时候决定的，也看不出是不是某个人请智能体去做的。读者分不清哪个问题是负责人自己回答的，哪个是智能体替他回答的。

为此我们加了一条命令。它接收问题、决定、决定的执行者，以及在执行者不是人时，把决定交给它的那个人。结果是问题上的一个扩展键：

```yaml
x-acme-decided:
  by: "acme-agent/model-x"      # the one who decided
  at: "<date-time of the decision>"
  delegated-by: "human:alex"    # the person who left it to them
```

人自己作决定时，写 `by: "human:alex"`，不写 `delegated-by`。命令拒绝没有 `delegated-by` 的智能体决定，也拒绝不是 `human:` 执行者、或者 id 为空的 `delegated-by`。第二项检查是命令上线当天加的：当时一次调用写了 `delegated-by: "human:"`，没有 id，却被接受并写入了。

## 我们的做法

**三种记录，放在三个地方。**

- 人自己的决定：`decided`，其中 `by: "human:…"`。
- 代人作出的决定：`decided`，其中 `by` 写智能体，`delegated-by` 写那个人。
- 人的评审：`verified` 列表，只有 `human:` 执行者才能写。

工具把第二种与另外两种分开计数。委托的决定绝不会让页面向 human-reviewed 靠近。对于问题以外的页面，同样的思路用一个单独的键表示。页面一改写，这个键就被去掉，人自己的评审会取代它。

**智能体的阅读是另一种记录。** 智能体把文档相互对照着读，并提交发现时，这些发现进入评审记录。该记录不能带 `verified` 事件，命令也拒绝 `--by human:`。报告在自己的正文里写明，这是智能体读的。

## 代价，以及什么时候不要这样做

- **命令多一个参数，要多看一个地方。** 问负责人“我可以决定这件事吗？”的人，现在必须写下是谁答应的。
- **人的名字只是一个声明。** 命令检查的是有没有 `human:` 名字，不检查是不是这个人答应的。参见[人工签署只是自行声明，谁输入命令都会被记下](human-claims-are-self-declared.md)。
- **委托的决定不等于评审过的决定。** 问题定下来了，但它所改动的页面并没有经过人工评审。如果发布检查要求需求经过评审，它仍然会被卡住。

如果每个决定都归同一个人，智能体从不替他作决定，你只需要带 `human:` 执行者的 `decided`。

## 我们怎么知道

这是 `experienced`。我们对各项目 bundle 里的决定记录统计了一次，方法是搜索待解决问题的 frontmatter。在 58 个已记录的决定中，36 个是人自己的决定，22 个在 `delegated-by` 里写了人。这 22 个分布在三个 bundle 里：14 个、7 个和 1 个。其中 21 个由智能体在大约一周内作出；另一个记在了一个团队名下。我们没有发现没有 `delegated-by` 的智能体决定。

这个数字不能说明命令拒绝过什么。命令拒绝过多少次，我们没有记录，也没有拿委托决定的质量与负责人自己决定的质量作比较。你的数字可能不同。

另见[人做判断，靠的是决定待解决问题，而不是评审](../people/judgment-entered-through-decisions.md)，了解决定是怎样进入我们的 bundle 的。
