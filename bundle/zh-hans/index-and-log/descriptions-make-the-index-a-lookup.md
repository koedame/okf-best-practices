---
type: Practice
title: 写好 description，让 index 能当查找表用
description: 把读者会用来查找的词写进每条 description，这样只读 index 就能回答“有没有讲这件事的页面”，不必逐个打开页面。在我们约 1,000 张参考卡片的库里，每条 description 都写明这张卡片用在什么场合。
tags: [index, description]
x-okfbp-nav-title: "让 index 成为查找表"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /index-and-log/descriptions-make-the-index-a-lookup.md
x-okfbp-source-sha256: "a10d3f1b2f691d5b942c5d3e3ce3adff6a8e66d0417e5540632a1d28c777a102"
---

# 写好 description，让 index 能当查找表用

index 的每一行里要有人们查找时用的词，index 才能当查找表用。我们写每条 `description` 都按这个标准：读者扫 index 时只看这一行，就能判断这个页面能不能回答自己的问题。这是我们定下的规则。我们用大语言模型当读者做测试时，description 并没有带来差别；见下文。

## 背景

我们的 bundle 里最大的一节是参考卡片库，约 1,000 张，每张卡片讲一个可复用的想法。这一节的 index 约有 1,000 行，每张卡片一行。标题只是想法的名字，而读者往往是带着问题来的。读者要是不知道这个想法叫什么，只看标题就找不到它。

## 我们的做法

每张卡片的 description 都说明这个想法是什么、用在哪里，而且用它适用的场景里的说法来写。index 里的那一行照抄这条 description，[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)对 index 条目也是这样建议的 (OKF v0.3 §8)。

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

在我们的卡片 index 里，约 1,000 行全都原样照抄卡片的标题和 description，而且每条 description 都写明了卡片适用于哪里。description 的长度约为标题的六倍 (中位数为 105 个字符，标题为 17 个)。

我们的写法规则：

- 一到两句话。第一句说明页面主张什么或包含什么；有必要时，第二句写明适用于哪里。
- index 里的这一行与 frontmatter 的 `description` 用同一段文字。同一句话放在两处，就不会出现不一致。

规范把 `description` 定为一句话 (OKF v0.3 §4.1)。一句话说不清页面是什么、适用于哪里时，我们允许写第二句。想严格保持一句话，也可以像上面的示例那样用分号连接。

## 什么时候有用，什么时候没用

我们让一个大语言模型 (LLM) 智能体当读者，测试了这种查找。从卡片 index 里每十行取一行 (约 100 行)，再写 15 个问题，每个问题描述某张卡片能解决的问题，但不点出想法的名字。智能体拿到 index 后，要为每个问题答出一张卡片。一种条件下 index 里有标题和 description，另一种条件下只有标题。每种条件各运行 3 次。

| 给智能体的 index | 答对数 |
|---|---|
| 标题和 description | 45 个回答中 45 个 |
| 只有标题 | 45 个回答中 45 个 |

在这次测试里，description 没有带来差别。智能体本来就知道这个领域里各种想法的名字，不靠提示也能从问题想到名字。另外，问题是我们在已知答案的情况下写的，可能因此偏容易。测试结果已经到顶，所以换成不知道这些名字的读者，或者换成 1,000 行的 index，description 有没有帮助，这次测试既不能证明，也不能排除。

这条规则帮助人看清 bundle 里有什么，但不会让智能体回答得更好。在我们的测试中，只要搜一个有区分度的词就能找到答案，那么有没有 OKF 结构，结果都一样；参见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。index 能当查找表读，好处在于人或智能体能一眼看到整个集合，发现里面有什么，包括原本想不到要去搜的东西。

## 代价与不适用的场景

description 会变长，index 也随之变长。1,000 行的 index 即使每一行都有用，也还是很长；参见 [index 的长度会超出计划](indexes-grow.md)和[不要把 index 放进始终加载的上下文](indexes-in-always-loaded-context.md)。要预判读者会用什么词，就得先读过页面才能写 description，代价与[读完再写描述](../frontmatter/write-descriptions-by-reading.md)相同。

如果读者总是拿着唯一的名字来查 (例如错误码或函数名)，直接搜索就能找到页面，description 只需要帮读者确认找对了。我们的测试表明，对于已经知道这个领域里常用名字的读者，无论是人还是智能体，情况也一样。

## 证据

证据等级：推论 (`reasoned`)。我们在把卡片迁入 OKF 时定下这条规则，因为能浏览的 index 是我们采用这种格式的原因之一。

我们测量了两个部分。第一，卡片是否遵守了这条规则：用一个脚本把约 1,000 行 index 逐行与对应卡片的 frontmatter 比对 (全部一致)，并在每条 description 里搜索写明适用场合的词 (99% 含有这类词；其余的我们逐条读过，也都写明了)。第二，就是上面的查找测试：一个大语言模型，约 100 行 index，15 个问题，每种条件运行 3 次，所有答案都按是否与卡片的标识符完全一致来评分。测试没有显示出差别，所以“description 能帮助带着问题来的读者”这一核心主张，在真正要紧的场合仍然没有经过测试。

要想测出差别，读者应当不知道这个领域里的这些名字，index 要用完整的，问题要由没看过答案的人来写。如果你要试，请统计查找失败的情况：正确的页面明明存在，读者却没能从 index 找到它。
