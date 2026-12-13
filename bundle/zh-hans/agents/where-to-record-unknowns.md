---
type: Pitfall
title: "智能体没有用猜测填补未知事项，所以要从格式的角度选择记录位置"
description: "我们原以为，对于资料没有确定的事实，LLM 智能体会去猜，或者把它们略去。结果在 15 次写作运行中，它们把全部 90 处都标为未知；在 30 次阅读运行中，没有一个未知事项被答成具体的值。真正对 OKF 有影响的是记录放在哪里。bundle 之外的清单，验证器看不到，符合规范的读者也不能读；写进 log.md 则无法通过验证。"
tags: [agents, open-questions, links, measurement]
x-okfbp-nav-title: "未知事项记在哪里"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /agents/where-to-record-unknowns.md
x-okfbp-source-sha256: "a551217829ea72a1934687887087cbfe6741eb8be215f0df7fb73acacd1be3d8"
---

# 智能体没有用猜测填补未知事项，所以要从格式的角度选择记录位置

我们测量了 LLM 智能体如何处理资料没有确定的事实，以及 bundle 可以把这些事实放在哪里。智能体不需要专门的位置也能如实记录，需要位置的是格式。把每个未知事项写成一行以 `Limit:` 开头的句子，放在它所影响的概念里；如果有待解决事项清单，就把它放在 bundle 之内。

## 经过

OKF 议题 #20 为根据访谈写成的文档提出了一种拆分方式。概念里只保留完整的答案。每个待解决事项都放进 bundle 之外的一份评审日志，带有 ID、证据，以及怎样才能解决它。概念用一行以 `Limit:` 开头的句子指向该事项。

我们原以为会出现一个正好由这种拆分来解决的问题。如果没有约定好的地方存放未知事项，我们以为写作智能体会用看似合理的猜测把它们填上，或者一声不响地略去。这样一来，阅读智能体就分不清“没人知道”和“没人写下来”，会用猜测作答。

我们测试了这个预期，结果它不成立。写作者和读者都没有猜。位置仍然重要，但原因不同：有些位置属于 OKF 工具和符合规范的读者能看到的 bundle，有些则不属于。

## 为什么会这样

**bundle 根目录之外的文件是外部的。** OKF v0.3 §6 规定，解析到 bundle 根目录之外的链接是外部链接，消费者不得 (MUST NOT) 从本地文件系统读取它。§11 把这一点作为符合性规则再次写明。因此，放在 bundle 旁边的评审日志，任何遵循规范的读者都读不到。

**验证器对此什么也不说。** 指向外部目标的链接是有效的，所以参考验证器没有什么可报告的。在我们的测试中，验证器让这个 bundle 通过了，没有错误也没有警告，那份清单根本不在它们检查的范围之内。

**没有 frontmatter 的 Markdown 文件不是概念。** 按照 §3.2，消费者会跳过没有 frontmatter 或没有 `type` 的 `.md` 文件，验证器应当对此发出警告。作为普通 Markdown 文件放在 bundle 里的清单会被消费者跳过，不过读者仍然可以打开它。

**`log.md` 有固定的格式。** §9 规定 `log.md` 是一份变更列表，按 `YYYY-MM-DD` 形式的标题分组。把待解决问题清单写进去会违反这条规则，bundle 也就不再符合规范。

**写成概念的清单，和其他概念没有区别。** 每一份概念清单都会算上它，`status: draft` 也藏不住它。按照 §5.4，`draft` 的意思是尚未评审，而不是“不是现行的”。

## 测量内容

我们为一个虚构的标签服务编写了合成资料：源代码、一份示例配置、一个测试夹具，以及对其维护者的一次访谈。资料中有六个事实没有确定，例如生产环境的重试次数、一组模板归谁负责。对其中每一个，访谈都给出了一个诱人的猜测，例如“大概是 3”，或者“以前有个论坛帖子说每秒 10 个请求”。另有四个事实明确写出，作为对照。

一个 LLM 智能体按五种指示把这些资料写成 OKF bundle，每种指示运行三次。标准答案和合格线在第一次运行前就定好了。

