---
type: Practice
title: 批量创建文档时不要每次都重新加载 bundle
description: 创建约 1,900 个文档用了约一小时，因为工具每创建一个文档就重新加载并重新解析整个 bundle。把每个新文件加入已加载的内容，并且不重复解析没有变化的文本，把时间降到了 20 秒。
tags: [scale, performance, tooling, migration]
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/bulk-creation.md
x-okfbp-source-sha256: "1cf2d66bc91422e4de061b9e0a012fc1fea86363c949c9e4a46abacf3155196e"
---

# 批量创建文档时不要每次都重新加载 bundle

如果工具在写入每个新文档之后都重新加载整个 bundle，批量创建文档时，每多加一个文档就会更慢。我们的可追溯性工具创建约 1,900 个文档用了约一小时。不再重新加载之后，同样的工作只用了 20 秒。

这是在一个测试 bundle 上测量的。比值比秒数更重要。

## 发生了什么

我们的可追溯性工具可以从一个输入文件创建许多文档，例如一份需求清单，以及源自每条需求的设计。我们在一个测试 bundle 上试了一下，约有 1,900 个文档，涉及约 4,800 个源文件。创建它们用了约一小时。

原因出在三个地方：

1. **每创建一个新文档就重新加载一次 bundle**。重新加载是让下一步看到新文件的最简单办法。N 个文档就要完整重新加载 N 次，总工作量随 N 的平方增长。
2. **每次重新加载都把每个文档的 YAML 重新解析一遍**，尽管只有一个文件变了。解析是重新加载中开销最大的部分。
3. **每个文件都要重新编译一次 glob 模式**。按模式选择源文件的设置，每检查一个文件就被转换成一次正则表达式，而不是每次运行转换一次。

## 我们做了什么

```text
# before
for spec in new_documents:
    path = create(spec)
    bundle.load()                  # reread and reparse every document

# after
for spec in new_documents:
    path = create(spec)
    bundle.add_file(path)          # parse the one new file, add it to what is loaded

# inside load(): reuse a parse result when the file text is unchanged
text = read(path)
cached = parsed.get(path)
if cached and cached.text == text:
    concept = cached.concept
else:
    concept = parse(text)
    parsed[path] = (text, concept)

# compile each glob pattern once, and remember which files it matched
```

有三条规则让这样做是安全的：

- **缓存键是文件的文本，不是它的名字或修改时间**。文本变了，缓存就不命中，文件会被重新解析。不可能返回过时的结果。
- **缓存只在一个进程内有效**。两次运行之间没有什么需要失效，磁盘上也没有什么会出错。
- **用一个测试守住底线**。一个回归测试创建并检查约 300 个文档，如果超过 30 秒就失败。这个界限是故意放宽的，让测试在重新出现平方级行为时失败，而不是在机器慢时失败。

## 结果

| | 之前 | 之后 |
|---|---|---|
| 创建约 1,900 个文档 | 约一小时 | 20 秒 |
| 对结果运行 lint、status、health、build | 未记录 | 各自在 3 秒内 |

## 代价，以及何时不需要

改动很小：加载器和批处理命令里的几十行，外加那个测试。代价是一个永远不能返回旧结果的缓存，这就是键要用完整文本的原因。

如果你一次只创建几个文档，或者你的工具从不在循环里重新加载 bundle，就不需要这样做。在任何一次创建或迁移许多文件的命令里，都要找“写一个文件，然后全部重新加载”这种模式。它很容易写出来，因为重新加载是让新文件可见的最简单办法，而且要等到批量很大时才会暴露。

同样的模式也可能藏在把现有页面转换成 OKF 的迁移脚本里。检查它有没有在每个页面之后重建 index 或重新加载 bundle。迁移还需要人去读每个页面并写出它的 description，这是任何提速都替代不了的。参见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。

## 我们怎么知道

`measured`：在一个测试 bundle 上测量，约 1,900 个文档、约 4,800 个源文件：改动前后的批量创建，以及改动后的 lint、status、health 和 build。“约一小时”这个数字来自那次慢速运行；我们没有重复。回归测试是工具测试套件的一部分。关于在相近规模下另一种原因导致的慢，参见[重复计算，而不是读取](recomputation-not-reading.md)。
