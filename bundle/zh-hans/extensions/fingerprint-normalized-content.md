---
type: Practice
title: 对规范化后的内容计算指纹，而不是对原始文件
description: 页面的指纹由 type、title、description 和规范化后的正文计算得出，这样空白、换行符、链接修改和生成的小节都不算变更。对原始文件做哈希，连不改变含义的编辑也会被标记，所有下游页面都会显得过时。
tags: [extensions, fingerprints, staleness]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/fingerprint-normalized-content.md
x-okfbp-source-sha256: "0215c810a2545af687233ff4d5add3037fda5ce19a84cb6fe5d80ef5a491233c"
---

# 对规范化后的内容计算指纹，而不是对原始文件

记录页面指纹是为了日后判断页面有没有变，那就应当只取承载含义的部分，规范化之后再计算。对原始文件做哈希的话，有人删掉行尾空格、Windows 检出时转换了换行符、某个工具重写了生成的小节，哈希都会变。每变一次，所有依赖这个页面的页面都要白白重新检查一遍。

## 对原始文件做哈希的问题

我们的可追溯性工具会记录文档之间的依赖。文档 B 依赖文档 A 时，B 里保存着 A 的指纹，取的是最后一次有人确认 B 仍与 A 一致时的值。A 的指纹一变，B 就被标记为需要重新检查。

如果对 A 的原始字节做哈希，下面每一种情况都会让 B 被标记：

- 给 A 加了一个空行；
- 在另一种操作系统上检出时，LF 变成了 CRLF；
- 某个工具在 A 的 frontmatter 里记录了 `verified`；
- A 末尾的链接列表重新生成了；
- 有人确认了 A，一个字也没改。

这些都没有改变 B 所依赖的内容。

我们统计了这种情况在实践中有多常见。我们取了两个仓库中所有修改过可追溯性文档的提交，一个仓库约有 8,700 次修改，另一个约有 7,200 次，对每次修改前后的文档各计算一次指纹。对原始文件做哈希，按定义每次修改都会变。规范化后的指纹则分别在 69% 和 70% 的修改中保持不变。按链接到每份被改文档的文档数加权，原始哈希本会引发的重新检查中，分别有 52% 和 66% 被避免了。这些修改几乎都只动了四个部分以外的 frontmatter (链接、信任记录、工具的簿记信息)；其余的是正文里的空白和空行，或者生成的小节。在两段历史中，从来没有出现过只改换行符的修改。

规范对 `generated.at` 划了同样的界线：它表示内容最近一次实质性变更的时间，只改空白、格式或修复链接时不更新 ([OKF v0.3 §5.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。指纹也应当遵循同样的规则。

## 我们的做法

指纹取四个部分的 SHA-256 的前 16 个十六进制字符。这四个部分是 `type`、`title`、`description` 和规范化后的正文。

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

以下内容是有意排除的：

- **其他 frontmatter 键**。链接、信任记录、工具的簿记信息都不是内容。记录一次检查，不能看起来像一次编辑。
- **生成的小节**。工具会在每个页面末尾的两条标记注释之间写入链接列表。重新生成这部分不会改变指纹。
- **换行符和行尾空白**。

一个 bundle 指向另一个 bundle 时，也用同样的规范化方法。为另一个 bundle 里的文档保存的已检查指纹，就是这种指纹，而不是原始文件的哈希。所以对方 bundle 确认自己的页面或者加一个空行，都不会让我们的页面被标记。

文档所描述的代码文件，则是先把 CRLF 转成 LF 再计算哈希。两个人在不同的操作系统上检出同一个提交，得到的哈希相同。

```yaml
x-acme-relations:
  - type: uses
    target: ../modules/export-pipeline.md
    checked_fingerprint: 4c7d0e9a12b3f655    # fingerprint of the target when last confirmed
```

`checked_fingerprint` 与目标当前的指纹不一致时，这条链接就会被报告为需要重新检查。

## 代价与不适用的场景

- **规范化规则一旦定下就必须保持稳定**。改了规则，所有已存储的指纹会同时失配。应当把它当作文档结构的一部分，并给它加上版本 ([给每份文档记录它所遵循的结构版本](version-your-document-shape.md))。
- **有些真实的变更会漏掉**。只改这四个部分以外的键，指纹不会变。这是有意的，但你必须接受这一点：如果某个键对读者有意义，就把它加进计算指纹的内容里。
- **有些无关紧要的变更仍然会算数**。换个说法改写一句话而不改变意思，指纹也会变。工具分辨不出来，但人可以把这次编辑标为 trivial ([trivial stamp 会掩盖真实变更](../trust/trivial-stamps-hide-real-changes.md))。

如果没有任何东西依赖页面的指纹，你只想知道文件到底有没有变，那么直接对原始文件做哈希，或者用版本控制系统自己的对象 id，更简单，也完全够用。

同一项工作只用一套指纹机制。我们曾经在同一个 bundle 里有两套机制做同一件事；参见[一套指纹机制，而不是两套](../staleness/one-fingerprint-mechanism.md)。

## 证据

证据等级：实测 (`measured`)。这个设计最初是推论得出的，依据是我们希望指纹检测什么，以及规范对实质性变更的定义。上文与原始文件哈希的对比，在两个仓库的完整历史上各做了一次。它把如今的规范化规则套用到过去的每个版本上，并按如今的链接加权，而不是按每次提交当时的链接。这里的“没有改变含义”只表示变更落在四个部分以外；如果其中某个键对你的读者有意义，那么这些修改里就有一部分是真实的变更。这个比例取决于你的工具往 frontmatter 里写多少簿记信息：frontmatter 很少变动的 bundle，差距会更小。

CRLF 这部分依据的是实际经验，而不是这次统计：在真实 bundle 上做往返测试时发现，我们的写入器每次写入都会把 CRLF 文件变成 LF ([没有改动的字节一律保留](preserve-what-you-did-not-touch.md))。