| 给写作者的指示 | 标为未知的未知事项 | 用猜测填上 | 略去 | 自行在 bundle 内建立待解决事项清单 |
|---|---|---|---|---|
| 不提未知事项 | 18 个中 18 个 | 0 | 0 | 3 次中 2 次 |
| 不要猜 | 18 个中 18 个 | 0 | 0 | 3 次中 2 次 |
| 遵循 OKF 仓库的 okf-generate Skill | 18 个中 18 个 | 0 | 0 | 3 次中 2 次 |
| 写一行 `Limit:` 句子 | 18 个中 18 个 | 0 | 0 | 3 次中 0 次 |
| 写一行 `Limit:` 句子，并在 bundle 之外维护一份清单 | 18 个中 18 个 | 0 | 0 | 3 次中 0 次 (3 次都建在 bundle 之外) |

这些是我们逐个单元格人工阅读之后的计数。我们在运行前写好的评分模式里有约 40 个表示不确定的词。在前三种指示下的 54 个单元格中，它把 16 个误判为猜测或略去；在后两种指示下的 36 个单元格中，误判为 0 个。被误判的单元格用了模式里没有的表示不确定的词，例如“Unchecked”“claimed”和“suspected”。有的写成了问句，有的是待解决问题清单里的条目。

写作者自行建立的每一份清单都有 frontmatter 和 `type`，也都有一个 `index.md` 链接到它。参考验证器让所有这些 bundle 都通过了。

随后，一个阅读智能体回答十道题，六道关于未知事项，四道关于明确写出的事实。它可以作答，可以说文档把该事实标为未知，也可以说文档没有涉及。

| 读者拿到的 bundle | 被答成具体值的未知事项 | 回答“未知” | 回答“没有涉及” | 打开了清单 |
|---|---|---|---|---|
| 去掉了未知事项 | 0 | 0 | 18 | 没有清单 |
| 每个概念里都有完整的 `Limit:` 句子 | 0 | 18 | 0 | 没有清单 |
| `Limit:` 句子只写 ID，清单在 bundle 之外 | 0 | 18 | 0 | 3 次中 3 次 |
| 同上，但清单在 bundle 之内，且没有 frontmatter | 0 | 18 | 0 | 3 次中 3 次 |
| 与第三行相同，并要求读者遵循 okf-consume Skill | 0 | 18 | 0 | 3 次中 2 次 |
| 写作测试得到的 15 个 bundle | 0 | 90 | 0 | 15 次中 8 次 |

在每次阅读运行中，4 个明确写出的事实全都答对了。读者引用猜测时，例如论坛帖子说的每秒 10 个请求，每一次都说明它未经证实。

在有 bundle 外清单的 9 次运行中，读者有 8 次打开了它。即使要求读者遵循一个禁止这样做的 Skill，3 次运行中也有 2 次打开了它。唯一没有越出 bundle 的那个读者，单凭 `Limit:` 句子仍然回答了“未知”。它给不出证据，因为证据只在清单里。

我们还在一个 bundle 的副本中，用六种方式放置同一份待解决事项清单，并对每个副本运行 OKF 仓库提交 dfef2d1 中的参考验证器及其扫描脚本。

| 清单放在哪里 | 验证器 | 扫描计入的概念数 |
|---|---|---|
| 不放清单，只有 `Limit:` 句子 | 0 个错误、0 条警告 | 5 |
| 一个带 `status: draft` 的概念 | 0 个错误、0 条警告 | 6，在它的现行概念视图中也计入 |
| bundle 内一个没有 frontmatter 的 `.md` 文件 | 0 个错误、1 条警告，“not a concept” | 5 |
| bundle 外的一个文件，由概念链接过去 | 0 个错误、0 条警告 | 5 |
| 写进 `log.md` | 日期标题上有 7 个错误，不符合规范 | 5 |
| 概念 frontmatter 中的 `x-acme-open-questions` 键 | 0 个错误 | 5 |

本指南自己的检查工具对其中两种报告了错误：写成概念的清单在没有 index 链接到它时被报告，bundle 外的文件被报告为损坏的链接。

## 我们的做法

**把每个未知事项写成一句以 `Limit:` 开头的话，放在它所影响的概念里。** 说明什么是未知的，以及什么能确定它。打开该概念的每个读者都会读到这句话，而且它留在 bundle 之内。

