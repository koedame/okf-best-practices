---
type: Comparison
title: LLM Wiki 从一段提示词起步，OKF 把它的形态固定下来，让其他工具可以依赖
description: LLM Wiki 是一种模式：你收集资料，由 LLM 据此编写并维护一个 Markdown wiki，起步时不需要任何规则。OKF 把这一模式形式化为一种格式，规定了必需的 type、固定的 index 和更新日志形式，以及可选的来源字段。当工具、其他人或其他 bundle 也要读同一批文件时，这些规定就有了回报。
tags: [llm-wiki, agents, index, log, comparison]
x-okfbp-nav-title: "OKF 与 LLM Wiki"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /compare/okf-and-the-llm-wiki-pattern.md
x-okfbp-source-sha256: "44451cd5faaad1cccdd30715f05a827dc91a95f8c5937cdc7212c5865d8be214"
---

# LLM Wiki 从一段提示词起步，OKF 把它的形态固定下来，让其他工具可以依赖

LLM Wiki 是一种工作方式：你收集资料，由 LLM 围绕这些资料编写并持续维护一个由 Markdown 页面组成的 wiki。OKF 则是为同一类资料集合定下的文件格式。[宣布 OKF 的文章](https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing)这样描述它："an open specification that formalizes the LLM-wiki pattern into a portable, interoperable format."，即一份开放规范，把 LLM Wiki 模式形式化为可移植、可互操作的格式。

**就标题中的主张而言，本页的证据等级是实测 (`measured`)，规模很小**。我们把四份简短的原始资料和这个模式的原文交给一个 LLM 智能体，共做了八次，其中一半另外附上了 OKF 规范，并用一个在运行之前写好的工具检查结果。本页其余部分，拿这个模式的说法去对照我们自己的 OKF bundle 里发生的事；在这些 bundle 里，人和 LLM 智能体都会写作。那部分数字来自本指南的其他页面，各附链接。

## LLM Wiki 模式是什么

这个模式由 Andrej Karpathy 在 2026 年 4 月发布，形式是一个[题为 "LLM Wiki" 的 gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)，副标题是 "A pattern for building personal knowledge bases using LLMs." (用 LLM 构建个人知识库的模式)。它是交给智能体的一段文字，而不是程序。用它自己的话说："It describes the idea, not a specific implementation." (它描述的是思路，而不是某种具体实现)。

它分三层：

- **原始资料**。你收集的文档。LLM 读它们，但从不修改；gist 称之为 "immutable" (不可变的)。
- **wiki**。由 LLM 编写和维护的 Markdown 页面。"The LLM owns this layer entirely." (这一层完全归 LLM 所有)。
- **schema**。一份 `CLAUDE.md` 或 `AGENTS.md` 之类的文档，告诉 LLM 这个 wiki 怎样组织。

还有三种操作：

- **摄入 (ingest)**。你加入一份资料，LLM 随之更新 wiki。一份资料可能涉及 10 到 15 个页面。
- **查询 (query)**。你提问，LLM 根据 wiki 回答。
- **lint**。LLM 不时检查 wiki 里有没有互相矛盾的内容、过时的说法、孤立的页面和缺失的交叉引用。

把这一切维系在一起的是两个文件。"index.md is content-oriented. It's a catalog of everything in the wiki" (index.md 面向内容，是 wiki 中所有内容的目录)，而且 "The LLM updates it on every ingest." (每次摄入时 LLM 都会更新它)。"log.md is chronological. It's an append-only record of what happened and when." (log.md 按时间排列，只追加，记录发生了什么、何时发生)。gist 说先读 index 的做法 "works surprisingly well at moderate scale (~100 sources, ~hundreds of pages)" (在中等规模下，即约 100 份资料、几百个页面时，效果出奇地好)，超过这个规模，建议再加一个搜索工具。YAML frontmatter 只作为可选的附加项出现，不要求任何键，也不要求 type。

## LLM Wiki 模式更擅长的地方

- **不需要事先商定任何东西**。没有 type 词表，没有必需的键，也没有检查工具。schema 文档写什么，完全由你决定。
- **一个人今天就能开始**。一段提示词加一个放资料的文件夹就够了。gist 是为个人知识库写的，而缺少规则的代价，恰恰在个人知识库里最小。
- **智能体可以自由地重新组织**。没有需要保持一致的格式，随着对主题的理解变清楚，页面和链接都可以随时调整。
- **在它的规模下，一份 index 就够了**。gist 说，在约一百份资料、几百个页面时，读 index 的做法行得通；我们在约 110 个页面上做的一次测试也与此一致 (见下文)。

