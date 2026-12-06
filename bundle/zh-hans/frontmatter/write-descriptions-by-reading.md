---
type: Practice
title: 每个描述都在读完页面之后再写
description: 不要根据没人读过的文本批量填写描述。描述是 index 的读者用来决定是否打开页面的依据，写错一条就会把读者送到错误的地方；我们逐页写了约 360 条。
tags: [frontmatter, description, migration]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/write-descriptions-by-reading.md
x-okfbp-source-sha256: "580f0b8629899b403d6e498695c9651a53a7e980a13e838adc67e4ec889d1060"
---

# 每个描述都在读完页面之后再写

`description` 是对页面内容的一个承诺。我们决定不批量生成描述，而是在读完每个页面之后再写它的描述。这是我们在迁移之前定下的规则，不是测量出来的结果。

## 为什么描述要先读后写

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)给 `description` 两项职责。在概念中，它是一句话的摘要 (OKF v0.3 §4.1)。在 index 中，每一行应当包含它 (OKF v0.3 §8)，而在 bundle 根目录，它是那句话："an agent that has access to many bundles can read … to select a bundle" (OKF v0.3 §8.1)，即能访问许多 bundle 的智能体可以读它来选择 bundle。

在这两项职责中，读者都是用描述代替打开页面。如果这句话是错的，读者要等到打开了错误的页面才会发现，或者永远不会去打开正确的页面。根据文件名或第一段生成、没人对照页面检查过的一句话，错的频率足以让 index 变得不可信。

## 我们做了什么

我们有约 360 个现有页面要迁移到 OKF。批量转换会在一次处理里改写所有页面，并机械地填好每个 `description`。我们没有这样做。我们一次迁移一个目录，一边读页面一边写每个描述；见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。bundle 的写作规则现在直接写明：不要批量生成描述。

这条规则讲的是读，不是谁来打字。写作者，无论是人还是智能体，只要打开页面，根据它所说的内容写出这句话，就遵守了这条规则。一个根据文件名填写几百条描述的脚本则没有。

差别在 index 里看得出来：

```yaml
# written from the file name
description: Notes about the restore script.

# written after reading the page
description: Restores one database from last night's snapshot; refuses to run while the service is still accepting writes.
```

第一句话对这个目录里的几乎任何页面都成立。第二句话则告诉读者，这个页面是否能回答他们的问题。

对于参考卡片库，我们又进了一步，把读者会去查找的词放进每个描述，这样 index 可以像查找表一样扫读。见[描述让 index 成为查找表](../index-and-log/descriptions-make-the-index-a-lookup.md)。

## 代价，以及何时不要这样做

这更慢。每个页面在加入 bundle 之前，都必须被打开并读懂，一次大规模的迁移需要的时间，就和读完每个页面一样长。我们没有计时。

我们没有遇到过这种情况，不过同样的道理也允许你在来源里已经有人写过并评审过摘要时放宽这条规则，例如各列都带有精心维护的注释的 schema。复制这些文本，就这里关心的意义而言就是读：每一句话背后都有一个人在负责。规则排除的是没人检查过的句子。

## 我们怎么知道

这是 `reasoned`。我们在迁移之前定下这条规则，依据是规范使用 `description` 的方式 (OKF v0.3 §4.1, §8, §8.1)。我们没有拿批量生成的描述和手写的描述做比较，也没有被其中任何一种误导的读者的数量。如果你在自己的页面上测试两者，就按 index 把读者送到错误页面的频率来判断，而不是看句子读起来是否流畅。
