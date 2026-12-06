---
type: Concept
title: 仅靠 frontmatter 做不到的事
description: 我们试图只用 YAML frontmatter 解决、却没有正文或工具的帮助就做不到的五个问题：内容哈希、带类型的关系、被 YAML 读成另一种类型的值、解析开销，以及手写风格。每个问题都写明了我们试过什么、缺了什么、补上了什么。
tags: [frontmatter, yaml, limits, tooling]
x-okfbp-evidence: experienced
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-yaml-alone-cannot-do.md
x-okfbp-source-sha256: "2a200a8efe9721b5217704defab7c867e2b154d27f38740a7f6e5a6754f9a499"
---

# 仅靠 frontmatter 做不到的事

frontmatter 适合存放关于页面的事实。凡是需要计算、检查，或者要让不认识你的键的工具读取的内容，它都不适合存放。有五次，我们想只靠 YAML 解决问题，结果不得不增加一个工具，或者把信息同时放进正文。

证据的强度不一。下面有些条目是测量过的，有些是我们亲身遇到的，还有一条是设计决定。每一节都会说明属于哪一种。

## 内容哈希：规范里没有对应的字段

**我们的尝试**。我们有一小批设计页面，每页描述几个配置文件。我们希望：当某页对应的配置文件变了而页面没变时，检查失败。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)定义了 `sources`、`generated`、`verified`、`status` 和 `stale_after` (OKF v0.3 §5)，但没有哈希字段。于是每个页面在 `sources` 中列出自己的配置文件，并按规范为生产者键给出的形式，把哈希保存在一个扩展键里 (OKF v0.3 §4.1)：

```yaml
---
type: Design
title: Job runner layout
description: Which machine runs scheduled jobs, and which files it reads.
sources:
  - id: runner-config
    resource: ../../config/runner.yaml
x-acme-sha256:
  ../../config/runner.yaml: "9f2c41..."
---
```

**缺了什么**。YAML 可以存放哈希，却不能比较哈希。frontmatter 里没有任何东西会发现文件变了。其他 OKF 工具把 `sources` 条目当作对外部材料的引用，并按规范允许的方式忽略扩展键 (OKF v0.3 §4.1)。

**我们补上了什么**。我们写了一个检查工具，它读取扩展键，对文件计算哈希，两者不一致时让测试运行失败。后来我们发现另一个工具用自己的指纹做着同样的事，就把两者合并了 (参见[只保留一套指纹机制](../staleness/one-fingerprint-mechanism.md))。这个键仍然是扩展键。证据：设计决定，不是测量结果。

## 带类型的关系：frontmatter 能存，但没人读

**我们的尝试**。我们的可追溯性工具需要知道，某个测试*验证*某条需求，某个设计*源自*这条需求。规范说链接是无类型的 (OKF v0.3 §2)，并把带类型的关系列为“已考虑但推迟”(OKF v0.3 §12.2)。于是工具把带类型的链接保存在一个扩展键里。

```yaml
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: verifies
    target: REQ-0014
```

**缺了什么**。通用 OKF 工具根据正文里的链接，以及规范点名的路径字段来构建 bundle graph (OKF v0.3 §6.2、§6.4)。扩展键两者都不是。查看器或图谱工具会把这些页面显示为互不相连。

**我们补上了什么**。工具把同样的关系写进正文，用两个标记之间的普通 Markdown 链接，并且从不要求人去编辑这个块。细节见[通用工具会忽略你的扩展键](generic-tools-ignore-your-extensions.md)。证据：设计决定。

## 被 YAML 读成另一种类型的值

**我们的尝试**。我们给一条很慢的命令增加了一个更快的第二套实现，希望它产生与第一套完全相同的字节。

**缺了什么**。同一段 frontmatter，不同的解析器可能读出不同的含义。标题 `Off` 在 YAML 1.2 下是字符串，在 YAML 1.1 下是布尔值，而许多解析器默认仍是 1.1。不加引号的 `1.10` 在两个版本下都是数字，末尾的零就丢了。规范要求使用 YAML 1.2 的核心模式，并建议给看起来像数字或布尔值的值加引号 (OKF v0.3 §4)，但手写的页面并不总是遵守。重复的键和损坏的 YAML 又增加了两个解析器给出不同结果的情形。生产者不得写入重复的键，消费者可以拒绝它们 (OKF v0.3 §4)。

```yaml
title: Off          # a string to a YAML 1.2 parser, a boolean to a YAML 1.1 parser
version: 1.10       # a number to both: 1.1, not "1.10"
title: Off switch   # duplicate key: which one wins depends on the parser
```

**我们补上了什么**。快速实现会拒绝任何它不能保证读法一致的输入，什么也不输出，并把这个页面交还给原来的实现。检查工具遇到 frontmatter 不是 YAML 映射的页面时，会把它报告为一条发现，而不是崩溃。证据：这是我们亲身遇到的。

## 解析占了大部分开销

**我们的尝试**。检查工具每次运行都解析每个页面的 frontmatter，共约 1,700 个页面。

**缺了什么**。一次检查耗时 4.0 到 4.9 秒，性能分析器显示，8.5 秒中约有 7 秒花在 YAML 解析上。frontmatter 写起来便宜，到这个规模读起来就不免费了。

**我们补上了什么**。换用 C 实现的解析器后，检查耗时降到 1.4 到 1.9 秒，在约 1,650 个页面上结果相同。可追溯性工具还缓存了解析结果，缓存键是 frontmatter 文本本身的哈希；在约 250 个文档上，无变更检查的 CPU 时间从 195 ms 降到 128 ms。因为键就是文本，被编辑过的页面不可能读到旧值。缓存格式无法精确保存的值不缓存。证据：在我们自己的机器上测量过一次。参见[让检查工具变快](../checks/make-the-checker-fast.md)。

## 手写风格破坏了逐行改写

**我们的尝试**。编辑 frontmatter 的工具不应重新格式化它没有改动的值 (OKF v0.3 §4)，也必须保留它不认识的键 (OKF v0.3 §4.1)。我们的可追溯性工具逐行改写 frontmatter，让每个未改动的行保持字节不变，并根据各行的外观判断每个键在哪里结束。

**缺了什么**。人们会以许多种合法的形式写 YAML。其中有四种会让这种编辑出错：列表中间出现顶格的注释、带引号的键、在顶格处结束的流式列表，以及在顶格处继续的带引号字符串。

```yaml
tags: [design,
  storage
]                       # flow style closing at the left edge
"owner": platform       # quoted key
# a comment at the left edge
notes: "first line
continues here"         # quoted string continuing at the left edge
```

**我们补上了什么**。工具现在根据解析器的结果取得键的范围，而不是根据各行的外观。我们对四个真实 bundle (每个约 85 到 160 个文档) 中每个文档的每个键做了往返测试，并确认其他行、值、顺序和正文都没有变化。往返测试发现了三个缺陷：嵌套列表被写成某种编程语言的字符串形式、上面所说的键范围错误，以及 CRLF 文件每次写入都被改成 LF。证据：在这四个 bundle 上测量过。参见[保留你没有动过的内容](../extensions/preserve-what-you-did-not-touch.md)。

## 它们的共同点

frontmatter 陈述事实。它不计算，不比较，也不会让别的工具理解你的键。需要检查某个事实时，增加一个检查工具。需要让不认识你的键的工具看到某个事实时，把它放在规范放置结构的地方：正文链接和命名路径字段。配套的一页是[仅靠 Markdown 正文做不到的事](what-markdown-alone-cannot-do.md)。