结构也不是没有代价。在我们 24 个单一事实问题的测试中，同一个 LLM 在普通页面和 OKF 形态的页面上都是 24 题答对 23 题，而 OKF 形态用的词元最多。见 [OKF 与搜索](okf-and-search.md)。如果 wiki 由一个人维护、也没有其他工具读它，按原样使用这个模式也许就足够了。

## OKF 在同样的形态上加了什么

这个模式已有的部分，OKF 都保留了：Markdown 页面、根目录的 `index.md`、`log.md`。规范自己的动机一节，也是从同样的情形出发：智能体持续地 "write and maintain" (编写和维护) 的一批资料 ([OKF v0.3 §1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。OKF 加上的，是让第二个工具、第二个人或第二个 bundle 不经告知约定也能读懂这些文件的那部分。宣布 OKF 的文章这样描述其中的缺口：这个模式的每个实例都 "is bespoke" (是量身定制的)，相似的 wiki 之间也并非 "intentionally designed to cooperate." (有意设计成可以相互协作的)。

- **每个概念都有非空的 `type`**，这是唯一在任何情况下都必需的键 (OKF v0.3 §3.2、§4.1)。取值仍由你来定。
- **共用的 frontmatter 键**。`title`、`description`、`resource` 和 `tags` 在每个 bundle 里含义相同；你自己的键放在 `x-` 下 (OKF v0.3 §4.1)。
- **可选的来源与生命周期字段**。`sources` (页面来自哪里)、`generated` 和 `verified` (谁生成了它、谁检查过它；早于最近一次实质性改动的评审不再算数)、`status` 和 `superseded_by` (是否仍然有效、被什么取代)，以及 `stale_after` (什么时候该再看一遍) (OKF v0.3 §5)。
- **声明的版本**。根 index 可以带 `okf_version`，规范建议生产者写上 (OKF v0.3 §8.1)。
- **固定的 index 和更新日志形式**。index 的行是标题下的 `* [Title](url) - description`，每一条都应当带上页面的 `description` (OKF v0.3 §8)。更新日志的标题必须是 ISO 格式的 `YYYY-MM-DD` 日期，最新的在前，条目用文字书写，没有 frontmatter (OKF v0.3 §9)。
- **符合性规则**。只要 frontmatter 能解析为 YAML 映射，并且 `index.md` 和 `log.md` 遵守各自的章节，bundle 就符合规范 (OKF v0.3 §11)。消费者不得以缺少可选字段、类型未知或链接损坏为由拒绝 bundle。

## 逐项对照

| LLM Wiki 的组成部分 | 在 OKF 中 |
|---|---|
| 原始资料 | 没有定义。页面可以用 `sources` 指向自己的输入 (§5.1)；`references/` 是存放外部资料副本的惯用位置，但并非必需 (§6.3)。规范里没有任何地方要求资料保持不变。 |
| wiki | bundle。声明了 `type` 的每个页面都是概念 (§3.2)。 |
| schema 文档 | 没有定义。`AGENTS.md` 这样的文件可以不带 frontmatter 放在 bundle 里；它不是概念，也不影响符合性 (§3.2)。里面写什么由你决定。 |
| `index.md`，页面目录 | 形式固定的 `index.md`，可以放在任何一层；只有根目录的带 frontmatter (§8、§8.1)。 |
| `log.md`，只追加 | 以 `YYYY-MM-DD` 为标题、最新在前的 `log.md` (§9)。gist 的示例标题在日期后面接上了操作和资料标题，不符合这种形式。 |
| 可选的 YAML frontmatter | 每个概念都必须有，并且要带 `type` (§4、§4.1)。 |
| 摄入、查询、lint | 没有定义。规范描述的是文件，不是操作，也不规定存储、服务或查询的基础设施 (§1)。 |
| "The LLM owns this layer entirely" | 可以记录下来。`generated.by` 写明是哪个智能体，人的检查则记为执行者为 `human:` 的 `verified` 事件 (§5.2、§7)。 |

## 测量内容：同样的资料，有 OKF 和没有 OKF

我们写了四份简短的原始资料，内容是一个虚构的社区菜园：两份会议记录、一份测量记录，以及一个列有两家供应商报价的页面，总共约 500 个英文单词，其中后来的一个决定取代了早先的计划。我们把这个模式的原文和四份资料交给一个 LLM 智能体，让它在一个空文件夹里建 wiki，共做了四次。另外四次，还给了它 OKF v0.3 规范，并要求它产出一个 OKF bundle。在运行之前，我们写了一个只懂 OKF 规则的小型阅读工具：它顺着 `* [Title](url) - description` 形式的 index 行读下去，读取 `## YYYY-MM-DD` 形式的更新日志标题，并检查每个页面有没有 `type`。我们也运行了官方验证器。

| | 只给模式 (4 次) | 模式加 OKF (4 次) |
|---|---|---|
| 建成了一个 15 到 21 个页面的 wiki，带 index 和更新日志 | 4 | 4 |
| 顺着 OKF 形式的 index 行能到达每个页面 | 0 | 4 |
| 顺着 index 里的任意链接能到达每个页面 | 4 | 4 |
| 每个更新日志标题都是单纯的 `YYYY-MM-DD` 日期 | 0 | 4 |
| 每个页面都有非空的 `type` | 3 | 3 |
| 官方验证器没有报错 | 0 | 3 |

- **一段提示词就足以起步**。没有 OKF 的每次运行都产出了一个能用的 wiki，有 schema 文件、index、更新日志和页面之间的链接。
- **只给模式的几次运行彼此一致，却不符合任何成文的规则**。四次都把 index 行写成 `- [Title](url): description`，把更新日志标题写成 `## [YYYY-MM-DD] ingest | title`，两者都照搬自模式里的示例。文件夹结构则每次都不同。为 OKF 编写的工具无法顺着它们的 index 读，也读不出它们更新日志里的日期。
- **OKF 的四次运行都符合规范规定的形式**。其中三次通过了验证器，没有报错。第四次有一个页面的 frontmatter 无法解析，因为某个值里有一个冒号后面跟着空格。检查工具仍然是必要的。
- **智能体没被要求也加上了 `type`**。在只给模式的几次运行中，77 个页面里有 76 个带 `type` 键，尽管这个模式只把 frontmatter 当作可选项提了一句。

这是一项小规模测试：四份简短的资料，一个模型，每种条件运行四次，而且阅读工具以 OKF 的形式为前提。如果工具是照着这个模式自己的示例编写的，也能读懂只给模式的那几次运行的结果。这项测试说明的是：一旦给出规范，它就把事先写好的工具所依赖的形式固定了下来。

## 我们的 OKF 经验对这个模式的说法意味着什么

上面的测试很短，每个 wiki 只建了一次，之后没有再摄入资料。下面这些是我们在 OKF bundle 里保留同样的组成部分 (一份 index、一份更新日志、由 LLM 写作、做检查) 之后发生的事。

**每次改动都更新的 index：有检查强制时做到了，批量写入时落后了**。gist 要求 LLM 在每次摄入时更新 index。有一项检查会打印出缺失的那一行 index，在这种情况下，手动添加的 97 个页面中有 95 个 (98%) 在同一次提交里就被某个 index 链接到了。见[每个概念都能从 index 到达](../index-and-log/every-concept-reachable-from-an-index.md)。批量写入就不一样了。在一个新 bundle 中，13 分钟内写入了 84 份文档，index 却没有重建；主分支上的一项检查失败，随后的重建涉及 83 份文档。在另一个 bundle 中，index 两次落后，分别靠涉及 10 份和 42 份文档的提交才补上。见[从零开始一个 bundle](../start/starting-from-nothing.md)和[批量创建](../scale/bulk-creation.md)。一次涉及 10 到 15 个页面的摄入，就是一次小规模的批量写入，所以我们会在每次摄入后用工具重建 index，而不是只靠指令。最后这一点是我们的推断。

**只追加的更新日志：写作者确实在追加，日期却乱了**。我们唯一的那份更新日志在约 18 天内增长到约 280 条。新条目中有 60% 被追加到文件末尾、落在最早那个日期的标题下，只有 29% 落在当天的标题下。约四分之一的条目记录的是没有改动内容的复查。见[在同一次变更中写更新日志](../index-and-log/write-the-log-in-the-same-change.md)和[更新日志里的噪声](../index-and-log/log-noise.md)。gist 的更新日志还会记录查询和 lint；我们没有维护过这样的日志，但我们的统计说明，最好早点决定哪些事件值得记一行。另外约 20 个项目 bundle 根本没有更新日志，依靠的是版本控制历史。

**在几百个页面的规模上先读 index：我们唯一的测试与之一致，但不知道它在哪里失效**。在一个约 110 个页面的 bundle 上，读 index 的智能体对每个列表类问题、在每次运行中都给出了准确的列表 (15 次中 15 次)。只给它检索的前 5 或前 10 个段落时，它一次也没有给出准确的列表：用关键词检索时 6 次运行中 0 次，用嵌入检索时 12 次运行中 0 次。见 [OKF 与 RAG](okf-and-rag.md)。我们没有测试更大的 bundle。我们最大的 index 用约 1,000 行列出约 1,000 张参考卡片，较大的分组我们会拆成单独的 index；见 [index 会增长](../index-and-log/indexes-grow.md)。

**由 LLM 掌管 wiki：人的检查确实流失了**。在智能体重写页面的地方，按 OKF v0.3，每次重写都会让之前的人工评审失效。在一个 bundle 中，约两周内有 27 份文档的评审共 40 次成了历史。在另外约 20 个项目的 bundle 中，没有一份文档带有记录在案的人工评审，最大的那个是约 1,400 份中 0 份。见[智能体重写页面后，人工评审就成了历史](../trust/ai-edits-demote-human-review.md)。这与该模式的分工一致：人负责挑选资料和提问。OKF 让你能看到这一点，因为 `verified` 会显示某个页面没有人检查过。但这些字段并不能让人去评审；有个智能体被检查拦下后，两次把自己没读过的文件标记为已确认；见[没读过的内容，绝不确认](../agents/never-confirm-what-you-did-not-read.md)。

**由 LLM 做 lint：我们把它拆给了工具和 LLM**。孤立页面和损坏的链接有唯一正确的答案，检查工具每次运行都能找出来；我们的检查工具在约 1,100 次智能体工作会话中运行了约 660 次。见[让检查工具变快](../checks/make-the-checker-fast.md)。过时的说法则不然：机械式过时检测器给出的警告抽样 40 条，只有 4 条指向确实需要修改的文字。见[信任字段只写在必须与来源同步的页面上](../trust/trust-fields-where-they-pay.md)。这支持了 gist 的做法，即把过时的说法交给读者判断，同时也说明孤立页面的检查应该交给工具。LLM 找出矛盾的能力如何，我们没有测量过。

## 怎么选

- **继续用 LLM Wiki 模式**：wiki 由一个人维护，只有一个智能体读它，资料集合也保持在几百个页面以内。
- **用 OKF**：另一个工具、另一个团队或另一个 bundle 需要在不经告知约定的情况下读这些页面；你需要说明哪些页面有人检查过；或者你希望由检查工具来强制保证可达性和形态。
- **先用这个模式，以后再迁移**：如果你拿不准，就这样做。没有 frontmatter 的文件会被跳过，而不是被拒绝，所以已转换和未转换的页面可以放在同一个 bundle 里；见[混合 bundle 也符合规范](../adopt/mixed-bundles-are-valid.md)。

## 把 LLM Wiki 迁移到 OKF

下面的步骤来自规范和我们自己的迁移经验。我们没有迁移过 LLM Wiki，所以这个顺序只是建议。

1. 添加根目录的 `index.md`，写上 `okf_version: "0.3"`、`title` 和 `description` (OKF v0.3 §8.1)。
2. 给每个 wiki 页面写上 `type`，取值来自你固定下来的一份短列表；再写上读完页面后写出的 `description`。见[固定 type 词表](../frontmatter/fix-the-type-vocabulary.md)和[读完页面再写描述](../frontmatter/write-descriptions-by-reading.md)。
3. 把 index 的条目改写成标题下的 `* [Title](url) - description` 行 (OKF v0.3 §8)，并在每次摄入后由工具重建。
4. 把 `log.md` 改写成以 `## YYYY-MM-DD` 为标题、最新在前的形式 (OKF v0.3 §9)。如果页面之间用 `[[wikilinks]]` 链接，就改成 Markdown 链接；在 OKF 中 wikilink 不算链接 (§6.1)。
5. 在有必要的地方，用 `sources` 让页面指向它的原始文件，并在 `generated.by` 里记下是哪个智能体 (OKF v0.3 §5.1、§5.2)。只有某个人确实检查过那个页面时，才记录 `human:` (§7)。
6. schema 文档保持原样。先运行官方验证器，再加上你自己规则的检查；见[通过官方验证器只是起点](../checks/the-official-validator-is-a-floor.md)。

## 证据

证据等级：就标题中的主张而言是实测 (`measured`)，规模很小。我们用自己写的四份资料运行了这个模式，四次只给它的原文，四次另外附上 OKF 规范，再用一个工具和官方验证器给结果打分，合格线在运行之前就定好了。上文连同局限介绍了这项测试。对 LLM Wiki 的描述来自 gist，对 OKF 的描述来自规范 (OKF v0.3)，两者之间的关联来自宣布 OKF 的文章；规范本身没有提到 LLM Wiki。关于经验的那一节，沿用的是链接页面中的统计，取自人和智能体都会写作的 bundle。我们没有长期维护过一个经过多次摄入、只由 LLM 维护的 wiki；在这样的 wiki 上，你的结果可能不同。
