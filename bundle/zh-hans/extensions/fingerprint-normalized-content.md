---
type: Practice
title: 对规范化后的内容计算指纹，而不是对原始文件
description: 用 type、title、description 和规范化后的正文来构建页面的指纹，这样空白、换行符、链接编辑和生成的小节都不算作变更。对原始文件做哈希，会把没有改变含义的编辑也标记出来，并让每个下游页面都看起来过时。
tags: [extensions, fingerprints, staleness]
x-okfbp-evidence: reasoned
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/fingerprint-normalized-content.md
x-okfbp-source-sha256: "ebe09b030338831b0d7fbeb1671da3c78774997f91e29d0530d57c2952c8df39"
---

# 对规范化后的内容计算指纹，而不是对原始文件

如果你记录页面的指纹，是为了以后判断它有没有变，就应当用承载含义的那些部分，规范化之后来构建它。有人去掉行尾空格、Windows 检出转换了换行符，或者某个工具重写了生成的小节时，对原始文件的哈希都会变。每一次变化，都会白白要求每个依赖它的页面重新检查。

## 对原始文件做哈希造成的问题

我们的可追溯性工具记录文档之间的依赖。文档 B 依赖文档 A 时，B 保存的是有人最后一次确认 B 仍与 A 一致时 A 的指纹。如果 A 的指纹变了，B 就被标记为需要再检查一次。

如果对 A 的原始字节做哈希，下面这些都会标记 B：

- 给 A 加了一个空行；
- 另一个操作系统上的检出把 LF 变成了 CRLF；
- 某个工具在 A 的 frontmatter 里记录了 `verified`；
- 重新生成了 A 末尾的链接列表；
- 有人确认了 A，而没有改动其中任何一个字。

这些都没有改变 B 所依赖的东西。

规范对 `generated.at` 划了同样的界线：它标记内容最近一次实质性变更，空白、格式或链接修复方面的改动不更新它 ([OKF v0.3 §5.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。指纹应当遵循同样的规则。

## 我们做了什么

指纹是对四个部分做 SHA-256 之后的前 16 个十六进制字符：`type`、`title`、`description`，以及规范化之后的正文。

```text
fingerprint(page):
    body = page.body
    body = remove_generated_section(body)      # text between the tool's begin/end markers
    body = body.replace("\r\n", "\n")
    body = strip_trailing_whitespace_on_each_line(body)
    body = collapse_runs_of_blank_lines(body)
    material = join("\n", page.type, page.title, page.description, body)
    return sha256(material).hex()[:16]
```

它有意排除了这些东西：

- **其他 frontmatter 键**。链接、信任记录和工具的簿记都不是内容。记录一次检查，不能看起来像一次编辑。
- **生成的小节**。工具在每个页面末尾，在两条标记注释之间写入一个链接列表。重新生成它不会改变指纹。
- **换行符和行尾空白**。

当一个 bundle 指向另一个 bundle 时，使用同样的规范化。为另一个 bundle 中的文档保存的已检查指纹，就是这个指纹，而不是对原始文件的哈希，所以另一个 bundle 确认它的页面或加一个空行，都不会标记我们的页面。

对于文档所描述的代码文件，我们先把 CRLF 转成 LF，再对文件做哈希。两个人在不同的操作系统上检出同一个提交，得到的哈希相同。

```yaml
x-acme-relations:
  - type: uses
    target: ../modules/export-pipeline.md
    checked_fingerprint: 4c7d0e9a12b3f655    # fingerprint of the target when last confirmed
```

`checked_fingerprint` 与目标当前的指纹不再匹配时，这个链接就被报告为需要再检查一次。

## 代价，以及何时不要这样做

- **规范化规则是你必须保持稳定的一项决定**。如果你改了它，所有已存储的指纹会同时失配。把它当作你文档结构的一部分，并给它加上版本 ([给每份文档记录它所遵循的结构版本](version-your-document-shape.md))。
- **有些真正的变更会漏过去**。只改四个部分之外的键，不会让指纹移动。这是有意为之，但你必须接受：如果某个键对你的读者有含义，就把它加进计算指纹的材料里。
- **有些没有意义的变更仍然算数**。改写一个句子而不改变它的含义，指纹就会变。工具分不出来；把这次编辑标记为 trivial 的人可以 ([trivial stamp 会掩盖真实变更](../trust/trivial-stamps-hide-real-changes.md))。

如果没有任何东西依赖页面的指纹，而你只想知道某个文件到底有没有变，那么对原始文件做哈希，或者用你的版本控制系统自己的对象 id，更简单，也完全可以。

每项工作只用一套指纹机制。我们曾在同一个 bundle 里有过两套做同一件事的机制；参见[一套指纹机制，而不是两套](../staleness/one-fingerprint-mechanism.md)。

## 我们怎么知道

这是一项设计决定，根据我们希望指纹检测什么，以及规范对实质性变更的定义推理得出。我们没有与对原始文件的哈希做过比较。CRLF 这一部分有一些经验为依据：在真实 bundle 上做的往返测试发现，我们的写入器每次写入都会把 CRLF 文件变成 LF ([保留你没有动过的每一个字节](preserve-what-you-did-not-touch.md))。
