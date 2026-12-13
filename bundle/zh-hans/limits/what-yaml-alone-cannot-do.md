---
type: Concept
title: 仅靠 frontmatter 做不到的事
description: 有五个问题，我们试图只用 YAML frontmatter 解决，但没有正文或工具的配合就做不到：内容哈希、带类型的关系、被 YAML 读成另一种类型的值、解析开销，以及手写风格。每个问题都写明了我们试过什么、缺了什么、补上了什么。
tags: [frontmatter, yaml, limits, tooling]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /limits/what-yaml-alone-cannot-do.md
x-okfbp-source-sha256: "eada9d7300aaf44a15160b6d1bdfe8775b376822c9e19487b71678746bc626e8"
---

# 仅靠 frontmatter 做不到的事

frontmatter 很适合记录关于页面的事实；但如果内容需要计算、需要检查，或者要让不认识你那些键的工具读到，放在 frontmatter 里就不合适了。我们有五次想只靠 YAML 解决问题，最后都不得不加一个工具，或者把信息同时写进正文。

本页的证据等级是实测 (`measured`)：五个问题中的每一个，我们都测量过，确认仅靠 frontmatter 解决不了。我们补上的做法并不都经过测量：有些是亲历 (`experienced`)，还有两条是设计决定。每一节都会注明属于哪一种。

## 内容哈希：规范里没有对应的字段

**我们的尝试**。我们有一小批设计页面，每页描述几个配置文件。我们希望：页面描述的配置文件变了、页面却没改时，检查会失败。[规范](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md)定义了 `sources`、`generated`、`verified`、`status` 和 `stale_after` (OKF v0.3 §5)，但没有哈希字段。于是每个页面在 `sources` 中列出自己的配置文件，并按规范给生产者键规定的形式，把哈希存放在一个扩展键里 (OKF v0.3 §4.1)：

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

**缺了什么**。YAML 能存放哈希，却不能比较哈希。frontmatter 里没有任何东西能察觉文件变了。其他 OKF 工具把 `sources` 条目看作对外部资料的引用，并且忽略扩展键，这是规范允许的 (OKF v0.3 §4.1)。

**我们补上了什么**。我们写了一个检查工具：读取扩展键，计算文件的哈希，两者不一致就让测试运行失败。后来发现另一个工具用自己的指纹在做同样的事，就把两者合并了 (参见[只保留一套指纹机制](../staleness/one-fingerprint-mechanism.md))。这个键仍然是扩展键。证据：这个修补是设计决定。缺口本身在第二轮中测量过。我们建了一个测试 bundle，放入一个这种写法的设计页面，然后把它的配置文件改了一个字节。官方验证器在改动前后给出的输出相同，都没有任何发现。把 frontmatter 当作 YAML 读出来，得到的值也相同，于是保存的哈希已经和文件对不上，却没有任何东西指出来。把同一个页面改写成我们检查工具自己的格式交给它，改动前报告 0 条发现，改动后报告 1 条。

## 带类型的关系：frontmatter 能存，但没人读

**我们的尝试**。我们的可追溯性工具需要知道某个测试*验证*某条需求、某个设计*源自*这条需求。规范说链接没有类型 (OKF v0.3 §2)，并把带类型的关系列为“已考虑但推迟”(OKF v0.3 §12.2)。于是工具把带类型的链接存放在一个扩展键里。

```yaml
x-acme-relations:
  - relation: derived-from
    target: REQ-0012
  - relation: verifies
    target: REQ-0014
```

**缺了什么**。通用 OKF 工具根据正文里的链接和规范点名的路径字段构建 bundle graph (OKF v0.3 §6.2、§6.4)。扩展键两者都不是，所以查看器或图谱工具会把这些页面显示为互不相连。

**我们补上了什么**。工具把同样的关系以普通 Markdown 链接的形式写进正文，放在两个标记之间，而且从不要人去编辑这个块。细节见[通用工具会忽略你的扩展键](generic-tools-ignore-your-extensions.md)。证据：设计决定；通用工具不读扩展键这一点，已在那一页上实测 (五个工具，没有一个找到这些关系)。

## 被 YAML 读成另一种类型的值

**我们的尝试**。有一条命令很慢，我们给它加了一套更快的实现，希望它输出的字节与原来那套完全相同。

**缺了什么**。同一段 frontmatter，不同的解析器可能读出不同的含义。标题 `Off` 在 YAML 1.2 下是字符串，在 YAML 1.1 下是布尔值，而一些广泛使用的解析器默认仍用 1.1。不加引号的 `1.10` 在两个版本下都是数字，末尾的零会丢掉。规范要求使用 YAML 1.2 的核心模式，并建议给看起来像数字或布尔值的值加引号 (OKF v0.3 §4)，但手写的页面并不总是照做。重复的键和损坏的 YAML，也会让两个解析器读出不同的结果。生产者不得写入重复的键，消费者可以拒绝它们 (OKF v0.3 §4)。

