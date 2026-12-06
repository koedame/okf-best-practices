---
type: Concept
title: 如果搜索已经能回答问题、页面很少，或者没人读 index，你可能不需要 OKF
description: OKF 换来的是带类型、带 index 的形态。如果搜索已经能找到读者需要的内容，页面很少，或者没有人或智能体去读 index，你付出了代价，却得不到这份回报。
tags: [adoption, alternatives, costs]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/when-not-to-use-okf.md
x-okfbp-source-sha256: "e64cdbbe02c38e48477aaa16f01062c957088c58a67ad3c315988e8f8adab872"
---

# 如果搜索已经能回答问题、页面很少，或者没人读 index，你可能不需要 OKF

OKF 为你的文档提供带类型、带 index 的形态，代价是每个页面在 index 中占一行，再加上一个检查工具和一次迁移。如果你的情况中没有任何东西会用到这种形态，代价依然存在，回报却没有。

本页的 evidence level 是 `reasoned`。它的依据，一是我们自己使用 OKF 时得到的回报和付出的代价（其他页面各自带着自己的 evidence level 报告了这些），二是 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)。你的情况可能在某些方面与我们不同，从而改变答案。

## 搜索已经能找到答案

在我们的测试中，LLM 智能体回答 24 个问题，用普通文档和用 OKF 形态的文档效果相差无几：每种条件下都是 24 题中的 23 题，而且 OKF 形态用的词元略多。这些问题每个只要求一个事实，用一个有辨识度的词就能通过 grep 找到。见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。

由此可以推出：如果你的读者问的多半是 grep、站内搜索或基于嵌入的检索已经能回答的问题，那么加上类型和 index 不会让这些回答更正确。检索和 OKF 工作在不同的层，两者可以同时使用。我们没有把它们放在一起测量过。见 [OKF 与 RAG](../compare/okf-and-rag.md)。

## 你的页面很少

index 是 OKF 对我们见效的地方：每个页面一行，附带描述，不必打开任何页面就能读。页面越多，这一点的回报越大。只有十来个页面时，README 里的一个列表就能完成同样的工作，而固定成本不会随页面数量减少：每个页面都有 frontmatter、需要对 type 词表取得一致意见，还要有一个持续运行的检查工具。见[收益与代价](benefits-and-costs.md)。

## 没人读 index

如果没有人打开 index，而你的智能体拿到文件靠的是搜索或固定的列表，而不是先读 index，那么主要的回报就没有了。而 index 仍会随着你添加的每个页面而变长。见 [index 会增长](../index-and-log/indexes-grow.md)。

## OKF 不合适的其他情况

- **工具按固定格式读取的文件。** 复制进提示词的模板、脚本每次运行都会重写的报告，以及固定的基准测试文本，一旦加上 frontmatter，含义就变了。把它们留在外面。没有 `type` 的文件会被跳过，不影响符合性 (OKF v0.3 §3.2)。见[决定哪些留在外面](../adopt/decide-what-stays-outside.md)和[排除要有理由](../adopt/exclusions-need-reasons.md)。
- **原样发送到别处的页面。** frontmatter 在 wiki 中会显示为零散的行，还会计入大小限制。见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。
- **每次智能体调用都会加载的文本。** 放在这个位置的 index，每次调用都要占用上下文。见[每次都会加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。
- **你的问题是页面过时。** 规范提供了 `stale_after`，即内容必须重新检查的绝对时间 (OKF v0.3 §5.5)，但它的键中没有一个保存内容哈希。我们的检测来自 git 历史，而不是来自 OKF。见[从历史中检测过时](../staleness/staleness-from-history.md)和[低精确率意味着不要阻断](../staleness/low-precision-means-no-blocking.md)。
- **你需要带类型的关系。** 链接没有类型 (OKF v0.3 §2)，带类型的关系曾被考虑，后来推迟了 (OKF v0.3 §12.2)。如果你的文档依赖“派生自”或“验证了”这类关系，你要用扩展键自己构建。见[仅靠 YAML 做不到什么](../limits/what-yaml-alone-cannot-do.md)。
- **你无法承受格式变更。** 在 1.0 之前，次版本可能包含不兼容变更 (OKF v0.3 §12)，而规范没有说明 1.0 何时发布。见[两次升级中的四项不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。

## 只用 OKF 的一部分也是一种选择

这并不是全有或全无的选择。因为没有 `type` 的文件会被跳过 (OKF v0.3 §3.2)，你可以只转换一个目录，其余保持原样。见[混合 bundle 是有效的](../adopt/mixed-bundles-are-valid.md)。

在你采用的 bundle 内部，也不是每个字段都属于每个页面。当我们给每个页面都加上来源哈希时，在抽样的 40 条警告中，只有 4 条指向了真正已经出错的页面，精确率为 10%。于是我们把这项检查收窄到少数必须跟随某个来源的页面。见[把检查的范围收窄](../checks/scope-checks-narrowly.md)和[在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md)。

## 我们怎么知道

本页的 evidence level 是 `reasoned`。每一种情况都来自 OKF 在我们使用中带来的回报和代价，或来自规范文本（按章节引用）。我们没有在页面很少的文档集上测试过 OKF，也没有在从不读 index 的团队中测试过。第一节所依据的测量，即一次 24 个问题的运行，见它所链接的那些页面。
