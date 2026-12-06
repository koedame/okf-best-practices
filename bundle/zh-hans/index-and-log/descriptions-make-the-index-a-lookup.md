---
type: Practice
title: 编写 description，让 index 成为查找表
description: 把读者会查找的词写进每条 description，这样读一个 index 就能回答“有没有关于这个的页面”，不必打开页面。在我们约 1,000 张参考卡片的库里，每条 description 都写明这张卡片用在哪里。
tags: [index, description]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "526c818cae91c4b3791fca9fd9088a719ee9dfd491bd8f6e92a4346ca887647f"
---

# 编写 description，让 index 成为查找表

只有当 index 的各行包含人们查找时用的词，它才是一张查找表。我们这样写每条 `description`：读者扫过 index，只看这一行，就能判断这个页面是否回答了自己的问题。这是我们定下的规则，不是测量出来的结论。

## 背景

我们 bundle 里最大的一节是一个约 1,000 张参考卡片的库，每张卡片描述一个可复用的想法。它的 index 有约 1,000 行，每张卡片一行。没有人会只凭标题读完 1,000 行去找一张卡片，因为标题只给出想法的名字，而读者是带着问题来的。

## 我们怎么做

每张卡片的 description 说明这个想法是什么、用在哪里，用的是它适用场景里的词。index 中的那一行重复这条 description，这也是[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)对 index 条目的建议（OKF v0.3 §8）。

只给出想法名称的 description：

```markdown
* [Retry with jitter](retry-with-jitter.md) - A pattern for retries.
* [Circuit breaker](circuit-breaker.md) - A resilience pattern.
```

能回答查找的 description：

```markdown
* [Retry with jitter](retry-with-jitter.md) - Spread retries with a random delay; use for HTTP clients, queue consumers and scheduled jobs that fail together.
* [Circuit breaker](circuit-breaker.md) - Stop calling a failing dependency for a cool-down period; use when timeouts pile up and exhaust worker threads.
```

读者要找“scheduled jobs”或“worker threads”，现在通过阅读或在 index 文件里搜索就能找到对应的行，不必打开任何一张卡片。

我们的写作规则是：

- 一到两句话。第一句说明页面声称或包含什么。第二句（如有必要）写明它适用于哪里。
- index 中的这一行与 frontmatter 的 `description` 使用同一段文字。一句话，两个位置，不会出现偏差。

规范把 `description` 描述为一句话（OKF v0.3 §4.1）。当一句话无法同时说清页面是什么和适用于哪里时，我们允许写第二句。如果想严格保持一句话，用分号也能起到同样作用，如上面的示例所示。

## 它在哪里有用，在哪里没用

它解决的是看清有什么的问题，并不会让智能体回答得更好。在我们的测试中，答案可以通过搜索某个特征词找到的问题，无论有没有 OKF 结构，结果都一样；参见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。能当作查找表来读的 index，价值在于人或智能体可以一次看清整个集合，注意到其中有什么，包括他们原本不知道要去搜的东西。

## 代价，以及何时不要这样做

description 会变长，index 也随之变长。1,000 行的 index 即使每一行都有用，也很长；参见 [index 会长得超出预期](indexes-grow.md)和[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。要写出预判读者用词的 description，必须读过页面，这与[通过阅读来写 description](../frontmatter/write-descriptions-by-reading.md)的成本相同。

如果你的读者总是带着唯一的名字来（例如错误码或函数名），直接搜索就能找到页面，description 只需要确认匹配。

## 我们怎么知道的

证据等级是 reasoned。我们在把卡片迁入 OKF 时定下这条规则，因为可浏览的 index 是我们采用这种格式的原因之一。我们没有测量读者有多少次通过 index 找到卡片，也没有拿这些 description 与更短的 description 作比较。如果你要试，请测量查找失败的情况：正确的页面存在，而读者没能从 index 找到它的问题。