```yaml
title: Off          # a string to a YAML 1.2 parser, a boolean to a YAML 1.1 parser
version: 1.10       # a number to both: 1.1, not "1.10"
title: Off switch   # duplicate key: which one wins depends on the parser
```

**我们补上了什么**。快速实现只要遇到没法保证读法一致的输入，就拒绝处理、什么也不输出，把这个页面交回原来的实现。如果页面的 frontmatter 不是 YAML 映射，检查工具会把它作为一条发现报告出来，而不是崩溃。证据：亲历。

后来我们测量了解析器之间的分歧有多大。我们把 15 个小的 frontmatter 块交给四种语言的五个 YAML 库 (其中一个有两种后端)，外加一个 YAML 子集的读取器。在完整的 YAML 读取器中，15 个块里有 10 个至少在一个读取器上读出了不同的结果。`Off`、`yes`、`NO` 和 `on` 在 5 个库中的 2 个 (Python 和 Ruby 最常用的那两个) 里成了布尔值，在其余 3 个里是字符串。`1.10` 和不加引号的 `0.3` 在所有库里都成了数字。`0012` 被读成 10、12 或字符串 `"0012"`，`12:30` 被读成 750、45000 或字符串。有三个读取器在遇到两个重复的键时，一声不响地保留了后一个；另外三个拒绝了这个块。只有值加了引号的那个块，在所有读取器上读出的结果都一样。然后我们分别用 1.1 和 1.2 的解析器读取了我们自己约 3,100 个页面的 frontmatter：没有一个页面读出不同的结果。把这些情形挡在外面的是引号和我们的检查工具，YAML 本身什么也挡不住。

## 解析占了大部分开销

**我们的尝试**。检查工具每次运行都要解析每个页面的 frontmatter，共约 1,700 个页面。

**缺了什么**。一次检查耗时 4.0 到 4.9 秒；性能分析器显示，8.5 秒中约有 7 秒花在 YAML 解析上。frontmatter 写起来成本很低，但到了这个规模，读起来并不便宜。

**我们补上了什么**。换用 C 实现的解析器后，检查耗时降到 1.4 到 1.9 秒，在约 1,650 个页面上结果相同。可追溯性工具还缓存了解析结果，缓存键是 frontmatter 文本本身的哈希；在约 250 个文档上，没有变更时检查的 CPU 时间从 195 ms 降到 128 ms。由于缓存键就是文本本身，编辑过的页面不可能读到旧值。缓存格式无法精确保存的值不进缓存。证据：实测，在我们自己的机器上测了一次。参见[让检查工具变快](../checks/make-the-checker-fast.md)。

## 手写的风格让逐行改写出了错

**我们的尝试**。编辑 frontmatter 的工具不应重新格式化没有改动的值 (OKF v0.3 §4)，也必须保留不认识的键 (OKF v0.3 §4.1)。我们的可追溯性工具按行改写 frontmatter，好让没动的行逐字节不变；每个键在哪里结束，则看各行长什么样来判断。

**缺了什么**。合法的 YAML 有很多种写法，其中四种让这种编辑出了错：列表中间出现顶格的注释、带引号的键、在顶格处结束的流式列表，以及在顶格处续行的带引号字符串。

```yaml
tags: [design,
  storage
]                       # flow style closing at the left edge
"owner": platform       # quoted key
# a comment at the left edge
notes: "first line
continues here"         # quoted string continuing at the left edge
```

**我们补上了什么**。工具现在根据解析器的结果确定每个键的范围，不再看各行的外观。我们对四个真实 bundle (每个约 85 到 160 个文档) 中每个文档的每个键做了往返测试，确认其他行、值、顺序和正文都没有变化。往返测试发现了三个缺陷：嵌套列表被写成了某种编程语言的字符串表示、上面提到的键范围错误，以及每次写入都会把 CRLF 文件改成 LF。证据：实测，在这四个 bundle 上测量。参见[保留你没有动过的内容](../extensions/preserve-what-you-did-not-touch.md)。

## 它们的共同点

frontmatter 只负责陈述事实，不会计算，不会比较，也没法让别的工具看懂你的键。某个事实需要检查，就加一个检查工具；需要让不认识你那些键的工具看到，就把它放在规范承载结构的地方，也就是正文里的链接和规范点名的路径字段。姊妹篇是[仅靠 Markdown 正文做不到的事](what-markdown-alone-cannot-do.md)。
