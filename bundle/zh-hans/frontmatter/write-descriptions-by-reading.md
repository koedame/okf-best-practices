---
type: Practice
title: 每个描述都在读完页面之后再写
description: 不要根据没人读过的文本批量填写描述。index 的读者靠描述决定要不要打开页面，写错一条就会把读者引到错误的页面；我们逐页写了约 360 条。
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# 每个描述都在读完页面之后再写

`description` 是在向读者保证页面里有什么。我们决定不批量生成描述，而是每读完一个页面，再写它的描述。这是迁移之前定下的规则，不是测量的结果。

## 为什么要先读后写

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)让 `description` 承担两项职责。在概念里，它是一句话的摘要 (OKF v0.3 §4.1)。在 index 里，每一行应当包含它 (OKF v0.3 §8)；在 bundle 根目录，它就是规范所说的那句话："an agent that has access to many bundles can read … to select a bundle" (OKF v0.3 §8.1)，即能访问许多 bundle 的智能体靠读它来选择 bundle。

无论哪种情形，读者都是读了描述就不打开页面。如果这句话写错了，读者要到打开错误的页面时才会发觉，或者干脆永远不会去打开正确的页面。根据文件名或第一段生成、没人对照页面核对过的句子，出错的次数多到足以让人不再信任 index。

## 我们的做法

我们有约 360 个现有页面要迁移到 OKF。批量转换会一次改写所有页面，机械地填上每个 `description`。我们没有这样做，而是一次迁移一个目录，边读页面边写描述，见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。现在 bundle 的写作规则里直接写着：不要批量生成描述。

这条规则要求的是读，不管由谁来敲字。写作者无论是人还是智能体，只要打开页面，按页面的内容写出这句话，就符合规则。根据文件名填出几百条描述的脚本则不符合。

两者的差别在 index 里一看便知：

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

第一句话几乎可以套在这个目录里的任何页面上。第二句话则让读者知道，这个页面能不能回答他们的问题。

对参考卡片库，我们更进一步，把读者会搜的词写进每条描述，让 index 可以像查找表一样快速浏览。见[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)。

## 代价与不适用的场景

这样做更慢。每个页面加入 bundle 之前，都要有人打开并读懂，所以大规模迁移要花的时间，等于读完所有页面的时间。我们没有计时。

我们没有遇到过下面这种情况，但按同样的道理，如果来源里已经有人写好并评审过摘要，就可以放宽这条规则，例如每一列都有认真维护的注释的 schema。复制这些文本，从这条规则关心的角度看就等于读过：每一句话都有人负责。规则排除的是没人核对过的句子。

## 证据

证据等级：推论 (`reasoned`)。这条规则在迁移之前定下，依据是规范对 `description` 的用法 (OKF v0.3 §4.1, §8, §8.1)。我们没有比较批量生成的描述和手写的描述，也没有统计被任何一种误导的读者有多少。如果你在自己的页面上比较两者，要看 index 把读者引到错误页面的频率，而不是看句子读起来是否通顺。
