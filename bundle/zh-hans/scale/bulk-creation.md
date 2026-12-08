---
type: Practice
title: 批量创建文档时，不要每建一个就重新加载 bundle
description: 创建约 1,900 个文档花了约一小时，原因是工具每创建一个文档，就重新加载并解析一遍整个 bundle。改为把新文件加入已加载的内容、不重复解析没变的文本之后，耗时降到 20 秒。
tags: [scale, performance, tooling, migration]
x-okfbp-nav-title: "批量创建文档"
x-okfbp-evidence: measured
x-okfbp-okf-version: "0.3"
x-okfbp-translation-of: /scale/bulk-creation.md
x-okfbp-source-sha256: "800d71f6c67c8999c5419ae60f9ced655d96bd00ad54b63343f5897eacfe29fa"
---

# 批量创建文档时，不要每建一个就重新加载 bundle

如果工具每写入一个新文档就重新加载整个 bundle，批量创建时，每多一个文档就更慢一些。我们的可追溯性工具创建约 1,900 个文档花了约一小时；去掉重新加载之后，同样的工作只要 20 秒。

这是在一个测试 bundle 上测得的。比例比秒数更有参考价值。

## 经过

我们的可追溯性工具可以根据一个输入文件创建大量文档，比如一份需求清单，以及从每条需求派生出的设计。我们在一个测试 bundle 上试了一下：约 1,900 个文档，涉及约 4,800 个源文件。创建过程花了约一小时。

原因出在三个地方：

1. **每创建一个文档就重新加载一次 bundle**。重新加载是让下一步看到新文件最简单的办法。但 N 个文档就要完整重新加载 N 次，总工作量随 N 的平方增长。
2. **每次重新加载都要把所有文档的 YAML 重新解析一遍**，尽管只有一个文件变了。解析是重新加载中开销最大的部分。
3. **每个文件都要重新编译一次 glob 模式**。源文件是按模式选出来的，而这些模式每检查一个文件就要转换成正则表达式一次，不是每次运行只转换一次。

## 我们的做法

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

靠三条规则保证这样做是安全的：

- **缓存键是文件的文本，不是文件名或修改时间**。文本一变，缓存就不命中，文件会重新解析，所以不可能返回过时的结果。
- **缓存只在单个进程内有效**。两次运行之间没有需要失效的东西，磁盘上也没有可能出错的东西。
- **用测试守住底线**。有一个回归测试创建并检查约 300 个文档，超过 30 秒就失败。这个上限故意放得很宽，让测试只在平方级的行为重新出现时失败，而不会因为机器慢而失败。

## 结果

| | 之前 | 之后 |
|---|---|---|
| 创建约 1,900 个文档 | 约一小时 | 20 秒 |
| 对结果运行 lint、status、health、build | 未记录 | 各自在 3 秒内 |

## 代价与不需要的场景

改动很小：加载器和批处理命令里的几十行代码，外加那个测试。代价是缓存绝对不能返回旧结果，所以缓存键要用完整的文本。

如果一次只创建几个文档，或者工具从不在循环里重新加载 bundle，就不需要这样做。凡是一次创建或迁移大量文件的命令，都要找找有没有“写一个文件，再全部重新加载”的写法。这种写法很容易出现，因为重新加载是让新文件可见的最简单办法，而且批量不大时根本暴露不出来。

把现有页面转换成 OKF 的迁移脚本里，也可能藏着同样的写法。要检查它是不是每处理一个页面就重建 index 或重新加载 bundle。另外，迁移还需要有人读每个页面、写出它的 description，这一点再怎么提速也替代不了。参见[一次迁移一个目录](../adopt/migrate-one-directory-at-a-time.md)。

## 项目 bundle 里的批量创建

在我们为各个项目单独维护的约 20 个 bundle 中，批量创建并不少见。三个例子：

| bundle | 创建了什么 | 有多快 |
|---|---|---|
| 一个从零写起的新项目 | 3 次提交中的 84 个文档 | bundle 创建后 13 分钟 |
| 一个在代码之前先写文档的新项目 | 约 210 个文档 | 全部在头 7 天内，其中 84 个在第一次批量提交中 |
| 一个从另外两个仓库迁来的项目 | 约 1,000 个文档 | 一个一次性脚本运行一次，在一个晚上完成 |

这几次我们都没有给工具计时，所以它们说明不了本页讲的提速，说明的是接下来的代价会出现在哪里。在第一个例子中，写作者在批量提交之后没有重建 index 和生成节。主分支上的一项检查失败，拦住了一个无关变更的合并，直到重建完成；那次重建涉及 83 个文档。在第三个 bundle 中，index 和生成节后来又两次落后，分别由涉及 10 个和 42 个文档的提交补上。无论批量写文档的是人、智能体还是命令，都必须在同一次变更里重建 index。

## 证据

证据等级：实测 (`measured`)。在一个约 1,900 个文档、约 4,800 个源文件的测试 bundle 上，测量了改动前后的批量创建，以及改动后的 lint、status、health 和 build。“约一小时”来自那次慢速运行，没有重复测量。回归测试已纳入工具的测试套件。项目 bundle 是在某一个时间点根据其历史统计的：每次提交和每天的文档数；没有给工具计时。规模相近、原因不同的变慢，参见[慢是因为重复计算，不是因为读文件](recomputation-not-reading.md)。
