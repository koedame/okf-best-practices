---
type: Pitfall
title: 真实变更用了 trivial stamp，下游就全都看不到
description: OKF 允许无实质意义的编辑不更新 generated.at，我们的工具更进一步：trivial stamp 之后，下游链接仍保持已确认。如果改变含义的编辑也用了 trivial stamp，旧的人工评审会继续有效，下游页面也不会收到重读的通知。只有读者依赖的内容完全没变时才能用它，并且要审计用它记录过的页面。
tags: [trust, review, traceability]
x-okfbp-evidence: anticipated
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /trust/trivial-stamps-hide-real-changes.md
x-okfbp-source-sha256: "36e9cb4bf3da6bc68883d4ac43aec614b5ae16076aa1f2279d84170d3ee72192"
---

# 真实变更用了 trivial stamp，下游就全都看不到

“trivial”编辑指不改变含义的编辑：改错别字、调格式、修链接。把一次编辑记录为 trivial，页面的评审和下游链接都会保持原状。对错别字来说，这完全正确；对含义的改变来说，这完全错误。拿不准时，不要标成 trivial。

## 规范的规定

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `generated.at` 定义为内容最近一次实质性变更，并规定修改空白、格式或修复链接都不更新它 (OKF v0.3 §5.2)。`verified` 事件只有不早于 `generated.at` 时才算数 (OKF v0.3 §5.3)，所以不更新 `generated.at` 的编辑，也会让人工评审继续有效。

什么算实质性变更，规范只是举例说明，并不检验这个判断。判断由记录编辑的人来做。

## 经过

我们的可追溯性工具用 stamp 命令记录编辑。普通 stamp 会更新 `generated.at` 和页面的指纹。链接到该页面的下游文档保存着各自上次重新检查时的指纹，所以每做一次普通 stamp，每份下游文档都会报告需要重新检查。

工具里还有一种 trivial stamp，用于错别字、格式和链接修复，不更新 `generated.at`。我们不久前放宽了它的适用范围：只要含义完全不变，把某个词换成术语表中的等价词也可以用。但 trivial stamp 同样会改变页面的指纹，所以每个下游链接照样要求重新检查。每次调整措辞都会引来一大批重新检查，得有人逐个链接去确认，尽管写作者已经记录过含义完全没变。

于是我们修改了 trivial stamp：现在它会把原本处于最新状态的下游链接一起更新。这些链接保持已确认，不报告任何问题。

效果正如预期。在对工具自身文档的一轮修改中，13 份文档调整了措辞并用 trivial stamp 记录，27 个原本已确认的下游链接仍然保持已确认。在对同一批文档的一轮更大规模的修改中，约 100 份文档按新的写作规则重写了标题、description 和开头段落，同样用 trivial stamp 记录，人工评审全部保留了下来。

代价就是本页所说的陷阱。检测范围是有意收窄的。改变了含义却用 trivial stamp 记录的编辑，现在不会通知任何人：人工评审继续有效，依赖它的下游文档也永远不会被要求重读。

## 我们的做法

**给写作者的规则：拿不准就不用**。给智能体和人的指引是：trivial stamp 只用于错别字、格式、链接修复和不改变含义的术语表替换，其他一律不用。只要某份下游文档可能需要重读，就用普通 stamp 记录。指引里还写明：绝不用 confirm 或 trivial stamp 让一条发现消失，把发现留着并报告出来更好。

**给评审者的审计**。工具的 diff 报告会列出评审保留着而内容变了的每份文档，包括用 trivial stamp 记录的，也包括没有记录的编辑：

```text
Content changed, review kept (check that the change is only wording):
- REQ-0014 Retry limits per job type        trivial stamp
- DES-0012 Retry queue                      not stamped
```

评审者不需要任何额外配置，就能逐条阅读 diff，核实“只改了措辞”是否属实。工具的健康报告还会标出那些被重写了、下游却没有任何变动的需求。

**trivial stamp 不碰的东西**。它不更新代码或测试的指纹、测试结果和评审记录，也不更新本来就需要重新检查的链接，只更新原本处于最新状态的链接。

## 代价与不适用的场景

- 审计只有在有人读的时候才起作用。被滥用又从没被审计过的 trivial stamp，没有人看得见。
- 写作者的判断是唯一的关口。措辞调整大多由智能体完成，这个判断也就是智能体的判断。所以规则才是“拿不准就不用”，所以才需要审计。
- 如果你的工具不会把重新检查传播到下游，这个陷阱中下游的那一半就不适用。评审的那一半仍然适用，因为它来自规范对 `generated.at` 的规定。

## 证据

证据等级：预判 (`anticipated`)。每次调整措辞后的重新检查杂活，是我们实际遇到过的，也正是它促成了这次修改。上面的数字 (13 份文档和 27 个链接，约 100 份文档) 来自工具对这几轮修改的记录。本页描述的误用，是我们为此接受的风险，审计就是为它建的。至于有多少含义变化借 trivial stamp 漏了过去，我们没有统计。
