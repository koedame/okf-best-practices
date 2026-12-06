---
type: Pitfall
title: 通用工具会忽略你的扩展键
description: 通用的 OKF 工具会保留你的 x- 键，但不会把它们当作关系读取，所以只写在 frontmatter 里的链接，查看器和图谱工具都看不到。把同样的关系作为普通 Markdown 链接生成到正文里。
tags: [extensions, links, interoperability]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/generic-tools-ignore-your-extensions.md
x-okfbp-source-sha256: "385b7b4940c7503a9e89c91dda9fd6742e81f5d1643f3e48bc05b0e70a4aec86"
---

# 通用工具会忽略你的扩展键

如果你的工具把关系存放在扩展键里，在其他所有 OKF 工具看来，这些页面之间都没有关联。规范只要求其他工具保留你的键，不要求它们理解这些键。所以要把关系同时写进正文：由你的工具生成普通的 Markdown 链接。

这是从规范推出的结论，我们也做了验证：有五个工具会根据 OKF 页面建立链接或图谱，只保存在扩展键里的关系，它们一个也没找到；把同样的关系写进正文后，它们全都找到了。

## 规范承诺了什么，没有承诺什么

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `x-` 前缀留给生产者：未来的版本不会定义以 `x-` 开头的键，生产者应把自己的键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)。消费者不得拒绝未知的键，修改现有文件的生产者必须保留这些键 (OKF v0.3 §4.1、§11)。

规范承诺的是安全地携带你的数据，而不是解读这些数据。bundle graph 的定义是：指向 bundle 内概念的链接，加上 `resource`、`sources[].resource`、`superseded_by` 这类命名路径字段给出的边 (OKF v0.3 §6.2、§6.4)。扩展键不在其中。链接没有类型 (OKF v0.3 §2)，带类型的关系被列为“已考虑但推迟”(OKF v0.3 §12.2)。

## 对我们的影响

我们的可追溯性工具要记录“某个设计源自某条需求”“某个测试验证这条需求”。这些关系有类型，而正文里的链接无法携带类型，所以工具把它们存放在扩展键里：

```yaml
---
type: Design
title: Order export module
description: Which module writes the nightly order export, and which requirements it serves.
x-acme-id: DES-0007
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: derived-from
    target: REQ-0014
---
```

通用查看器读取这个 bundle 时，画出的 `DES-0007` 没有任何边。只会顺着链接逐页浏览的智能体，永远到不了那些需求。能搜索的智能体也许仍能找到它们，因为这些 ID 也出现在需求页面上，但要多走一步才能到达。信息明明就在文件里，却只有我们自己的工具会把它当作关系来读。

验证器也帮不上忙。我们在扩展键里写入一个指向不存在页面的路径，参考验证器什么也没说；而同样的错误目标写成正文链接时，就被报告了出来。

## 我们的做法：把链接生成到正文里

工具把同样的关系写在正文末尾的两个标记之间，形式是使用相对路径的普通 Markdown 链接：

```markdown
<!-- acme-generated-links: start -->
## 相关页面

- Derives from: [REQ-0012 Export runs nightly](../requirements/REQ-0012.md)
- Derives from: [REQ-0014 Export is idempotent](../requirements/REQ-0014.md)
- Verified by: [TEST-0031 Export twice, compare](../tests/TEST-0031.md)
<!-- acme-generated-links: end -->
```

有三条规则保证这种做法安全：

1. **frontmatter 是来源，这个块是输出**。人和智能体都不编辑两个标记之间的内容。每次构建时，工具都根据扩展键重写这个块。
2. **这个块不计入页面的指纹**。重新生成这个块，不能让页面看起来像被改过，否则依赖它的页面会被送回去重新评审。参见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。
3. **这个块使用规范规定的链接形式**，即 `[text](target)`，路径相对于当前页面 (OKF v0.3 §6、§6.1)。`[[wikilink]]` 在规范里不算链接，起不到作用。

关系的类型以文字形式保留在链接那一行。通用工具看到的是无类型的边，这也是规范定义的全部内容；读页面的人则能看到类型。

## 代价与不适用的场景

- **重复**。同一个事实存放在两处。由一处生成另一处，可以避免两者不一致，但前提是没人手动编辑这个块。如果你的工具做不到每次构建都重新生成，两份内容迟早会不一致。
- **页面更长，diff 更杂乱**。每次修改关系，评审时都会看到两处改动：一处在 frontmatter，一处在正文。
- **没有其他工具读取 bundle 时可以不加**。如果这些文件只会被你自己的工具打开，正文里的块没有任何好处。等到要发布 bundle、交给会顺着链接浏览的智能体，或者使用 OKF 查看器时，再加上它。

存放在扩展键里的其他数据也是同样的道理。`x-acme-sha256` 里的哈希只有你的检查工具会校验，其他工具都不会；其他工具把对应的 `sources` 条目当作普通引用。这没有问题，只要你不指望其他工具发现哈希不对。frontmatter 单独做不到的事，更完整的清单见[仅靠 frontmatter 做不到的事](what-yaml-alone-cannot-do.md)。

## 证据

证据等级：实测 (`measured`)。论证从规范对链接、路径字段和 bundle graph 的定义出发 (OKF v0.3 §2、§4.1、§6.2、§6.4)。随后我们在两个小型测试 bundle 上做了测量。第一个 bundle 里，一个设计页面与另外三个页面的关系只保存在扩展键里，分别用 ID 和相对路径各写了一次。第二个 bundle 与第一个相同，另外加了一个生成的正文链接块。我们用八个工具读取这两个 bundle：规范仓库里参考查看器的图谱构建器、参考验证器、参考扫描器和参考文档模型，以及四个常用的 Markdown 解析器 (JavaScript 和 Python)。每个工具的结果都是确定的，所以各运行了一次。

- 会生成链接或图谱边的五个工具，在第一个 bundle 里找到了 3 个关系中的 0 个，在第二个 bundle 里找到了 3 个中的 3 个。
- 验证器忽略了扩展键里的错误路径，报告了错误的正文链接。
- 扫描器两种关系都没有报告。文档模型在一次读取和写回中原样保留了全部三个扩展键。

我们还问了一个带文件和搜索工具的大语言模型智能体：这个设计派生自哪些需求。每个 bundle 各问五次，两个 bundle 里它每次都答对了。没有正文块时，它平均用了约两次工具调用；有正文块时约一次。所以，“永远到不了”只对只会顺着链接走的智能体成立，对能搜索的智能体不成立。我们没有测试其他 OKF 工具、大型 bundle，或者 ID 不出现在别处的 bundle。认识你的生产者所用键的工具，是可以读取这些键的。请检查你所依赖的工具。
