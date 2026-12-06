---
type: Practice
title: 写好 description，让 index 能当查找表用
description: 把读者会用来查找的词写进每条 description，这样只读 index 就能回答“有没有讲这件事的页面”，不必逐个打开页面。在我们约 1,000 张参考卡片的库里，每条 description 都写明这张卡片用在什么场合。
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# 写好 description，让 index 能当查找表用

index 的各行里要有人们查找时用的词，index 才能当查找表用。我们写每条 `description` 的标准是：读者扫读 index 时只看这一行，就能判断这个页面能否回答自己的问题。这是我们定下的规则，不是测量得出的结论。

## 背景

我们的 bundle 里最大的一节是参考卡片库，约 1,000 张，每张卡片讲一个可复用的想法。这一节的 index 约有 1,000 行，每张卡片一行。没有人会只看标题、读完 1,000 行去找一张卡片：标题只是想法的名字，而读者是带着问题来的。

## 我们的做法

每张卡片的 description 说明这个想法是什么、用在哪里，用的是适用场景里的说法。index 里的那一行照抄这条 description，[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)对 index 条目也是这样建议的 (OKF v0.3 §8)。

只写出想法名称的 description：

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

能用来查找的 description：

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

现在读者要找“scheduled jobs”或“worker threads”，读一遍 index 或在 index 文件里搜索，就能找到对应的行，不必打开任何一张卡片。

我们的写法规则：

- 一到两句话。第一句说明页面主张什么或包含什么；有必要时，第二句写明适用于哪里。
- index 里的这一行与 frontmatter 的 `description` 用同一段文字。同一句话放在两处，就不会出现不一致。

规范把 `description` 定为一句话 (OKF v0.3 §4.1)。一句话说不清页面是什么、适用于哪里时，我们允许写第二句。想严格保持一句话，也可以像上面的示例那样用分号连接。

## 有帮助的地方与没有帮助的地方

这条规则帮助人看清 bundle 里有什么，但不会让智能体回答得更好。在我们的测试中，答案能通过搜索某个特征词找到的问题，有没有 OKF 结构，结果都一样；参见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。能当查找表读的 index，价值在于人或智能体能一次看清整个集合，发现里面有什么，包括原本不知道该去搜的东西。

## 代价与不适用的场景

description 会变长，index 也随之变长。1,000 行的 index 即使每一行都有用，也还是很长；参见 [index 的长度会超出计划](indexes-grow.md)和[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。要写出能预判读者用词的 description，必须先读过页面，代价与[读完再写描述](../frontmatter/write-descriptions-by-reading.md)相同。

如果读者总是拿着唯一的名字来查 (例如错误码或函数名)，直接搜索就能找到页面，description 只需要帮读者确认找对了。

## 证据

证据等级：推论 (`reasoned`)。我们在把卡片迁入 OKF 时定下这条规则，因为能浏览的 index 是我们采用这种格式的原因之一。我们没有统计读者有多少次通过 index 找到卡片，也没有拿这些 description 与更短的写法作比较。如果你要试，请统计查找失败的情况：正确的页面明明存在，读者却没能从 index 找到它。
