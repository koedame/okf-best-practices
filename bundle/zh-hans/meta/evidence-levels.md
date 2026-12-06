---
type: Policy
title: 每个实践都标明四个 evidence level 之一，没有页面声称高于自己实际具有的等级
description: 本指南中的每个实践和陷阱，都在 frontmatter 和开头几行里标为 measured、experienced、anticipated 或 reasoned。当材料介于两个等级之间时，页面取较弱的那个。
tags: [meta, evidence]
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /meta/evidence-levels.md
x-okfbp-source-sha256: "868cf1ab1e63f7e4522bd4ace1f7324890d41c551cfb4a42572f815c0a057436"
---

# 每个实践都标明四个 evidence level 之一，没有页面声称高于自己实际具有的等级

本指南中的每个实践和陷阱，都会告诉你它的依据有多牢靠：`measured`、`experienced`、`anticipated` 或 `reasoned`。这个标签写在页面的 frontmatter 里，并在靠近开头的地方用文字重复一遍，这样只打开这一页的读者，也知道该信任它到什么程度。

## 四个等级

| 等级 | 含义 | 页面怎么写 |
|---|---|---|
| `measured` | 我们运行过并且计了数。 | “We measured…”（我们测量了……），后面跟着数字、统计的是什么、在多大规模上、统计了几次。 |
| `experienced` | 它发生在我们身上，但我们没有计数。 | “This happened when…”（这发生在……的时候） |
| `anticipated` | 我们预见到了这个问题并且避开了它。我们从未付出过代价，所以无法证明代价。 | “We expected… so we…”（我们预计……所以我们……） |
| `reasoned` | 从规范或第一性原理出发的论证。 | “The specification says… which implies…”（规范说……这意味着……），并附上章节号。 |

这些等级是按它们在我们自身经历中的依据由强到弱来排序的。`reasoned` 并不是关于规范的弱主张：关于 [OKF 规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)说了什么的陈述，会标注章节，可以对照原文核对。它只是作为“实践中会发生什么”的证据才显得薄弱。

## 标签出现在哪里

这个标签是 frontmatter 中的一个扩展键。未来的 OKF 版本不会定义以 `x-` 开头的键，规范要求生产者把自己的键命名为 `x-<producer>-<name>`（OKF v0.3 §4.1）。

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

- **Practice 和 Pitfall 页面必须带有一个等级。**这些页面告诉你该做什么、该避免什么。
- **Concept、Comparison 和 Playbook 页面在对“什么有效”做出主张时带有一个等级。**例如，讲收益与代价的页面带有 `experienced`。
- **Overview、Reference 和 Policy 页面不带等级。**它们描述规范、定义术语，或者为本指南设定规则。

正文的头几行用文字说同样的事，这样即使页面被当作纯文本来读，等级也不会丢。

## 确定等级的规则

**不要抬高等级。**`anticipated` 的问题，不写成好像已经发生过。`experienced` 的事件，不配上我们没有取得的数字。

**拿不准时取较弱的等级。**如果一个页面背后的材料介于两个等级之间，页面就取较弱的那个。如果一个页面既有测量过的部分，又有没测量过的部分，就取标题中那项主张的等级，并在正文里说明哪些部分是测量过的。

**测量就是某一个团队的测量。**`measured` 页面会说明统计的是什么、在多大规模上、统计了几次，并说明你的数字可能不同。它不被写成一条定律。对一套约 3,000 个文件的文档所做的统计，说的是在那里发生了什么。

**规模取整，比值保留。**可能识别出某个真实系统的计数会取整（“约 1,000 张参考卡片”）。百分比、比值和耗时按测量值给出（54.2%、约 14 倍、4.0 到 4.9 秒）。

**说明没有测量的内容。**如果某项比较从未运行过，页面就如实说明，而不是暗示一个结果。例如，把 OKF 与检索增强生成做比较的那一页是 `reasoned`，因为我们没有把两者放在一起测量过。参见 [OKF 与 RAG](../compare/okf-and-rag.md)。

**改的是证据，不是标签。**只有在有新的证据可报告时，等级才会上调，并且页面会被改写来报告它。

## 相关页面

页面如何更新和翻译，见[本指南如何维护](how-this-guide-is-maintained.md)。这些标签所用的措辞，由[语气与措辞](tone-of-voice.md)来规定。
