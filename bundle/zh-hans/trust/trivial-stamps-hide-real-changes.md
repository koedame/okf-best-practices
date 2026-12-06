---
type: Pitfall
title: 对真实变更做 trivial stamp，会让下游的一切都看不到它
description: OKF 允许没有实质意义的编辑不更新 generated.at，我们的工具还更进一步：做了 trivial stamp 之后，下游的链接仍保持已确认状态。如果把它用在改变了含义的编辑上，这个 stamp 会保留旧的人工评审，也不会通知任何下游页面重读。只有在读者依赖的内容都没有变化时才使用它，并审计这样做过 stamp 的页面。
tags: [trust, review, traceability]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trivial-stamps-hide-real-changes.md
x-okfbp-source-sha256: "36e9cb4bf3da6bc68883d4ac43aec614b5ae16076aa1f2279d84170d3ee72192"
---

# 对真实变更做 trivial stamp，会让下游的一切都看不到它

“trivial”编辑指不改变含义的编辑：错别字、格式、修好的链接。把一次编辑记录为 trivial，会让页面的评审和它的下游链接保持原样。对错别字来说，这完全正确；对含义的改变来说，这完全错误。拿不准时，不要标记为 trivial。

## 规范怎么说

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `generated.at` 定义为内容最近一次实质性变更，并说空白、格式和链接修复不更新它 (OKF v0.3 §5.2)。因为 `verified` 事件只有在不早于 `generated.at` 时才算数 (OKF v0.3 §5.3)，不更新 `generated.at` 的编辑，也会让人工评审继续有效。

规范通过举例来说明什么算实质性。它并不检查这个判断。记录这次编辑的人来决定。

## 发生了什么

我们的可追溯性工具用 stamp 命令记录编辑。普通 stamp 会把 `generated.at` 和页面的指纹向前推进。链接到该页面的下游文档保存着它们上次重新检查时的指纹，所以一次普通 stamp 会让每一份下游文档都报告自己需要重新检查。

工具里还有 trivial stamp，用于错别字、格式和链接修复，它不更新 `generated.at`。我们最近把它的范围放宽，涵盖了把一个词换成术语表中的等价词，前提是含义完全没有变化。但即使是 trivial stamp，也会改变页面的指纹，所以每个下游链接仍然要求重新检查。每一次改写措辞，都会引发一波重新检查，需要有人逐个链接去确认，尽管写作者已经记录了含义没有任何变化。

于是我们改了 trivial stamp：现在它还会把原本是最新状态的下游链接一并向前推进。它们保持已确认状态，不报告任何东西。

效果正是我们想要的。在对工具自己的文档做的一轮处理中，13 份被改写措辞并做了 trivial stamp，27 个原本已确认的下游链接仍保持已确认。在对同一组文档做的一轮更大的处理中，约 100 份文档的标题、description 和开头段落按一条新的写作规则重写并做了 trivial stamp，它们的人工评审都得以保留。

代价就是这一页所说的陷阱。检测范围是有意缩小的。一次改变了含义却做了 trivial stamp 的编辑，现在不会通知任何人：人工评审仍然有效，依赖它的下游文档也永远不会被要求重读。

## 我们做了什么

**给写作者的规则：拿不准就不要**。给智能体和人的指引是，trivial stamp 只用于错别字、格式、链接修复和不改变含义的术语表替换，别的都不行。如果某份下游文档可能需要重读，就记录一次普通 stamp。我们还写了：绝不用 confirm 或 trivial stamp 让一条发现消失。保留这条发现并报告它，更好。

**给评审者的审计**。工具的 diff 报告列出每份在评审被保留的情况下内容发生了变化的文档，其中包括 trivial stamp 和没有记录的编辑：

```text
Content changed, review kept (check that the change is only wording):
- REQ-0014 Retry limits per job type        trivial stamp
- DES-0012 Retry queue                      not stamped
```

评审者可以阅读这些 diff，核对每一条“只是措辞”的说法，不需要任何额外设置。工具的健康报告还会标记那些被重写、而下游没有任何变动的需求。

**trivial stamp 不会动的东西**。它不更新代码或测试的指纹、测试结果或评审记录，也不推进那些本来就需要重新检查的链接。只有原本是最新状态的链接才会向前推进。

## 代价，以及何时不要这样做

- 审计只有在有人去读它时才有效。被滥用又从未被审计的 trivial stamp，是看不见的。
- 写作者的判断是唯一的关卡。大部分改写措辞由智能体完成，这个判断就是智能体的判断。所以规则是“拿不准就不要”，所以才有审计。
- 如果你的工具不把重新检查向下游传播，这个陷阱中关于下游的那一半就不适用。关于评审的那一半仍然适用，因为它来自规范对 `generated.at` 的规定。

## 我们怎么知道

证据等级是 anticipated。每次改写措辞之后的重新检查杂务，确实发生在我们身上，也正是它促成了这次改动。上面的数字 (13 份文档和 27 个链接，约 100 份文档) 来自工具对这些处理的记录。这里描述的误用，是我们为此接受的风险，我们为它建了审计。至于有多少含义变化漏过了 trivial stamp，我们没有统计。
