---
type: Policy
title: 每个实践都标有四个证据等级之一，任何页面都不把等级标得比实际更高
description: 本指南的每个实践和陷阱，都在 frontmatter 和开头几行标明证据等级：实测、亲历、预判或推论。材料介于两个等级之间时，取较低的那个。
tags: [meta, evidence]
x-okfbp-nav-title: "证据等级"
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "c39d3db38d6c82fe61c5de7873c89cc7e7383a29e6356e093b625c0fdc911e49"
---

# 每个实践都标有四个证据等级之一，任何页面都不把等级标得比实际更高

本指南的每个实践和陷阱，都会标明证据等级，告诉你它的依据有多可靠：实测 (`measured`)、亲历 (`experienced`)、预判 (`anticipated`) 或推论 (`reasoned`)。等级写在页面的 frontmatter 里，并在页面开头附近用文字再说一遍。这样，即使读者只打开这一页，也知道可以信任到什么程度。

## 四个等级

| 等级 | 含义 | 页面中的写法 |
|---|---|---|
| 实测 (`measured`) | 实际试过，并取得了测量数据。 | “我们测量了……”，接着给出数字、测量对象、规模和测量次数。 |
| 亲历 (`experienced`) | 实际发生过，但没有测量数据。 | “在……时，发生了……” |
| 预判 (`anticipated`) | 预见到问题并提前避开了。问题没有真正发生，所以无法证明放任不管会造成多大损失。 | “我们预计会……，所以……” |
| 推论 (`reasoned`) | 根据规范或基本原理推导得出。 | “规范规定……，由此可知……”，并注明章节号。 |

四个等级按“依据有多少来自我们的实际经历”从强到弱排列。推论并不表示对规范的说法站不住：凡是描述 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)内容的地方都注明了章节，可以对照原文核实。它弱只弱在：不能拿来证明实践中会发生什么。

## 等级写在哪里

证据等级是 frontmatter 中的一个扩展键。OKF 今后的版本不会定义以 `x-` 开头的键，规范要求生产者把自己的键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)。

```markdown
---
type: Pitfall
title: Links are not dependencies
description: Treating every link between pages as a dependency multiplied our staleness warnings about 14 times. Keep links for reading and declare dependencies separately.
tags: [links, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
---
```

- **Practice 和 Pitfall 页面必须标明等级**。这类页面告诉你该做什么、该避开什么。
- **Concept、Comparison 和 Playbook 页面在主张“什么做法有效”时标明等级**。例如，讲收益与代价的页面标的是其标题中那项计数的等级。
- **Overview、Reference 和 Policy 页面通常不标等级**。这类页面描述规范、定义术语，或者规定本指南自己的规则。报告了某项计数的 Overview 页面，标的是那项计数的等级。

正文开头几行也用文字写明等级，这样即使把页面当作纯文本来读，等级也不会丢。

## 定级规则

**不要抬高等级**。预判的问题，不能写得像真的出过事。亲历的事件，不能配上我们并没有测得的数字。

**拿不准时取较低的等级**。页面依据的材料介于两个等级之间时，取较低的那个。页面中既有测量过的部分、也有没测量过的部分时，按标题中那条主张定级，并在正文里说明哪些部分测量过。

**测量结果只代表一个团队**。实测页面会写明测量对象、规模和测量次数，并提醒你的数字可能不同，不把结果写成普遍规律。大多数页面的数字来自一套约 3,000 个文件的文档，以及我们自己工具的仓库。许多页面还报告了让 LLM 智能体在虚构的 bundle 上完成任务的测试，这些页面会写明每个条件跑了多少次。有些页面还用到了另外约 20 个使用同一工具的项目 bundle：最大的约有 1,400 份文档，有 12 个各有 4 到 11 份文档。这仍然是一个团队的测量，每个页面的“证据”一节都会写明数字来自哪些 bundle。

**规模取整，比值照实**。数量如果可能让人认出某个真实系统，就取整 (“约 1,000 张参考卡片”)。百分比、倍数和耗时按实测值给出 (54.2%、约 14 倍、4.0 到 4.9 秒)。

**写明没有测量的内容**。如果某项比较从没实际做过，页面就直接说明，不暗示有结果。例如，比较 OKF 和检索增强生成的那一页，测量了 index 与关键词检索、嵌入检索的对比。它没有让智能体在检索之后打开页面，也没有测量它关于设计的说法，即两者处在不同的层。页面把这两点都写明了。参见 [OKF 与 RAG](../compare/okf-and-rag.md)。

**要改等级，先有新证据**。只有出现了可以报告的新证据，等级才会上调，同时改写页面，把新证据写进去。

## 相关页面

页面如何更新和翻译，见[本指南如何维护](how-this-guide-is-maintained.md)。这些等级用什么口吻来写，由[语气与措辞](tone-of-voice.md)规定。
