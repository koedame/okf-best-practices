---
type: Pitfall
title: 通用工具会忽略你的扩展键
description: 通用的 OKF 工具会保留你的 x- 键，但不会把它们当作关系来读，因此只存在于 frontmatter 里的链接，对查看器和图谱工具来说是不可见的。把同样的关系作为普通 Markdown 链接生成到正文里。
tags: [extensions, links, interoperability]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/generic-tools-ignore-your-extensions.md
x-okfbp-source-sha256: "77f489cfe620f80fb681676f12807dff0b4e9f30f7b6c24471cc7ebd51c4bec4"
---

# 通用工具会忽略你的扩展键

如果你的工具把关系存放在扩展键里，其他所有 OKF 工具看到的页面都是互不相连的。规范只要求其他工具保留你的键，并不要求它们理解这些键。请同时把关系写进正文，用你的工具生成的普通 Markdown 链接。

本页的依据是规范，以及我们做过的一项设计决定。我们没有拿每个通用工具去跑我们的 bundle，观察它们是否漏掉这些边。

## 规范承诺了什么，没有承诺什么

[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)把 `x-` 前缀留给生产者：未来的版本不会定义以 `x-` 开头的键，生产者应把自己的键命名为 `x-<producer>-<name>` (OKF v0.3 §4.1)。消费者不得拒绝未知的键，修改现有文件的生产者必须保留这些键 (OKF v0.3 §4.1、§11)。

这是对安全携带你的数据的承诺，不是对解释这些数据的承诺。bundle graph 的定义是：指向 bundle 内概念的链接，加上 `resource`、`sources[].resource`、`superseded_by` 这类命名路径字段给出的边 (OKF v0.3 §6.2、§6.4)。扩展键不在其中。链接是无类型的 (OKF v0.3 §2)，带类型的关系被列为“已考虑但推迟”(OKF v0.3 §12.2)。

## 这对我们意味着什么

我们的可追溯性工具要记录“某个设计源自某条需求”“某个测试验证这条需求”。这些关系是有类型的，而正文里的链接无法携带类型，所以工具把它们保存在扩展键里：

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

通用查看器读取这个 bundle 时，会画出没有任何边的 `DES-0007`。顺着链接逐页浏览的智能体也永远走不到那些需求。信息就在文件里，却只有我们自己的工具看得到。

## 我们做了什么：把链接生成到正文里

工具把同样的关系写在正文末尾的两个标记之间，写成使用相对路径的普通 Markdown 链接：

```markdown
<!-- acme-generated-links: start -->
## Related pages

- Derives from: [REQ-0012 Export runs nightly](../requirements/REQ-0012.md)
- Derives from: [REQ-0014 Export is idempotent](../requirements/REQ-0014.md)
- Verified by: [TEST-0031 Export twice, compare](../tests/TEST-0031.md)
<!-- acme-generated-links: end -->
```

三条规则让这种做法保持安全：

1. **frontmatter 是来源，这个块是输出**。人和智能体从不编辑两个标记之间的内容。每次构建时，工具都会根据扩展键重写这个块。
2. **这个块不计入页面的指纹**。重新生成它，不能让页面看起来被改过，从而把依赖它的页面送去重新评审。参见[对规范化后的内容计算指纹](../extensions/fingerprint-normalized-content.md)。
3. **这个块使用规范规定的链接形式**。`[text](target)`，路径相对于当前页面 (OKF v0.3 §6、§6.1)。`[[wikilink]]` 按规范不算链接，起不到作用。

关系的类型以文字的形式保留在链接那一行。通用工具看到的是无类型的边，这也是规范所定义的全部；读页面的人则能看到类型。

## 代价，以及何时不要这样做

- **重复**。同一个事实存在于两处。从一处生成另一处可以消除两者不一致的风险，但前提是没人手动编辑这个块。如果你的工具无法在每次构建时重新生成，两份内容就会漂移。
- **页面更长，diff 更嘈杂**。每次关系变更都会在评审中出现两次：一次在 frontmatter，一次在正文。
- **没有其他工具读取 bundle 时可以省略**。如果这些文件只会被你自己的工具打开，正文里的块就没有任何收益。发布 bundle、交给会顺着链接浏览的智能体，或者使用 OKF 查看器时，再加上它。

对于你存放在扩展键里的其他数据，道理相同。`x-acme-sha256` 里的哈希只有你的检查工具会校验，别的工具都不会；其他工具把对应的 `sources` 条目当作普通引用。这没有问题，只要你不指望其他工具发现这个哈希是错的。关于 frontmatter 单独无法做到的事，更完整的清单见[仅靠 frontmatter 做不到的事](what-yaml-alone-cannot-do.md)。

## 我们怎么知道

这一论证建立在规范对链接、路径字段和 bundle graph 的定义之上 (OKF v0.3 §2、§4.1、§6.2、§6.4)。自从采用以来，我们的可追溯性工具一直根据它的扩展键生成正文块。我们没有逐个测试通用 OKF 工具来确认它们会忽略这个扩展键，而认识你的生产者所用键的工具是可以读取它们的。请检查你所依赖的工具。
