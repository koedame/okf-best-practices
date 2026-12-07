---
type: Concept
title: OKF 带来的是统一的页面形态和好查的 index，而不是更好的检测或回答
description: 文档迁移到 OKF 后，每个页面有了统一的形态，index 也能当作查找表使用。在我们的测试中，过时检测没有改善，大语言模型 (LLM) 的回答准确率也没有提高。代价是每个页面要在 index 中写一行、要维护一个检查工具、要逐页迁移。
tags: [adoption, costs, evidence]
x-okfbp-nav-title: "OKF 的收益与代价"
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /start/benefits-and-costs.md
x-okfbp-source-sha256: "9a81453e206dc7a6f6d3f571705fac50d5908681bce4bac2dacb5f5a32fce4a5"
---

# OKF 带来的是统一的页面形态和好查的 index，而不是更好的检测或回答

OKF 带给我们的，是统一的页面形态，以及一份能说明有哪些内容的 index。过时页面的检测没有变好，大语言模型 (LLM) 智能体的回答也没有变得更正确。代价分摊到每个页面很小，累计起来却不可忽视。

本页的证据等级是亲历 (`experienced`)：下面是一个小团队的经历，涉及约 3,000 个 Markdown 文件，分属多个 [bundle](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)。其中一部分做过测量，给出数字时会一并写明测量对象和规模。你的数字可能不同。

## 经过

我们先测量了一件事：把文档改成 OKF 的形态 (类型、链接和 index 文件)，能不能改善两点，一是发现过时页面，二是让 LLM 智能体答对问题。结果两点都没有改善，于是我们决定不采用。不到一周，我们又推翻了这个决定，理由换成了别的：页面形态统一；有一份 index 列出每个页面及其描述；OKF 以外的工具也能读这些文件。过时页面仍由原有的系统检测，那套系统读的是 git 历史。详细经过见[采用之前先测量](../adopt/measure-before-you-adopt.md)。

## 得到了什么

- **每个页面形态统一**。每个页面都带有 `type`、`title` 和 `description`，缺了哪个，检查工具都能准确指出。见[要求三个键](../frontmatter/require-three-keys.md)。
- **可以查阅的 index**。在一个约有 1,000 张参考卡片的库中，每个 `description` 都写明了这张卡片用在什么场合。读完约 1,000 行的卡片 index，就能找到需要的那一张。见[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)。
- **其他工具也能读的文件**。官方验证器在我们的十几个 bundle 上运行，没有报错。智能体把这些文件当作普通 Markdown 读，不需要特殊的 API。见 [OKF 与 wiki](../compare/okf-and-a-wiki.md)。

## 没有得到什么

- **过时页面的检测**。给约 220 个页面的 frontmatter 加上来源哈希后，找出的候选页面和 git 历史原本就能给出的一样。见[从历史中检测过时](../staleness/staleness-from-history.md)。把页面之间的链接当作依赖后，警告增加到约 14 倍，召回率只提高了 2.6 个百分点，从 54.2% 升到 56.8%。见[链接不是依赖](../links/links-are-not-dependencies.md)。
- **回答准确率**。我们让 LLM 智能体基于三个版本的文档回答同样的 24 个问题：原样的文档、加了来源哈希的文档、OKF 形态的文档。三个版本都答对了 24 题中的 23 题。工具调用分别为 16、20 和 20 次，词元约为 117K、111K 和 122K，OKF 形态用得最多。这只是一次运行，而且每个问题只问一个事实，用一个有辨识度的词 grep 就能找到。见[结构没有提高准确率](../agents/structure-did-not-raise-accuracy.md)和 [OKF 与搜索](../compare/okf-and-search.md)。

## 付出了什么

- **每个页面要在 index 中写一行，而且 index 会越来越长**。我们预计 index 会有 150 到 190 行。实际统计后，其中两个分别约有 220 行和 230 行，卡片 index 约有 1,000 行。见 [index 会增长](../index-and-log/indexes-grow.md)。
- **要维护一个检查工具**。规范不会替你执行你自己定的规则，所以我们写了一个检查工具，在测试中和合并前运行。见[用检查来强制执行，而不是靠文字规定](../checks/enforce-with-checks-not-prose.md)。它运行得很频繁，我们只好把它改快：在约 1,700 个页面上，耗时从 4.0 到 4.9 秒降到 1.4 到 1.9 秒。见[让检查工具变快](../checks/make-the-checker-fast.md)。
- **迁移刻意放慢**。约 360 个页面，从做出决定到迁完用了六天。原因是每个 `description` 都要读完页面才写，而且各批迁移只在有空闲产能时运行：排队等了五天，各批本身则在约 2 小时 20 分钟内全部完成。约 1,000 张参考卡片分八批迁移，每批约 125 张。见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。
- **对其他工具的副作用**。把页面发布到 wiki 时，frontmatter 变成了散乱的几行，还占用了行数上限。见 [frontmatter 会破坏导出](../adopt/frontmatter-breaks-exports.md)。有些文件根本加不了 frontmatter，所以需要一张排除表。见[排除要有理由](../adopt/exclusions-need-reasons.md)。
- **规范仍在变化**。OKF 在最初的两次升级 (v0.1 到 v0.3) 中有四项不兼容变更 (1.0 之前，OKF v0.3 §12 允许次版本包含不兼容变更)。我们只要求三个稳定的键，把受到的影响控制在小范围内。见[两次升级里的四处不兼容变更](../versions/four-breaking-changes-in-two-upgrades.md)。
- **index 放错位置会撑大上下文**。在一次试验中，我们把智能体每次调用都会加载的文件改成 OKF 形态，其中包含一个 index，这部分文本从约 65,000 字节增加到约 90,000 字节。见[始终加载的上下文中的 index](../index-and-log/indexes-in-always-loaded-context.md)。

| | 我们看到的情况 |
|---|---|
| 得到的 | 每个页面形态统一；index 可以当作查找表；外部工具也能读文件 |
| 没有得到的 | 更好的过时页面检测；更高的 LLM 回答准确率；更少的词元 |
| 代价 | 每个页面一行 index；要维护的检查工具；逐页迁移；对导出的副作用；仍在变化的规范 |

## 什么情况下值得

如果你的问题是没人知道有哪些文档，或者智能体需要在打开文件之前先知道目录里有什么，那么在我们的经验里是值得的。如果你的问题是页面过时或回答出错，那么在我们这里，单靠 OKF 两者都没有解决。建立在这种格式之上的工具还能补上什么、它的规则从何而来，见[可追溯性工具用 OKF 做了什么](what-tools-can-do-with-okf.md)。开始之前，请先读[何时不该使用 OKF](when-not-to-use-okf.md)。

## 证据

证据等级：亲历 (`experienced`)。这是一个小团队在一套文档上的经历，按实际经过记录。带数字的部分做过测量：回放约五个月的历史 (约 2,200 次提交) 来检测过时页面；在三个版本的文档上运行一次 24 个问题的测试；统计 index 的行数；测量检查工具每次改动前后的耗时。为了写这份指南，我们又在现在的文件上重新统计了其中一部分：三个 index 分别约 220、230 和 1,000 行；我们的检查工具覆盖的 11 个 bundle 共约 1,700 个概念，官方验证器对每个 bundle 都报告 0 个错误；这些概念全都带有 `type`、`title` 和 `description`，因为我们的检查工具要求这三个键齐全，且报告 0 个问题；迁移时的提交没有重命名任何文件，也没有删除任何一行正文。本页的核心主张，即这种形态和 index 值得付出这些代价，是一个判断，仍然属于亲历 (`experienced`)。这些测量没有在其他团队的文档上重复过。
