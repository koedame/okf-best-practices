---
type: Practice
title: 保留你没有动过的每一个字节，并在真实的 bundle 上证明这一点
description: 重写 frontmatter 的工具应当只改它打算改的那几行，其余部分逐字节保留。对四个真实 bundle (约 450 份文档) 中的每个键做往返测试，发现了我们的测试夹具漏掉的三个缺陷。
tags: [extensions, frontmatter, tools, testing]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /extensions/preserve-what-you-did-not-touch.md
x-okfbp-source-sha256: "fa933703a549289126d40364241e7195a85120b5de167e9110615bf814a6b1e7"
---

# 保留你没有动过的每一个字节，并在真实的 bundle 上证明这一点

工具写入页面时，它不打算改的每一行，输出都应该逐字节相同：其他键、它们的顺序、它们的引号写法、注释、换行符和正文。请在由人编写的真实 bundle 上测试这一点，而不只是在你自己写的测试夹具上。我们的工具通过了夹具测试，却仍然有三个缺陷。

## 为什么重要

规范有这个要求。修改现有文件的生产者不应当重新格式化它没有改动的值，并且必须保留它不认识的键 ([OKF v0.3 §4、§4.1](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md))。重新生成 `index.md` 的生产者必须保留它的 frontmatter (§8.1)。

它对评审也很重要。如果一个只记录一个哈希的工具，同时把二十个键重新排序，diff 就会把真正重要的那一处改动藏起来，评审者就会学会不再读工具的 diff。

## 我们做了什么

我们的可追溯性工具是逐行编辑 frontmatter，而不是加载 YAML 再重新导出。把解析得到的映射重新导出，会丢失注释、引号风格、键的顺序和流式列表，所以它会重写没有人动过的行。

为了测试它，我们取了四个真实的 bundle：工具自己的文档，以及另外三个项目的文档 bundle，共约 450 份文档。对每份文档中的每个键，测试写入一个新值，然后把结果与原件比较：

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

CRLF 副本也必须得出同样的发现和同样的写入结果。

## 它发现了什么

往返测试发现了三个缺陷。每一个都通过了我们自己的夹具测试。

1. **嵌套的列表和映射被写成了文本**。嵌套的值被写成了编程语言自己记法的字符串，而不是 YAML。
2. **键的范围是根据行的外观猜出来的**。工具根据缩进和行的形状来判断一个键的值在哪里结束。有四种手工写出的形式会破坏 frontmatter：列表中间位于第 0 列的注释、带引号的键、在第 0 列收尾的流式列表，以及在第 0 列继续的带引号字符串。修复方法是从 YAML 解析器给出的位置取每个键的范围，而不是从文本取。
3. **CRLF 文件变成了 LF**。每次写入都把整个文件转换成 LF 换行，所以只改一个键，看上去却是每一行都变了。

修复之后，官方验证器对这四个 bundle 报告 0 个错误。

```text
round-trip: 4 bundles, every document, every key written once
  lines outside the written key changed:   0
  body bytes changed:                      0
  CRLF copies, same findings and output:   yes
```

## 代价，以及何时不要这样做

逐行编辑比加载再导出需要更多代码。你需要解析器的位置信息，还需要处理人们实际写出的每一种 YAML 形式。往返测试需要真实的 bundle 来运行，这些 bundle 必须复制到你的测试环境里并保持最新。

如果没有人会编辑你的工具所写的 frontmatter，也没有人评审它的 diff，你可以跳过逐行这一部分：每次运行都从头重建的生成式 bundle，可以随意重新导出。但对人手写的页面，你不能跳过。那些奇怪的形式正是从那里来的。

不要相信通过了的夹具测试。我们的夹具是由写解析器的同一批人写的，所以其中包含的都是解析器预期的形式。那四种会出问题的形式来自别人的手。

## 我们怎么知道

证据等级是 measured。我们只测了一次，在四个约 450 份文档的真实 bundle 上，写入每份文档的每个键，带 CRLF 换行和不带都做了。上面的数字来自那次运行。你的 bundle 会包含不同的手写形式；请在你自己的 bundle 上运行往返测试。有一页讲的是同一个问题中 YAML 的那一面：[仅靠 YAML 做不到的事](../limits/what-yaml-alone-cannot-do.md)。
