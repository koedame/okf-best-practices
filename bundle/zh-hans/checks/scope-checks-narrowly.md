---
type: Practice
title: "只在检查通常判断正确的范围内运行"
description: "对所有页面做过时检查时，我们抽样发现每 10 条警告里只有约 1 条是对的。于是我们保留同一套机制，只对 11 个配置文件和描述它们的 17 个设计页面运行。在这个范围内，文件一变，页面几乎总是需要重读。"
tags: [checks, staleness, scope]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/scope-checks-narrowly.md
x-okfbp-source-sha256: "19e10f64a43ed1c2d7063b4b6a8d506bcdc661740b1895cdc1e9d34e82d44552"
---

# 只在检查通常判断正确的范围内运行

把一项检查设为阻断之前，先弄清它的警告有多少是对的。如果在整个 bundle 上大多数都是错的，不要去调阈值，而要缩小范围。我们的过时检查在所有页面上每 10 条警告只有约 1 条是对的。我们保留了这套机制，只在一小组页面上运行，这些页面与源文件的关系是直接的。

## 经过

我们想知道，在 frontmatter 里记录源文件的哈希，能不能告诉我们页面什么时候过时。做法是：页面列出它依据的文件，文件变了而页面没变，就标记该页面。

我们拿约 5 个月的历史 (约 2,200 次提交) 和约 220 个页面的文档集做回放，假设每个页面都带着这些哈希。回放共产生约 1,900 条警告，每周约 88 条，分布在约 140 个页面上。

然后随机抽了 40 条警告来读，对每一条都问：页面真的变得错误或不完整了吗？答案为“是”的有 4 条。

![在所有页面上，抽样的警告约有 9/10 是误报。](scope-checks-narrowly.svg)

另一个数字也与此吻合：只有约 7% 的警告在 14 天内跟着出现了对该页面的编辑，且删除的行里提到了发生变化的文件。这只是下限，但数量级一致。

按这个比率，阻断型检查每拦下一个真实问题，就会让工作白白停下九次。大多数页面只是顺带提到一些文件：操作指南提到一个脚本，参考页面提到一个配置文件，但并不逐行描述它。这些文件变了，页面所说的内容通常不受影响。

## 我们的做法

我们没有给每个页面都加上哈希，只在页面与文件关联紧密的那个 bundle 上保留这套机制：描述系统配置的设计记录。

- **11 个配置文件**在范围内：容器定义、网络允许列表、作业设置等。
- **17 个设计页面**描述这些文件。每个页面在 `sources` 里列出它描述的配置文件。
- **每个配置文件都必须有页面覆盖**。范围内的文件如果没有出现在任何页面的 `sources` 里，检查就失败。覆盖是强制的，来自其他地方的链接则不强制。

```yaml
---
type: Component
title: Report scheduler
description: Which machine runs the scheduler, what it reads and what it may call.
sources:
  - id: compose
    resource: ../../compose.yaml
x-acme-sha256:
  compose: 7e0b2c19a4d85f31
---
```

```text
$ check-bundle --scope design
design/components/report-scheduler.md: compose.yaml changed since this page was stamped.
  Read the page, fix it if needed, then: check-bundle stamp design/components/report-scheduler.md
config/firewall-allow.yaml: not in the sources of any design page.
2 problems
```

其余文档仍然做过时检查，但交给单独的非阻断流程，每周评审候选项；见[十次只对一次的过时警告不该阻断](../staleness/low-precision-means-no-blocking.md)。

## 代价与不适用的场景

- **得有人选定范围并持续维护**。新的配置文件在加进清单之前不受检查。
- **范围外的页面可能过时而不触发任何阻断**。这就是取舍：误报少了，但也没有什么逼着人去读那些页面。
- **收窄后的检查依然严格**。清单中的文件只要有任何变化，页面 stamp 之前都会阻断，哪怕变化无关紧要。我们接受这一点，因为没有需要修改的内容时，stamp 的成本很低：读一遍、确认、记录。

本来就通常正确的检查，不要去收窄。如果抽样表明大多数警告是真的，整个 bundle 就是合适的范围。

## 证据

证据等级：混合。十分之一这个数字是实测 (`measured`)：对约 220 个页面回放了 5 个月的历史，随机抽了 40 条警告。你的文档结果会不同；做决定之前，先对自己的警告抽样。收窄范围是亲历 (`experienced`)：我们改用 11 个文件的范围并一直运行至今，但没有在收窄后的范围上再次抽样，所以没有它的精确率数据。`sources` 等信任字段在哪里值得写，见[在值得的地方填写信任字段](../trust/trust-fields-where-they-pay.md)。
