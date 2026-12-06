---
type: Practice
title: 在已有的 frontmatter 之上添加 OKF 键
description: 当某个工具已经在读取你页面的 frontmatter 时，把 type、title 和 description 加在顶部，让每个已有的键保持原样。接受由此产生的验证器提示，只有当某个键与规范定义的键冲突时才重命名它。
tags: [frontmatter, migration, extensions]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /frontmatter/add-keys-without-breaking-existing-ones.md
x-okfbp-source-sha256: "d096cd446878fdadb9c72da0a2a3775002a8385c3d3c2ce54429b31890e91f04"
---

# 在已有的 frontmatter 之上添加 OKF 键

已经带有 frontmatter 的页面，可以在不丢掉它的情况下加入 bundle。我们在约 1,000 个现有页面的顶部添加了三个键，其他什么都没改，所以读取这些页面的脚本不用做任何修改就继续工作。

## 发生了什么

我们有一个约 1,000 张参考卡片的库。每张卡片本来就带有 frontmatter：一个标识符、一个名称、一个说明卡片适用情形的列表、它的来源，以及另外几个字段。有一个脚本读取这些键来搜索和列出卡片。为了适应 OKF 而重命名它们，意味着要同时修改脚本、它的测试和每一张卡片。

## 我们做了什么

我们把 `type`、`title` 和 `description` 放在每张卡片的顶部，每一条已有的行都留在原位。`title` 重复了卡片已有的名称。如果两者出现差异，有一个测试会失败，所以这种重复不会漂移。

![只添加三行；已有工具读取的每个键都与原来逐字节相同。](add-keys-without-breaking-existing-ones.svg)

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

插入行；不要加载 YAML 再把它写回去。重新序列化这个块的 YAML 库，会重排键的顺序、改变引号，并丢掉注释。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)说，修改现有文件的生产者不应当重新格式化它没有改动的值，并且必须保留它不认识的键 (OKF v0.3 §4, §4.1)。见[保留你没有动过的内容](../extensions/preserve-what-you-did-not-touch.md)。

## 验证器说了什么，以及我们为什么接受

官方验证器在这些卡片上报告了两类发现，都不是错误：

- 约 1,100 条提示，针对没有 `x-` 前缀的键。规范说，生产者应当把自己的键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)。我们的 `id`、`name` 和其余的键早于这个 bundle。
- 约 1,500 条警告，针对 `sources`。这些卡片用 `sources` 放它们自己的参考列表，形状也是自己的。规范同样定义了 `sources`，并要求其中每一项都有 `resource` (OKF v0.3 §5.1)。我们的条目把 URL 放在另一个键下，所以验证器标出了它们。

我们接受了这两类。消费者不得拒绝未知的键 (OKF v0.3 §4.1, §11)，所以这些卡片仍然能被任何 OKF 工具读取，工具会跳过它不理解的部分。重命名会要求对脚本和每张卡片做一次协调一致的修改，而我们并没有哪个读者因此受益。

第二类发现，是开始之前要先检查的那一条。把你现有的键名与规范定义的键做比较：`type`、`title`、`description`、`resource`、`tags` (OKF v0.3 §4.1)，以及 `sources`、`generated`、`verified`、`status`、`stale_after`、`superseded_by` (OKF v0.3 §5)。发生冲突，意味着 OKF 消费者会按 OKF 的含义来读你的值。对 `sources` 来说，这产生了警告。对 `status` 来说，它会改变行为：取值在 `draft | stable | deprecated` 之外的，会被当作不稳定，并从当前的知识中掉出去 (OKF v0.3 §5.4)。

## 代价，以及何时不要这样做

代价是验证器变得嘈杂。一个目录就有约 2,600 条非错误的发现，会让真正的问题难以发现，所以要把已知的那些从报告里过滤掉，或者按类别阅读。

在下列情况下，应当重命名，而不是叠加：

- 某个已有的键与规范的键冲突，而且含义不同。
- 读取这些键的工具改起来不费事。把它的数据移到 `x-` 键里，bundle 会更干净；见[把工具的数据放在扩展键里](../extensions/keep-tool-data-in-extension-keys.md)，并按[尽早选定前缀](../extensions/choose-your-prefix-early.md)所说的，一次选定前缀。

## 我们怎么知道

这是 `experienced`。我们对约 1,000 张卡片做了这件事，之后运行了一次官方验证器，并按类别统计了发现的数量。读取这些卡片的脚本在同样的键上继续工作。除官方验证器之外，我们没有用其他 OKF 工具测试过这些卡片。
