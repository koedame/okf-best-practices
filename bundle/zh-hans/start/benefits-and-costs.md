---
type: Concept
title: OKF 带给我们统一的形态和可读的 index，而不是更好的检测或回答
description: 把文档迁移到 OKF，让每个页面有了统一的形态，也让 index 可以当作查找表使用。在我们的测试中，它没有改善过时检测，也没有提高大语言模型（LLM）的回答准确率；它的代价是每个页面一行 index、一个检查工具，以及逐页迁移。
tags: [adoption, costs, evidence]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/benefits-and-costs.md
x-okfbp-source-sha256: "f6ccd38f5aa7d949225438b68c01cc913b9383d9ffa909aad9e88c56fa655c09"
---

# OKF 带给我们统一的形态和可读的 index，而不是更好的检测或回答

OKF 带给我们的，是统一的页面形态，以及一份能说明现有内容的 index。我们没有得到的，是对过时页面更好的检测，也没有让大语言模型（LLM）智能体给出更正确的回答。每个页面的代价很小，累计起来却是实实在在的。

本页的 evidence level 是 `experienced`：一个小团队在跨多个 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) 的约 3,000 个 Markdown 文件上经历了这些事。其中一部分做过测量，这些数字会同时给出统计的对象和规模。你的数字可能不同。

## 发生了什么

我们先测量了一件事：迁移到 OKF 的形态（类型、链接和 index 文件）后，能否改善两方面，一是发现过时页面，二是让 LLM 智能体给出正确回答。两方面都没有改善，我们决定不采用。一周之内，我们出于另一个原因推翻了这个决定：统一的形态、列出每个页面及其描述的 index，以及 OKF 之外的工具也能读取的文件。过时页面的检测仍然交给我们原有的系统，它读取 git 历史。这一经过见[采用之前先测量](../adopt/measure-before-you-adopt.md)。

## 我们得到了什么

- **每个页面有统一的形态。** 每个页面都带有 `type`、`title` 和 `description`，检查工具能准确指出缺了什么。见[要求三个键](../frontmatter/require-three-keys.md)。
- **可以查阅的 index。** 对于一个约有 1,000 张参考卡片的库，每个 `description` 都写明这张卡片适用于什么。读完约 1,000 行的卡片 index，就足以找到想要的那一张。见[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)。
- **其他工具能读取的文件。** 官方验证器在我们十几个 bundle 上运行，没有报告错误。智能体把这些文件当作普通 Markdown 读取，不需要任何特殊 API。见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

## 我们没有得到什么

- **过时页面的检测。** 给约 220 个页面的 frontmatter 加上来源哈希，得到的候选页面与 git 历史本来就给出的相同。见[从历史中检测过时](../staleness/staleness-from-history.md)。把页面之间的链接当作依赖，警告增加到约 14 倍，召回率提高 2.6 个百分点，从 54.2% 升到 56.8%。见[链接不是依赖](../links/links-are-not-dependencies.md)。
- **回答准确率。** 我们让一个 LLM 智能体就三个版本的文档回答 24 个问题：原样的文档、加了来源哈希的文档，以及 OKF 形态的文档。三个版本都得到 24 题中的 23 题正确。工具调用分别为 16、20 和 20 次，词元约为 117K、111K 和 122K，所以 OKF 形态用得最多。这只是一次运行，而且每个问题只要求一个事实，用一个有辨识度的词就能通过 grep 找到。见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。

## 它的代价

- **每个页面一行 index，而且 index 会增长。** 我们预测 index 会有 150 到 190 行。实际数过之后，其中两个约有 220 行和 230 行，卡片 index 约有 1,000 行。见 [index 会增长](../index-and-log/indexes-grow.md)。
- **一个检查工具。** 规范不会强制执行你自己的规则，所以我们写了一个检查工具，在测试中以及合并之前运行。见[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。它运行得很频繁，我们不得不让它更快：在约 1,700 个页面上，从 4.0 到 4.9 秒降到 1.4 到 1.9 秒。见[让检查工具变快](../checks/make-the-checker-fast.md)。
- **有意放慢的迁移。** 约 360 个页面用了六天，因为每个 `description` 都是读完页面之后才写的。约 1,000 张参考卡片分八批迁移，每批约 125 张。见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。
- **对其他工具的副作用。** 把页面发送到 wiki 时，frontmatter 以零散的行出现，还计入了行数限制。见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。有些文件根本无法加上 frontmatter，需要一张排除表。见[排除要有理由](../adopt/exclusions-need-reasons.md)。
- **仍在变化的规范。** OKF 在最初的两次升级（v0.1 到 v0.3）中有四项不兼容变更（1.0 之前，OKF v0.3 §12 允许次版本包含不兼容变更）。我们只要求三个稳定的键，以此限制受到的影响。见[两次升级中的四项不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。
- **index 放错位置时的上下文规模。** 在一次试验中，我们把智能体每次调用都会加载的文件改成 OKF 形态，其中包含一个 index，这部分文本从约 65,000 字节增加到约 90,000 字节。见[每次都会加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。

| | 我们看到的情况 |
|---|---|
| 得到 | 每个页面有统一的形态；index 可以当作查找表；外部工具能读取文件 |
| 没有得到 | 更好的过时页面检测；更高的 LLM 回答准确率；更少的词元 |
| 代价 | 每个页面一行 index；需要维护的检查工具；逐页迁移；对导出的副作用；仍在变化的规范 |

## 这笔交易何时划算

如果你的问题是没人知道有哪些文档，或者智能体需要在打开文件之前先看到目录里有什么，那么这笔交易对我们是划算的。如果你的问题是页面过时或回答错误，就我们的情况而言，单靠 OKF 两者都没有解决。开始之前，请阅读[何时不该使用 OKF](when-not-to-use-okf.md)。

## 我们怎么知道

整页的 evidence level 是 `experienced`：一个小团队、一套文档，按事情发生的经过记录。带数字的部分做过测量：对约五个月历史（约 2,200 次提交）的回放，用来检测过时页面；一次针对三个版本文档的 24 个问题的运行；index 的行数；以及每次改动前后检查工具的耗时。我们没有在其他团队的文档上重复过这些测量。
