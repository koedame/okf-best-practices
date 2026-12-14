---
type: Practice
title: 往已有的 frontmatter 里加上 OKF 键
description: 如果已经有工具在读页面的 frontmatter，就把 type、title 和 description 加在顶部，已有的键一个也不动。验证器因此报出的提示照单全收；只有某个键和规范定义的键重名时，才给它改名。
tags: [frontmatter, migration, extensions]
x-okfbp-nav-title: "在已有 frontmatter 上加键"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "341213645de55c144e3c4aa7542c797d7a4d873c547e90830b80b063d03bd810"
---

# 往已有的 frontmatter 里加上 OKF 键

已经带有 frontmatter 的页面，不必丢掉原有内容也能加入 bundle。我们在约 1,000 个现有页面的顶部加了三个键，其余一概没动，读取这些页面的脚本一行没改，照常工作。这两点我们都测量过：每张卡片都正好多了三行，一行也没少；脚本在改动前后的输出完全相同。

## 经过

我们有一个约 1,000 张参考卡片的库。每张卡片本来就有 frontmatter：标识符、名称、说明适用场景的列表、出处，以及另外几个字段。有一个脚本读取这些键，用来搜索和列出卡片。如果为了适应 OKF 而给这些键改名，脚本、脚本的测试和每一张卡片都得一起改。

## 我们的做法

我们把 `type`、`title` 和 `description` 加在每张卡片的顶部，原有的行都留在原处。`title` 和卡片原有的名称重复，但只要两者不一致，就会有测试失败，所以两份内容不会逐渐对不上。

![只加了三行；现有工具读取的键与原来逐字节相同。](add-keys-without-breaking-existing-ones.svg)

之前：

```markdown
---
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

之后：

```markdown
---
type: Reference
title: Retry with jitter
description: Spread retries with a random delay so that clients that failed together do not retry together.
id: card-0412
name: Retry with jitter
applies_to: [http-client, queue-consumer]
sources:
  - url: https://example.com/backoff-notes
---
```

要直接插入行，不要把 YAML 读进来再写回去。YAML 库重新序列化这个块时，可能会打乱键的顺序、改变引号，还会丢掉注释。我们事后在迁移前的卡片上试过：用一个常用的 Python YAML 库读入每个 frontmatter 块，再用默认设置写出，每张卡片的字节都变了，主要是长行被重新折行，这还会带来[句子中间的换行会让按行搜索找不到短语](../agents/wrapped-lines-hide-phrases-from-search.md)所讲的问题。关掉折行之后，仍有 36% 的卡片发生了变化，少数带注释的卡片丢了注释。有些库改变的不只是排版，还有值本身：[读入 frontmatter 再写回，会改写你没有动过的键](yaml-round-trips-rewrite-untouched-keys.md)比较了其中五个库。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)规定，生产者修改现有文件时，不应当重新格式化没有改动的值，并且必须保留不认识的键 (OKF v0.3 §4, §4.1)。见[保留你没有动过的内容](../extensions/preserve-what-you-did-not-touch.md)。

## 验证器报了什么，我们为什么接受

官方验证器对这些卡片报了两类问题，都不是错误：

- 没有 `x-` 前缀的键引来约 1,000 条提示，每张卡片一条。规范说，生产者应当把自己的键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)。而我们的 `id`、`name` 等键在这个 bundle 出现之前就有了。
- `sources` 引来约 1,500 条警告，每张卡片上都有。卡片用 `sources` 存放自己的参考资料列表，格式也是自己定的。规范同样定义了 `sources`，并要求每一项都带 `resource` (OKF v0.3 §5.1)。我们的条目把 URL 放在别的键下，所以验证器把它们标了出来。

这两类我们都接受了。消费者不得拒绝未知的键 (OKF v0.3 §4.1, §11)，所以任何 OKF 工具仍然能读这些卡片，看不懂的部分跳过即可。改名则需要脚本和每张卡片同步修改，却没有哪个读者能因此受益。

动手之前，要先排查第二类问题。把现有的键名和规范定义的键逐一对照：`type`、`title`、`description`、`resource`、`tags` (OKF v0.3 §4.1)，以及 `sources`、`generated`、`verified`、`status`、`stale_after`、`superseded_by` (OKF v0.3 §5)。一旦重名，OKF 消费者就会按 OKF 的含义解读你的值。`sources` 重名只是产生警告，`status` 重名则会改变行为：取值不在 `draft | stable | deprecated` 之内的，会被当作不稳定，从当前的知识中排除出去 (OKF v0.3 §5.4)。

## 代价与不适用的场景

代价是验证器的输出很吵。光一个目录就有约 2,500 条不属于错误的问题，真正的问题很难看出来。所以要把已知的几类从报告里滤掉，或者按类别分开看。

遇到下面的情况，应当改名，而不是叠加：

- 某个现有的键与规范的键重名，而含义不同。
- 读取这些键的工具很容易改。把工具的数据移进 `x-` 键，bundle 会更干净，见[把工具的数据放在扩展键里](../extensions/keep-tool-data-in-extension-keys.md)；前缀按[尽早选定前缀](../extensions/choose-your-prefix-early.md)的建议一次定好。

## 证据

证据等级：实测 (`measured`)，对象是一个约 1,000 张卡片的库。我们逐张读了迁移中每张卡片的 diff：每张都在 frontmatter 顶部多了同样的三行，已有的行没有一行被删除或改动。我们用五个不同的查询，分别在迁移前和迁移后的卡片上运行读取脚本，五次输出全部相同。我们重新运行了 v0.3 的官方验证器，按类别统计了它对卡片报的问题：约 1,000 条提示和约 1,500 条警告，没有错误。YAML 的往返是在一份副本上单独做的实验，只用了一个库及其默认设置；能保留注释和排版的库，改动可能更少。每项检查的结果都是确定的，各运行了一次。除官方验证器之外，我们没有用别的 OKF 工具测试过这些卡片。
