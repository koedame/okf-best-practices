---
type: Practice
title: 没有改动的字节一律保留，并用真实的 bundle 验证
description: 重写 frontmatter 的工具应当只改打算改的那几行，其余部分逐字节保留。我们对四个真实 bundle (约 450 份文档) 里的每个键做了往返测试，发现了测试夹具漏掉的三个缺陷。
tags: [extensions, frontmatter, tools, testing]
x-okfbp-nav-title: "保留未改动的字节"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/preserve-what-you-did-not-touch.md
x-okfbp-source-sha256: "d9c197b4e976f43dbdde339b556e3a32ec42449fd54bd7ae2258288e4467eaca"
---

# 没有改动的字节一律保留，并用真实的 bundle 验证

工具写入页面时，凡是它不打算改的行，输出都应当逐字节保持原样：其他键、键的顺序、引号写法、注释、换行符和正文。这一点要在人写的真实 bundle 上测试，不能只用自己写的测试夹具。我们的工具通过了夹具测试，却仍然有三个缺陷。

## 为什么重要

首先，这是规范的要求。生产者修改现有文件时，不应当重新格式化没有改动的值，并且必须保留不认识的键 ([OKF v0.3 §4、§4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。生产者重新生成 `index.md` 时，必须保留它的 frontmatter (§8.1)。

其次，这关系到评审。如果工具只是记录一个哈希，却顺手把二十个键重新排了序，真正要紧的那一处改动就会淹没在 diff 里，评审者久而久之也就不再看工具产生的 diff 了。

## 我们的做法

我们的可追溯性工具逐行编辑 frontmatter，而不是先加载 YAML 再重新导出。把解析出的映射重新导出，会丢掉注释、引号风格、键的顺序和流式列表，结果会重写没人动过的行。

为了测试它，我们找了四个真实的 bundle：工具自己的文档，以及另外三个项目的文档 bundle，共约 450 份文档。测试对每份文档的每个键写入一个新值，再把结果与原文件比较：

```text
for each document D in the bundle:
    original = read_bytes(D)
    for each key K in frontmatter(D):
        written = tool.set(D, K, new_value_for(K))
        assert parse(written)[K] == new_value_for(K)
        assert lines_outside(K, written) == lines_outside(K, original)
        assert body(written) == body(original)
    repeat the whole loop on a copy of D with CRLF line endings
```

换成 CRLF 的副本，也必须得到同样的检查结果和同样的写入结果。

## 测出的问题

往返测试发现了三个缺陷，每一个都曾通过我们自己的夹具测试。

1. **嵌套的列表和映射写成了字符串**。嵌套的值没有写成 YAML，而是写成了用编程语言自身记法表示的字符串。
2. **键的范围是根据行的外观猜的**。工具凭缩进和行的形状判断一个键的值在哪里结束。有四种手写形式因此弄坏了 frontmatter：列表中间位于第 0 列的注释、带引号的键、在第 0 列收尾的流式列表，以及在第 0 列续行的带引号字符串。修复方法是：每个键的范围按 YAML 解析器给出的位置来定，不再看文本。
3. **CRLF 文件变成了 LF**。每次写入都会把整个文件转成 LF 换行，所以只改了一个键，看上去却是每一行都变了。

修复后，官方验证器在这四个 bundle 上报告 0 个错误。

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## 代价与不适用的场景

逐行编辑比加载再导出要多写代码：你需要解析器提供的位置信息，还要处理人们实际会写的每一种 YAML 形式。往返测试得有真实的 bundle 来跑，这些 bundle 要复制到测试环境里，并且保持最新。

如果你的工具写出的 frontmatter 从来没人编辑，它的 diff 也没人评审，就可以不做逐行编辑：每次运行都从头重建的生成式 bundle，尽管重新导出。人手写的页面则不能省掉这一步，各种奇怪的写法正是从那里来的。

不要因为夹具测试通过了就放心。我们的夹具和解析器出自同一批人之手，所以夹具里只有解析器预料到的形式。那四种会出问题的形式，都是别人写出来的。

## 证据

证据等级：实测 (`measured`)。我们测过一次：在四个真实 bundle (共约 450 份文档) 上，对每份文档的每个键各写入一次，CRLF 换行和非 CRLF 换行都测了。上面的数字来自那次运行。你的 bundle 里会有不同的手写形式，请在自己的 bundle 上跑一遍往返测试。同一个问题在 YAML 这一侧的情况，另有一页讨论：[仅靠 YAML 做不到的事](../limits/what-yaml-alone-cannot-do.md)。
