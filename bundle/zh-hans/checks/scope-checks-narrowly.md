---
type: Practice
title: "只在检查通常正确的地方运行它"
description: "对所有页面做过时检查，我们抽样时发现每 10 条警告里只有约 1 条是对的。我们保留同一套机制，只对 11 个配置文件和描述它们的 17 个设计页面运行；在那里，文件一变，页面几乎总是需要重读。"
tags: [checks, staleness, scope]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /checks/scope-checks-narrowly.md
x-okfbp-source-sha256: "1c6d2b235620dce2aa6aed2d9357b9b1e477f328a7da803a4f443ef0f6f47419"
---

# 只在检查通常正确的地方运行它

在让一项检查成为阻断之前，先搞清楚它的警告有多少是对的。如果在整个 bundle 上大多数都是错的，不要去调阈值；要缩小目标。我们有一项过时检查，在所有页面上每 10 条警告里只有约 1 条是对的。我们保留这套机制，只在一小组页面上运行，这些页面与源文件之间的关系是直接的。

## 发生了什么

我们想知道，在 frontmatter 里记录源文件的哈希，能不能告诉我们页面什么时候过时。页面列出它所依据的文件；文件变了而页面没变，页面就会被标记。

我们对约 5 个月的历史（约 2,200 次提交）和约 220 个页面的文档集做了回放，仿佛每个页面都带着这些哈希。回放产生了约 1,900 条警告，每周约 88 条，分布在约 140 个页面上。

然后我们随机抽取了 40 条警告阅读，并对每一条问：页面真的变得错误或不完整了吗？有 4 条是。

![在所有页面上，抽样的警告里约有 9/10 是误报。](scope-checks-narrowly.svg)

第二个数字与之吻合。只有约 7% 的警告在 14 天内跟着出现了对该页面的编辑，且被删除的行里提到了发生变化的文件。这是一个下限，但数量级是一致的。

按这个比率，一项阻断型检查每出现一个真实问题，就会让工作停下九次。大多数页面只是顺带提到一些文件：操作指南页面提到一个脚本，参考页面提到一个并没有逐行描述的配置文件。这些文件的变化通常不会改变页面所说的内容。

## 我们怎么做

我们没有把哈希放到每个页面上。我们只在一个页面与文件关联紧密的 bundle 上保留这套机制：描述系统配置的设计记录。

- **11 个配置文件**在范围内：容器定义、网络允许列表、作业设置，以及类似的文件。
- **17 个设计页面**描述它们。每个页面在 `sources` 里列出它所描述的配置文件。
- **每个配置文件都必须被覆盖。** 如果范围内的某个文件没有出现在任何页面的 `sources` 里，检查就失败。覆盖是强制的；来自其他地方的链接则不强制。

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

其余文档仍然会做过时检查，但由一个单独的、非阻断的流程负责，每周评审候选项；参见[十次只对一次的过时警告不该阻断](../staleness/low-precision-means-no-blocking.md)。

## 代价，以及什么时候不该这样做

- **得有人选定范围，并让它保持最新。** 新的配置文件在加入清单之前，不在检查范围内。
- **范围之外的页面可能在没有任何阻断的情况下过时。** 这就是取舍：误报更少，也没有什么力量逼着人去读那些页面。
- **限定范围后的检查依然严格。** 清单中的文件只要有任何变化，在页面被 stamp 之前就会阻断，即使这个变化无关紧要。我们接受这一点，因为在没有需要修改的内容时，stamp 的成本很低：读、确认、记录。

不要去收窄一项本来就通常正确的检查。如果你的抽样表明大多数警告是真的，那么整个 bundle 就是合适的范围。

## 我们怎么知道

十分之一这个数字是测量得到的：对约 220 个页面做了为期 5 个月的回放，随机抽取 40 条警告，人工阅读。你的文档会有所不同；在做决定之前，先对你自己的警告抽样。收窄本身是亲身经历：我们改成 11 个文件的范围并此后一直运行，但没有在收窄后的范围上重复抽样，所以没有它的精确率数字。关于 `sources` 和其他信任字段在哪里值得写，参见[在有回报的地方使用信任字段](../trust/trust-fields-where-they-pay.md)。
