---
type: Concept
title: 搜索已经够用、页面很少或没人读 index 时，你可能不需要 OKF
description: OKF 带来的是有类型、有 index 的文档形态。如果搜索已经能找到读者需要的内容，或者页面很少，或者人和智能体都不读 index，那么代价照付，却得不到这份回报。
tags: [adoption, alternatives, costs]
x-okfbp-nav-title: "何时不必用 OKF"
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/when-not-to-use-okf.md
x-okfbp-source-sha256: "415ce60d8dee79399b4f364cb6e231c00b2df234699c898be010c14f0fb96c63"
---

# 搜索已经够用、页面很少或没人读 index 时，你可能不需要 OKF

OKF 让文档有了类型和 index，代价是每个页面在 index 中占一行，还要有一个检查工具，再做一次迁移。如果你的场景里没有任何东西用得上这种形态，代价照样要付，回报却没有。

本页的证据等级是推论 (`reasoned`)。依据有两个：一是我们使用 OKF 时得到的回报和付出的代价 (由其他页面记录，各页分别标明证据等级)，二是 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)。你的情况可能在某些方面和我们不同，结论也可能随之不同。

## 搜索已经能找到答案

在我们的测试中，LLM 智能体分别依据普通文档和 OKF 形态的文档回答 24 个问题，结果相差无几：两种条件下都答对了 24 题中的 23 题，OKF 形态用的词元还略多一些。这些问题每个只问一个事实，用一个有辨识度的词 grep 就能找到。见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。

由此可以推出：如果读者问的大多是 grep、站内搜索或基于嵌入的检索已经能回答的问题，那么加上类型和 index 也不会让回答更正确。检索和 OKF 作用于不同的层，可以同时使用。这项比较我们只测量过很窄的一部分，即 index 与关键词检索的对比，没有测量基于嵌入的检索。见 [OKF 与 RAG](../compare/okf-and-rag.md)。

## 你的页面很少

在我们这里，OKF 见效的地方是 index：每个页面一行，附带描述，不用打开页面就能读。页面越多，回报越大。只有十来个页面时，README 里的一个列表就能起到同样的作用，而固定成本不会随页面变少而减少：每个页面都要有 frontmatter，团队要就 type 词表达成一致，还要一直运行检查工具。见[收益与代价](benefits-and-costs.md)。

后来，我们在 12 个小型 bundle 上看到了这一点。它们分别属于不同的项目，单独维护，每个有 4 到 11 份文档。在这 12 个 bundle 里，工具的自动更新各占提交的 89% 到 96%。其中 6 个 bundle，单是工具的配置文件就约有 86 行，相当于 bundle 全部文档行数总和的 12% 到 50%。在另外 6 个 bundle 里，我们的工具生成的追溯报告约是所描述文档的 4 到 7 倍大。这些代价都没有随页面数减少而缩小。见[更新日志里的噪声](../index-and-log/log-noise.md)。

## 我们的检查不会告诉你何时不需要 bundle

我们的另一个项目 bundle 与本页说的情况非常吻合：18 份笔记、一份决策记录和一份安全记录，文档之间没有追溯链接，也没有测试设计。文档没有和代码关联，所以工具里负责跟踪代码和测试的那部分无从下手。这个项目自己的领域知识约有 430 条，仍以自己的格式留在仓库里，放在 bundle 之外。这个 bundle 成了放笔记的地方。

工具给这个 bundle 出的健康报告是：没有任何建议，结构看起来可以持续下去。我们的检查工具没有报告错误；它唯一的警告是有 40 个测试文件没有关联任何测试设计。这些检查没有一个是为了说“你不需要这个”而设计的，也没有一个这样说过。一个 bundle 值不值得保留，要由人根据它的用途来判断。

## 没人读 index

如果没人打开 index，智能体也是靠搜索或固定的列表找文件，而不是先读 index，那么主要的回报就没有了。可是每添加一个页面，index 照样会变长。见 [index 会增长](../index-and-log/indexes-grow.md)。

## OKF 不合适的其他情况

- **工具按固定格式读取的文件**。复制进提示词的模板、脚本每次运行都会重写的报告、固定的基准测试文本，加上 frontmatter 后含义就变了。这些文件应留在 OKF 之外。没有 `type` 的文件会被跳过，不影响符合性 (OKF v0.3 §3.2)。见[决定哪些留在外面](../adopt/decide-what-stays-outside.md)和[排除要有理由](../adopt/exclusions-need-reasons.md)。
- **要原样发布到别处的页面**。frontmatter 在 wiki 中会显示成散乱的几行，还会占用大小上限。见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。
- **智能体每次调用都会加载的文本**。index 放在这里，每次调用都要占用上下文。见[始终加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。
- **你的问题是页面过时**。规范提供了 `stale_after`，即内容必须重新检查的绝对时间 (OKF v0.3 §5.5)，但规范的键中没有一个用来保存内容哈希。我们的过时检测靠的是 git 历史，而不是 OKF。见[从历史中检测过时](../staleness/staleness-from-history.md)和[低精确率意味着不要阻断](../staleness/low-precision-means-no-blocking.md)。
- **你需要有类型的关系**。链接没有类型 (OKF v0.3 §2)，有类型的关系曾经考虑过，后来推迟了 (OKF v0.3 §12.2)。如果你的文档依赖“派生自”“验证了”这类关系，就要用扩展键自己实现。见[仅靠 YAML 做不到的事](../limits/what-yaml-alone-cannot-do.md)。
- **你承受不起格式变更**。1.0 之前，次版本可能包含不兼容变更 (OKF v0.3 §12)，而规范没有说明 1.0 什么时候发布。见[两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。

## 也可以只用一部分

不必全用或全不用。没有 `type` 的文件会被跳过 (OKF v0.3 §3.2)，所以可以只转换一个目录，其余保持原样。见[混合 bundle 也符合规范](../adopt/mixed-bundles-are-valid.md)。

在已经采用的 bundle 里，也不是每个页面都要写全每个字段。我们给每个页面都加上来源哈希时，抽样的 40 条警告中只有 4 条指向真正已经出错的页面，精确率为 10%。于是我们把这项检查收窄到少数必须与某个来源同步的页面。见[把检查的范围收窄](../checks/scope-checks-narrowly.md)和[在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md)。

## 证据

证据等级：推论 (`reasoned`)。每一种情况都来自我们使用 OKF 时的回报和代价，或者来自规范文本 (注明了章节)。我们没有在页面很少的文档集上试过 OKF，也没有在从不读 index 的团队中试过。我们统计过的是一项代价：迁移时，原本没有 frontmatter 的页面通常增加 5 行，已有 frontmatter 的页面增加 3 行，另外各在 index 里增加一行；还有约 340 个由工具按固定格式读写的 Markdown 文件，必须通过一张 7 个条目的表排除在外。对只有十几个页面的文档集来说，这些按页面计的代价也一样；检查工具本身的规模，我们没有和它执行的其他检查分开统计。上面各种情况仍然属于推论 (`reasoned`)。第一节依据的测量是一次 24 个问题的运行，详见该节链接的页面。

对于小型集合，我们现在有的是观察，而不是测试。我们在某一个时间点统计了 12 个项目 bundle (每个 4 到 11 份文档)：配置的行数、工具自动更新所占的提交比例，以及生成的报告的大小。对另一个 20 份文档的 bundle，我们读了工具的健康报告和检查工具的输出。我们没有把这些 bundle 与同一项目不用 OKF 的情况做比较，也没有记录表明是否有人读过它们的 index，所以本页仍定为推论 (`reasoned`)。