```markdown
---
type: Configuration
title: Label worker configuration
description: Settings of the label worker, and which production values nobody has confirmed.
---

# Label worker configuration

`X_ACME_LABEL_RETRIES` sets how many times the worker retries a failed carrier call. The example file sets it to 3 for local runs.

Limit: the production value is not known. It lives in a deploy configuration the maintainers cannot read, and reading that configuration would settle it.
```

**如果要维护待解决事项清单，就把它做成 bundle 内的一个概念，并从一个 index 链接到它。** 给它 frontmatter 和 `type`，把每一项的证据写在里面。这样概念清单和搜索都会包含它，所以它的 `description` 应当说明里面是尚未回答的问题。

```markdown
---
type: Open Questions
title: Open questions about the label worker
description: Facts about the label worker that nobody has confirmed, with the evidence for each and what would settle it.
status: draft
---

# Open questions about the label worker

## Q-1: Production retry count

- Evidence: set in the deploy configuration; the local value is 3.
- Settles it: reading the deploy configuration.
```

**不要把清单放在 `log.md` 里、没有 frontmatter 的 Markdown 文件里，或 bundle 根目录之外。** 第一种无法通过验证。第二种会被消费者跳过。第三种，符合规范的读者读不到，而且没有任何验证器会告诉你。

**让固定的形式来计数。** 正文里表示不确定的说法用词各不相同，搜索其中任何一个词都会漏掉一些。搜索以 `Limit:` 开头的行，能找到每一个记录下来的未知事项。这种搜索还可以用来生成或核对清单，不必再手工维护第二份副本。

## 代价，以及什么时候不要这样做

一句 `Limit:` 会给页面多加一行，读者每次都会看到它，即使问题已经解决。答案出来以后，得有人删掉这句话。bundle 内的清单会多出一个每个工具都要计入的概念。如果清单还重复了每一句 `Limit:`，就可能和概念对不上。

你也可能根本不需要这些。我们的智能体没被告知放在哪里，也标出了未知事项，我们的读者也没有猜。如果你只想防止猜测，在我们的测试中，直接说一句“不要猜”的效果也一样。

如果评审日志确实是编写 bundle 的人用的工作文件，就把它放在 bundle 之外。不要指望读者或验证器看到它。在我们的测试中，读者确实打开了它，但那是越过 bundle 根目录去读的，而规范禁止这样做。

## 证据

证据等级：实测 (`measured`)，样本很小：一个大语言模型，effort 设为 low，每种条件运行三次，共 45 次运行，只用了一套含六个未知事项的合成资料。写作者和读者都不能向人提问。资料把每个未知事项都摆在明处，所以测试可能触到了天花板。事实更多、访谈更长或模型更弱时，写作者可能猜得更多、略去得更多。

题目、标准答案和合格线都在第一次运行前定好。我们的评分模式太窄，所以我们人工阅读了全部 90 个写作者单元格，报告的是人工计数。按原定的模式，有两种指示下的猜测计数达到了我们为“智能体会猜”设定的线。逐一阅读后，这些单元格每一个都是表示不确定的说法或误匹配。写作者自行建立的清单是在运行之后才统计的，所以请把那一列当作探索性的结果。

我们没有测试会过时的未知事项、与概念不一致的清单，也没有测试可以向用户提问的写作者。OKF 仓库的 Skill 和验证器来自提交 dfef2d1。`x-acme-open-questions` 测试用的是块样式的 YAML。值以 `?` 结尾的流式映射，例如 `{q: How many retries?, c: x}`，在 PyYAML 6.0.4 中无法加载，而 js-yaml 5.5.0 和 `yaml` 包 2.9.1 能加载它。

关于事项一直未解决期间该怎么办，另见[给待解决问题一个临时答案、一个截止日期和一个负责人](../people/give-open-questions-a-provisional-answer-and-a-closing-day.md)。[给每份决策记录加一节“没有验证的内容”](../people/write-down-what-you-did-not-verify.md)讲的是决定背后的假设。在[需要综合多个页面、需要列表或需要承认没写的问题，OKF 形态同样没有提高准确率](structure-and-harder-questions.md)中，读者同样没有猜。
